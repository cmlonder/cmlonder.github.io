"""Kitap sunumları için yayımdan önce gözden geçirilen eşleşmeleri uygula."""

from pathlib import Path

from notebooklm_text import normalize_notebooklm_text


def localize_chapter_title(chapter, titles):
    decision = titles.get(chapter["id"])
    if not decision:
        return
    prefix, separator, source = chapter["title"].partition(" ")
    if chapter["title"] == decision["source"]:
        chapter["title"] = decision["title"]
    elif separator and prefix.lower() == chapter["id"] and source == decision["source"]:
        chapter["title"] = f"{prefix} {decision['title']}"


def _slide_key(path):
    return "/".join(Path(path).parts[-2:])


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
