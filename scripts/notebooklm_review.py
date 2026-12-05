"""Kitap sunumları için yayımdan önce gözden geçirilen eşleşmeleri uygula."""

import json
from pathlib import Path

from notebooklm_text import normalize_notebooklm_text


def chapter_titles():
    path = Path(__file__).with_name("data") / "airline-titles-tr.json"
    return json.loads(path.read_text(encoding="utf-8"))


def localize_chapter_title(chapter, titles):
    decision = titles.get(chapter["id"])
    if decision:
        prefix, separator, source = chapter["title"].partition(" ")
        if separator and source == decision["source"]:
            chapter["title"] = f"{prefix} {decision['title']}"


def review_decisions():
    path = Path(__file__).with_name("data") / "airline-slide-review.json"
    return json.loads(path.read_text(encoding="utf-8"))


def _slide_key(path):
    name = Path(path).name
    # Taslakta <özet>-<sayfa>.webp, yayımlanan pakette <özet>/<sayfa>.webp.
    if "-" in name:
        fingerprint, page = name.split("-", 1)
        return f"{fingerprint}/{page}"
    return "/".join(path.split("/")[-2:])


def apply_slide_review(chapter, decisions):
    chapter_decisions = decisions.get(chapter["id"], {})
    titles = {item["id"]: item["title"] for item in chapter["sections"]}
    applied = 0
    for slide in chapter["slides"]:
        decision = chapter_decisions.get(_slide_key(slide["image"]))
        if not decision:
            continue
        section = decision["section"]
        if section is not None and (section not in titles or titles[section] != decision["title"]):
            continue
        slide["section"] = section
        slide.pop("needsAlignmentReview", None)
        if label := decision.get("label"):
            slide["label"] = label
            slide["text"] = label
        applied += 1
    return applied


def normalize_chapter(chapter):
    def fields(item, names):
        for name in names:
            if isinstance(item.get(name), str):
                item[name] = normalize_notebooklm_text(item[name])

    fields(chapter, ("title", "summary"))
    for section in chapter["sections"]:
        fields(section, ("title", "text"))
    for question in chapter["quiz"]:
        fields(question, ("prompt", "explanation"))
        question["choices"] = [normalize_notebooklm_text(choice) for choice in question["choices"]]
    for question in chapter["writtenQuiz"]:
        fields(question, ("prompt", "modelAnswer", "explanation"))
    for card in chapter["cards"]:
        fields(card, ("front", "back"))
