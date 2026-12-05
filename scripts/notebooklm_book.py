"""NotebookLM kitap yapılandırması ve dosya yolları."""
import json
from pathlib import Path
import re
from uuid import UUID

SITE = Path(__file__).resolve().parents[1]
MANIFESTS = Path("src/data/interactive-books")
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def load_config(path):
    config = read_json(path)
    required = {"notebook", "slug", "title", "subtitle", "description"}
    optional = {"chapterTitlesFile", "slideReviewFile", "coverFile"}
    if not isinstance(config, dict) or not required <= config.keys() <= required | optional:
        raise ValueError("Kitap ayarında notebook, slug, title, subtitle ve description gerekli.")
    if any(not isinstance(value, str) or not value.strip() for value in config.values()):
        raise ValueError("Kitap ayarları boş olmayan metinlerden oluşmalı.")
    config["notebook"] = str(UUID(config["notebook"].strip()))
    if not SLUG.fullmatch(config["slug"]):
        raise ValueError("Kitap adresi küçük ASCII harf, rakam ve tire kullanmalı.")
    for key in optional & config.keys():
        target = (path.parent / config[key]).expanduser().resolve()
        if not target.is_file():
            raise ValueError(f"{key} dosyası bulunamadı.")
        config[key] = target
    return config


def private_dir(path):
    resolved = path.expanduser().resolve()
    if any((parent / ".git").exists() for parent in [resolved, *resolved.parents]):
        raise ValueError("Özel kitap dosyaları bir Git deposunun dışında olmalı.")
    return resolved
