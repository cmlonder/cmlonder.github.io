"""Studio çıktılarını depo dışındaki bir önbelleğe artımlı olarak indir."""
import argparse
import asyncio
import hashlib
import json
import os
from pathlib import Path
import random
import tempfile
import uuid

from notebooklm import NotebookLMClient
from notebooklm.exceptions import ArtifactDownloadError, AuthError, RateLimitError, ServerError
from notebooklm.types import ArtifactDownloadRequest, ArtifactType


FORMATS = {
    "report": (ArtifactType.REPORT, None, "md"),
    "quiz": (ArtifactType.QUIZ, "json", "json"),
    "flashcards": (ArtifactType.FLASHCARDS, "json", "json"),
    "slide-deck": (ArtifactType.SLIDE_DECK, "pdf", "pdf"),
}


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def load_json(path, default):
    try:
        return json.loads(path.read_text())
    except FileNotFoundError:
        return default


def atomic_json(path, data):
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    temporary.replace(path)


def validate(path, kind):
    if not path.stat().st_size:
        raise ValueError("empty_export")
    if kind == "slide-deck":
        with path.open("rb") as stream:
            if stream.read(5) != b"%PDF-":
                raise ValueError("invalid_pdf")
    elif kind in {"quiz", "flashcards"}:
        key = "questions" if kind == "quiz" else "cards"
        if not isinstance(json.loads(path.read_text()).get(key), list):
            raise ValueError("invalid_study_export")
    else:
        path.read_text(encoding="utf-8")


async def download_batch(args):
    os.umask(0o077)
    root = args.out.resolve()
    if root.is_relative_to(Path(__file__).resolve().parents[1]):
        raise ValueError("Çıktı dizinini blog deposunun dışında seçin")
    root.mkdir(parents=True, exist_ok=True)
    if (previous := load_json(root / "notebook.json", None)) and previous != args.notebook:
        raise ValueError("Çıktı dizini başka bir deftere ait")
    atomic_json(root / "notebook.json", args.notebook)
    artifacts = root / "artifacts"
    artifacts.mkdir(exist_ok=True)
    lock = root / ".active"
    with lock.open("x") as marker:
        marker.write(str(os.getpid()))
    counts = {"downloaded": 0, "cached": 0, "failed": 0}
    try:
        async with NotebookLMClient.from_storage(backend="web") as client:
            for kind in args.types:
                artifact_type, representation, extension = FORMATS[kind]
                listing = await client.artifacts.prepare_downloads(
                    ArtifactDownloadRequest(args.notebook, artifact_type, representation)
                )
                print(json.dumps({"kind": kind, "completeListing": listing.is_complete,
                                  "count": len(listing.selections)}), flush=True)
                if not listing.is_complete:
                    counts["failed"] += 1
                selected = [
                    selection for selection in listing.selections
                    if not args.artifact or selection.artifact_id in args.artifact
                ]
                gate = asyncio.Semaphore(args.jobs)
                refresh_lock = asyncio.Lock()
                fresh = {item.artifact_id: item for item in listing.selections}

                async def refresh_selections(previous):
                    async with refresh_lock:
                        if fresh.get(previous.artifact_id) is previous:
                            updated = await client.artifacts.prepare_downloads(
                                ArtifactDownloadRequest(args.notebook, artifact_type, representation)
                            )
                            fresh.update((item.artifact_id, item) for item in updated.selections)
                        return fresh.get(previous.artifact_id, previous)

                async def fetch(selection):
                    async with gate:
                        artifact_id = str(uuid.UUID(selection.artifact_id))
                        folder = artifacts / artifact_id
                        folder.mkdir(exist_ok=True)
                        manifest = folder / "record.json"
                        cached = load_json(manifest, {})
                        modified = selection.last_modified_at
                        revision = modified.isoformat() if modified else None
                        fingerprint = cached.get("sha256", "")
                        if len(fingerprint) == 64 and all(c in "0123456789abcdef" for c in fingerprint):
                            existing = folder / f"{fingerprint}.{extension}"
                            if (not args.refresh and cached.get("kind") == kind
                                    and (revision == cached.get("revision"))
                                    and existing.is_file() and digest(existing) == fingerprint):
                                counts["cached"] += 1
                                return
                        for attempt in range(3):
                            try:
                                with tempfile.TemporaryDirectory(dir=folder, prefix=".download-") as scratch:
                                    temporary = Path(scratch) / f"export.{extension}"
                                    await client.artifacts.download(selection, str(temporary))
                                    validate(temporary, kind)
                                    sha256 = digest(temporary)
                                    name = f"{sha256}.{extension}"
                                    temporary.replace(folder / name)
                                    atomic_json(manifest, {"id": artifact_id, "kind": kind, "path": name,
                                                           "sha256": sha256, "revision": revision})
                                counts["downloaded"] += 1
                                if counts["downloaded"] % 25 == 0:
                                    print(json.dumps(counts), flush=True)
                                return
                            except (RateLimitError, ServerError) as error:
                                if attempt < 2:
                                    retry = getattr(error, "retry_after", None) or 0
                                    await asyncio.sleep(max(retry, 3 * 2 ** attempt) + random.random())
                                    continue
                                category = type(error).__name__
                            except AuthError:
                                raise
                            except ArtifactDownloadError as error:
                                if kind == "slide-deck" and attempt == 0:
                                    selection = await refresh_selections(selection)
                                    await asyncio.sleep(1)
                                    continue
                                category = type(error).__name__
                                if error.status_code:
                                    category += f":{error.status_code}"
                            except Exception as error:
                                category = type(error).__name__
                            counts["failed"] += 1
                            print(json.dumps({"failedId": artifact_id, "error": category}), flush=True)
                            return

                async with asyncio.TaskGroup() as tasks:
                    for selection in selected:
                        tasks.create_task(fetch(selection))
                print(json.dumps({"finished": kind, **counts}), flush=True)
    finally:
        atomic_json(root / "batch-summary.json", counts)
        lock.unlink(missing_ok=True)
    return int(counts["failed"] > 0)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--notebook", required=True, type=lambda value: str(uuid.UUID(value)))
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--types", nargs="+", choices=FORMATS, default=list(FORMATS))
    parser.add_argument("--artifact", action="append", type=lambda value: str(uuid.UUID(value)))
    parser.add_argument("--jobs", type=int, choices=range(1, 7), default=4)
    parser.add_argument("--refresh", action="store_true", help="Sürüm belirteci olmayan çıktıları da yeniden indir.")
    raise SystemExit(asyncio.run(download_batch(parser.parse_args())))
