"""İndirilmiş NotebookLM PDF'lerinden web slaytları ve eşleştirme metni üret."""
import argparse
from concurrent.futures import ProcessPoolExecutor, as_completed
import io
import json
from pathlib import Path
import subprocess
import tempfile
import time

import pymupdf
from PIL import Image


def render(record, pdf, destination, ocr):
    name = record["id"]
    target = destination / name
    target.mkdir(exist_ok=True)
    index = target / "index.json"
    if index.exists():
        saved = json.loads(index.read_text())
        complete = saved["pages"] and all((target / page["path"]).is_file() for page in saved["pages"])
        needs_ocr = ocr and not saved.get("ocr") and any(not page["text"] for page in saved["pages"])
        if saved["sha256"] == record["sha256"] and complete and not needs_ocr:
            return False
    pages = []
    with tempfile.TemporaryDirectory(dir=target, prefix=".render-") as temporary, pymupdf.open(pdf) as document:
        scratch = Path(temporary)
        image_paths = []
        for number, page in enumerate(document, 1):
            zoom = min(1152 / page.rect.width, 900 / page.rect.height)
            bitmap = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
            image = Image.open(io.BytesIO(bitmap.tobytes("png")))
            filename = f"{record['sha256'][:12]}-{number:02}.webp"
            image.save(scratch / filename, "WEBP", quality=80, method=4)
            image_paths.append(str(scratch / filename))
            pages.append({"path": filename, "text": page.get_text().strip()})
        if ocr and any(not page["text"] for page in pages):
            result = subprocess.run([ocr, *image_paths], capture_output=True, text=True, check=True, timeout=120)
            for page, text in zip(pages, json.loads(result.stdout), strict=True):
                page["text"] = page["text"] or text.strip()
        for page in pages:
            (scratch / page["path"]).replace(target / page["path"])
        temp_index = scratch / "index.json"
        temp_index.write_text(json.dumps({"sha256": record["sha256"], "ocr": bool(ocr), "pages": pages}, ensure_ascii=False))
        temp_index.replace(index)
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", required=True, type=Path)
    parser.add_argument("--ocr", type=Path)
    parser.add_argument("--jobs", type=int, default=3, choices=range(1, 7))
    parser.add_argument("--watch", action="store_true", help="Etkin indirmeler sürerken hazır olan PDF'leri dönüştür.")
    args = parser.parse_args()
    archive = args.archive.resolve()
    output = archive / "slides"
    output.mkdir(exist_ok=True)
    processed = set()
    failed = 0
    with ProcessPoolExecutor(max_workers=args.jobs) as pool:
        while True:
            futures = {}
            for manifest in (archive / "artifacts").glob("*/record.json"):
                record = json.loads(manifest.read_text())
                if record["kind"] != "slide-deck" or record["id"] in processed:
                    continue
                processed.add(record["id"])
                task = pool.submit(render, record, manifest.parent / record["path"], output, args.ocr)
                futures[task] = record["id"]
            for task in as_completed(futures):
                try:
                    task.result()
                except Exception as error:
                    failed += 1
                    print(json.dumps({"failed": futures[task], "type": type(error).__name__}), flush=True)
            if futures:
                print(json.dumps({"decksSeen": len(processed), "failed": failed}), flush=True)
            if not args.watch or (not (archive / ".active").exists() and not futures):
                break
            time.sleep(3)
    return int(failed > 0)


if __name__ == "__main__":
    raise SystemExit(main())
