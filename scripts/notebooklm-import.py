"""NotebookLM arşivini güncelle, özel önizlemede derle ve onaylı paketi hazırla."""
import argparse
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from notebooklm_book import MANIFESTS, SITE, load_config, private_dir, read_json

SCRIPTS = SITE / "scripts"


def run(*command, cwd=SITE, env=None, partial=False):
    result = subprocess.run(command, cwd=cwd, env=env, check=False)
    if result.returncode and not (partial and result.returncode == 1):
        raise subprocess.CalledProcessError(result.returncode, command)


def local_site(destination):
    files = subprocess.check_output(["git", "-C", SITE, "ls-files", "-z"]).split(b"\0")
    for name in filter(None, files):
        relative = Path(os.fsdecode(name))
        source = SITE / relative
        if not (source.is_file() or source.is_symlink()):
            continue
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target, follow_symlinks=False)
    (destination / "node_modules").symlink_to(SITE / "node_modules", target_is_directory=True)


def import_book(args, config_path, config, workspace):
    if not (SITE / "node_modules").is_dir():
        raise ValueError("Önce blog deposunda pnpm install çalıştırın.")
    python = os.environ.get("NOTEBOOKLM_PYTHON", sys.executable)
    renderer = os.environ.get("BOOK_RENDER_PYTHON", python)
    archive = private_dir(args.from_archive or workspace / "archive")
    if args.from_archive:
        if args.refresh:
            raise ValueError("--refresh çevrimdışı arşivle kullanılamaz.")
        if read_json(archive / "source-map.json")["notebookId"] != config["notebook"]:
            raise ValueError("Arşiv başka bir NotebookLM defterine ait.")
    else:
        if not shutil.which("notebooklm"):
            raise ValueError("NotebookLM CLI bulunamadı. Depodaki kurulum adımlarını izleyin.")
        if (archive / "notebook.json").is_file() and read_json(archive / "notebook.json") != config["notebook"]:
            raise ValueError("Arşiv başka bir NotebookLM defterine ait.")
        env = {**os.environ, "NOTEBOOKLM_PYTHON": python, "PYTHONDONTWRITEBYTECODE": "1"}
        run("node", SCRIPTS / "notebooklm-pilot.mjs", "--notebook", config["notebook"],
            "--out", archive, "--source-map", env=env)
        run(python, "-B", SCRIPTS / "notebooklm-batch.py", "--notebook", config["notebook"],
            "--out", archive, *(["--refresh"] if args.refresh else []), partial=args.partial)

    ocr = []
    if not args.no_ocr and sys.platform == "darwin" and (swift := shutil.which("swiftc")):
        binary = workspace / "slide-ocr"
        source = SCRIPTS / "notebooklm-slide-text.swift"
        if not binary.exists() or binary.stat().st_mtime < source.stat().st_mtime:
            run(swift, "-O", source, "-o", binary)
        ocr = ["--ocr", binary]
    run(renderer, "-B", SCRIPTS / "notebooklm-render.py", "--archive", archive, *ocr, partial=args.partial)

    preview = workspace / "preview"
    previous = workspace / ".previous-preview"
    if previous.exists() and not preview.exists():
        previous.rename(preview)
    with TemporaryDirectory(dir=workspace, prefix=".build-") as scratch:
        local = Path(scratch) / "site"
        local_site(local)
        manifest = local / MANIFESTS / f"{config['slug']}.json"
        published_cover = read_json(manifest).get("cover") if manifest.exists() else None
        run(renderer, "-B", SCRIPTS / "notebooklm-compile.py", "--config", config_path,
            "--archive", archive, "--preview-site", local, *(["--partial"] if args.partial else []))
        if published_cover and "coverFile" not in config:
            book = read_json(manifest)
            book["cover"] = published_cover
            manifest.write_text(json.dumps(book, ensure_ascii=False), encoding="utf-8")
        run("pnpm", "build", cwd=local, env={**os.environ, "BOOK_DRAFTS_LOCAL": "1"})
        if previous.exists():
            shutil.rmtree(previous)
        if preview.exists():
            preview.rename(previous)
        try:
            local.rename(preview)
        except OSError:
            if previous.exists():
                previous.rename(preview)
            raise
        if previous.exists():
            shutil.rmtree(previous)
    print(f"Önizleme: pnpm --dir '{preview}' preview")
    print(f"Kitap: /tr/library/interactive/{config['slug']}/")
    print(f"Aktarım raporu: {archive / 'compile-report.json'}")


def stage_book(args, config, workspace):
    slug = config["slug"]
    preview = workspace / "preview"
    relative = MANIFESTS / f"{slug}.json"
    book = read_json(preview / relative)
    if book["id"] != slug or book["origin"] != "notebooklm" or book["status"] != "draft":
        raise ValueError("Onaylanacak NotebookLM taslağı bulunamadı.")
    target = SITE / relative
    if target.exists() and not args.replace:
        raise ValueError("Bu kitap zaten depoda var. Güncellemek için --replace kullanın.")
    assets = set()
    for chapter in book["chapters"]:
        for slide in chapter["slides"]:
            image = slide["image"]
            if not re.fullmatch(rf"/decks/{re.escape(slug)}/[a-f0-9]{{12}}/\d+\.webp", image):
                raise ValueError(f"Slayt adresi kitap klasörüne ait değil: {image}")
            assets.add(Path("public" + image))
    if "cover" in book:
        if book["cover"] != f"/book-covers/{slug}.webp":
            raise ValueError("Kapak adresi kitap kimliğiyle uyuşmuyor.")
        assets.add(Path("public" + book["cover"]))
    book["status"] = "published"
    content = json.dumps(book, ensure_ascii=False)
    if config["notebook"] in content.lower() or re.search(r"notebook(?:lm)?\.google\.com/notebook/", content, re.I):
        raise ValueError("Kitapta özel NotebookLM bağlantısı var. Yayımdan önce içeriği gözden geçirin.")

    for asset in assets:
        with (preview / asset).open("rb") as source:
            header = source.read(12)
        if header[:4] != b"RIFF" or header[8:] != b"WEBP":
            raise ValueError(f"Geçersiz WebP dosyası: {asset}")
    for asset in sorted(assets):
        destination = SITE / asset
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(preview / asset, destination)
        destination.chmod(0o644)
    with TemporaryDirectory(dir=target.parent) as scratch:
        temporary = Path(scratch) / target.name
        temporary.write_text(content, encoding="utf-8")
        temporary.chmod(0o644)
        temporary.replace(target)
    print(f"Yayıma hazır: {relative} ({len(assets)} WebP). Git değişikliklerini inceleyin ve pnpm verify çalıştırın.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    importer = commands.add_parser("import", help="Özel bir kitap önizlemesi oluştur.")
    stager = commands.add_parser("stage", help="Onaylanan kitabı yayım için depoya kopyala.")
    for command in (importer, stager):
        command.add_argument("--config", required=True, type=Path)
        command.add_argument("--workspace", required=True, type=Path)
    importer.add_argument("--from-archive", type=Path, help="Elindeki arşivi NotebookLM'ye bağlanmadan kullan.")
    importer.add_argument("--partial", action="store_true", help="Eksik çıktıları raporlayarak önizleme oluştur.")
    importer.add_argument("--refresh", action="store_true", help="Sürüm bilgisi olmayan çıktıları da yenile.")
    importer.add_argument("--no-ocr", action="store_true", help="macOS OCR adımını atla.")
    stager.add_argument("--replace", action="store_true", help="Aynı kimlikli yayım paketini güncelle.")
    args = parser.parse_args()
    config_path = args.config.expanduser().resolve()
    config = load_config(config_path)
    workspace = private_dir(args.workspace)
    os.umask(0o077)
    workspace.mkdir(parents=True, exist_ok=True)
    with (workspace / ".lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        marker = workspace / ".interactive-book.json"
        identity = {key: config[key] for key in ("slug", "notebook")}
        if marker.exists():
            if read_json(marker) != identity:
                raise ValueError("Bu çalışma klasörü başka bir kitaba ait.")
        elif args.action != "import" or any(item.name != ".lock" for item in workspace.iterdir()):
            raise ValueError("Yeni kitap için boş bir çalışma klasörü seçin.")
        else:
            marker.write_text(json.dumps(identity), encoding="utf-8")
        if args.action == "import":
            import_book(args, config_path, config, workspace)
        else:
            stage_book(args, config, workspace)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        message = "Çalışma klasöründe başka bir kitap işlemi sürüyor." if isinstance(error, BlockingIOError) else str(error)
        raise SystemExit(message) from None
