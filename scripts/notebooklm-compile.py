"""Özel Studio arşivinden onaylanan okuyucu biçiminde kitap oluştur."""
import argparse
from collections import Counter
import json
from hashlib import sha256
import math
from pathlib import Path
import re
import shutil
import unicodedata

from notebooklm_book import MANIFESTS, load_config, private_dir, read_json
from notebooklm_review import apply_slide_review, localize_chapter_title, normalize_chapter


def section_id(index):
    return f"konu-{index + 1}"


def tidy(text):
    text = re.sub(r"\[([^\]]+)\]\([^\n)]+\)", r"\1", text)
    return re.sub(r"\*\*|__|\x60", "", text).strip()


def report_sections(path):
    heading = re.compile(r"^#{1,6}\s+(.*?)\s*$")
    title = ""
    buffer = []
    sections = []

    def flush():
        body = tidy("\n".join(buffer))
        if body:
            sections.append({"id": section_id(len(sections)), "title": title or "Giriş", "text": body})

    for line in path.read_text().splitlines():
        marker = heading.match(line)
        if marker:
            flush()
            buffer.clear()
            title = tidy(marker[1])
        elif line.strip() not in {"---", "***", "___"}:
            buffer.append(line)
    flush()
    return sections


def tokens(text):
    return Counter(word for word in re.findall(r"[^\W_]+", unicodedata.normalize("NFKC", text).lower())
                   if len(word) > 3 and not word.isdecimal())


def align(sections, slides):
    """Metin kanıtı zayıfsa eşleşmeyi inceleme raporuna ekle."""
    headings = [tokens(section["title"]) for section in sections]
    profiles = [heading + tokens(section["text"]) for heading, section in zip(headings, sections)]
    frequency = Counter(term for profile in profiles for term in profile)
    aligned = []
    weak = []
    for i, slide in enumerate(slides):
        words = tokens("\n".join(slide["ocr"].splitlines()[:13]))
        scores = []
        for j, profile in enumerate(profiles):
            overlap = sum(
                (1 + math.log(1 + count)) * math.log1p(len(sections) / frequency[word])
                * (1.8 if word in headings[j] else 1.0)
                for word, count in words.items() if word in profile
            )
            position = abs(i / max(1, len(slides) - 1) - j / max(1, len(sections) - 1))
            scores.append((overlap - 2 * position, overlap, j))
        ranked = sorted(scores, reverse=True)
        best_score, overlap, j = ranked[0]
        gap = best_score - ranked[1][0] if len(ranked) > 1 else best_score
        if overlap < 4 or gap < 1:
            weak.append(i + 1)
        aligned.append(j)
    # Raporun tamamı erişilebilir kalır. Slayta bağlanmayan alt başlıklar
    # bölümün sonundaki rapor görünümünde de yer alır.
    return aligned, weak


def normalize_quiz(path, artifact_id, seed, issues):
    quiz, written = [], []
    for index, question in enumerate(read_json(path)["questions"], 1):
        qid = f"soru-{seed + index:04d}"
        prompt = question.get("question")
        if not isinstance(prompt, str) or not prompt.strip():
            issues.append({"id": artifact_id, "question": index, "issue": "prompt_missing"})
            continue
        options = question.get("answerOptions")
        if isinstance(options, list):
            choices = [str(option.get("text") or "").strip() for option in options]
            correct = [i for i, option in enumerate(options) if option.get("isCorrect") is True]
            explanation = " ".join(dict.fromkeys(str(options[i].get("rationale") or "").strip()
                                                 for i in correct)).strip()
            if len(choices) > 1 and all(choices) and correct:
                quiz.append(dict(id=qid, prompt=prompt, choices=choices, answers=correct,
                                 explanation=explanation or " · ".join(choices[i] for i in correct)))
                continue
        grading = question.get("grading") or {}
        answer = question.get("bestAnswer") or grading.get("modelAnswer")
        if isinstance(answer, str) and answer.strip():
            entry = dict(id=qid, prompt=prompt, modelAnswer=answer)
            explanation = question.get("rationale") or grading.get("rationale")
            if isinstance(explanation, str) and explanation.strip():
                entry["explanation"] = explanation
            written.append(entry)
        else:
            issues.append({"id": artifact_id, "question": index, "issue": "unsupported_question"})
    return quiz, written


def side(value):
    if isinstance(value, str):
        return value.strip()
    return "\n".join(block["content"] for block in (value or {}).get("flashcardContentBlock", [])
                     if isinstance(block.get("content"), str)).strip()


# Baş harf, kısaltma ve sayı içindeki noktada cümle bitmez.
KISALTMA = re.compile(r"(?:\b[A-ZÇĞİÖŞÜ]|\b(?:vb|vs|örn|Dr|Prof|bkz|yy|St|Inc|Ltd|Co|vd|No|ör|Mr|Mrs|vs\.)|\d)\.$")


def temiz(t):
    t = re.sub(r"^>\s*", "", t.strip())
    t = re.sub(r"\*\*?([^*]+)\*\*?", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()


def cumleler(t):
    out, bas = [], 0
    for m in re.finditer(r"[.!?…]+[\"”'’»)]*(?=\s+[\"“'‘(«]?[A-ZÇĞİÖŞÜ0-9]|\s*$)", t):
        parca = t[bas:m.end()]
        if KISALTMA.search(t[max(0, m.start() - 6):m.start() + 1]) and m.end() < len(t):
            continue
        out.append(parca.strip()); bas = m.end()
    kalan = t[bas:].strip()
    if kalan: out.append(kalan)
    return out


def ozet(metin, hedef=230):
    paragraf = temiz(metin.split("\n\n", 1)[0].replace("\n", " "))
    cs = cumleler(paragraf)
    s = cs[0]
    for c in cs[1:]:
        if len(s) + 1 + len(c) > hedef: break
        s += " " + c
    return s


def summarize(text):
    # Bölüm başındaki özet cümle ortasında kesilmez: ilk paragrafın tam
    # cümleleri, ~230 karakteri geçmeden; ilk cümle uzunsa bütünüyle.
    return ozet(text)


def compile_book(archive, output, config, allow_partial):
    mapping = read_json(archive / "source-map.json")
    if mapping["notebookId"] != config["notebook"]:
        raise ValueError("Arşiv başka bir NotebookLM defterine ait.")
    inventory = read_json(archive / "inventory.json")
    title_by_id = {item["id"]: item["title"] for item in inventory["artifacts"]["artifacts"]}
    metadata = {item["id"]: item for item in inventory["sources"]["sources"]}

    def get_source_key(entry):
        name = metadata[entry["sourceId"]]["title"]
        code = re.match(r"^(C\d+)\b", name, re.I)
        if code:
            return code[1].lower()
        return "bolum-" + sha256(entry["sourceId"].encode()).hexdigest()[:24]

    chapter_ids = [get_source_key(item) for item in mapping["sections"]]
    if len(set(chapter_ids)) != len(chapter_ids):
        raise ValueError("Bölüm kimlikleri tekrar ediyor")

    slug = config["slug"]
    asset_root = output / "public/decks" / slug
    data_root = output / MANIFESTS
    asset_root.mkdir(parents=True, exist_ok=True)
    data_root.mkdir(parents=True, exist_ok=True)
    chapters = []
    issues = []
    decisions = read_json(config["slideReviewFile"]) if "slideReviewFile" in config else {}
    titles = read_json(config["chapterTitlesFile"]) if "chapterTitlesFile" in config else {}
    coverage = Counter()

    def record(artifact_id, kind):
        root = archive / "artifacts" / artifact_id
        manifest = root / "record.json"
        if not manifest.exists():
            issues.append({"id": artifact_id, "kind": kind, "issue": "missing_export"})
            return None
        data = read_json(manifest)
        if data["id"] != artifact_id or data["kind"] != kind:
            raise ValueError("Arşiv kaydı kaynak haritasıyla uyuşmuyor.")
        path = root / data["path"]
        if not path.is_file():
            issues.append({"id": artifact_id, "kind": kind, "issue": "missing_file"})
            return None
        return path

    sources = mapping["sections"]
    if chapter_ids and all(re.fullmatch(r"c\d+", key) for key in chapter_ids):
        sources = sorted(sources, key=lambda source: int(get_source_key(source)[1:]))
    for source in sources:
        chapter_id = get_source_key(source)
        refs = source["artifacts"]
        name = metadata[source["sourceId"]]["title"]
        sections = []
        for artifact_id in refs.get("report", []):
            path = record(artifact_id, "report")
            if path:
                for section in report_sections(path):
                    section["id"] = section_id(len(sections))
                    sections.append(section)
        if not sections:
            issues.append({"chapter": chapter_id, "issue": "missing_reading"})
            continue

        quiz, written, cards, slides = [], [], [], []
        deck_titles = []
        seed = 0
        for artifact_id in refs.get("quiz", []):
            path = record(artifact_id, "quiz")
            if path:
                choices, responses = normalize_quiz(path, artifact_id, seed, issues)
                quiz.extend(choices)
                written.extend(responses)
                seed += len(read_json(path)["questions"])
        for artifact_id in refs.get("flashcards", []):
            path = record(artifact_id, "flashcards")
            if path:
                for index, card in enumerate(read_json(path)["cards"], 1):
                    front, back = side(card.get("front")), side(card.get("back"))
                    if front and back:
                        fingerprint = sha256(f"{artifact_id}-{index}".encode()).hexdigest()[:24]
                        cards.append(dict(id=f"kart-{fingerprint}", front=front, back=back))
                    else:
                        issues.append({"id": artifact_id, "card": index, "issue": "unsupported_card"})
        for artifact_id in refs.get("slide-deck", []):
            path = record(artifact_id, "slide-deck")
            rendered = archive / "slides" / artifact_id
            if not path or not (rendered / "index.json").is_file():
                issues.append({"id": artifact_id, "chapter": chapter_id, "issue": "pending_render"})
                continue
            index = read_json(rendered / "index.json")
            digest = read_json(path.parent / "record.json")["sha256"]
            if index["sha256"] != digest or not index["pages"] or any(
                not (rendered / page["path"]).is_file() for page in index["pages"]
            ):
                issues.append({"id": artifact_id, "chapter": chapter_id, "issue": "pending_render"})
                continue
            deck_title = title_by_id[artifact_id]
            deck_titles.append(deck_title)
            deck_folder = asset_root / digest[:12]
            deck_folder.mkdir(exist_ok=True)
            for number, page in enumerate(index["pages"], 1):
                filename = f"{number:02}.webp"
                image_path = deck_folder / filename
                if not image_path.exists():
                    shutil.copy2(rendered / page["path"], image_path)
                ocr = page["text"]
                lines = ocr.splitlines()
                label = (lines[0][:140] if lines else f"Slayt {number}")
                slides.append(dict(label=label, text=f"{deck_title} · {number}. slayt: {label}",
                                   image=f"/decks/{slug}/{digest[:12]}/{filename}",
                                   ocr=ocr, deck=deck_title))
        if slides:
            matched, weak = align(sections, slides)
            weak_positions = set(weak)
            for position, (slide, target) in enumerate(zip(slides, matched), 1):
                del slide["ocr"]
                slide["section"] = sections[target]["id"]
                if position in weak_positions:
                    slide["needsAlignmentReview"] = True

        chapter = dict(id=chapter_id, title=name, summary=summarize(sections[0]["text"]),
                       sections=sections, slides=slides, quiz=quiz, writtenQuiz=written, cards=cards, sources=[])
        if deck_titles:
            chapter["deckTitle"] = deck_titles[0]
        if not slides:
            chapter["slidesPending"] = True
            coverage["pendingSlides"] += 1
        coverage["reviewedSlides"] += apply_slide_review(chapter, decisions)
        remaining = [i for i, slide in enumerate(slides, 1) if slide.get("needsAlignmentReview")]
        if remaining:
            issues.append({"chapter": chapter_id, "slides": len(remaining), "slidePositions": remaining,
                           "issue": "weak_slide_text_match"})
        normalize_chapter(chapter)
        localize_chapter_title(chapter, titles)
        chapters.append(chapter)
        coverage.update({"chapters": 1, "decks": len(deck_titles), "slides": len(slides),
                         "questions": len(quiz) + len(written), "cards": len(cards)})

    report = {"coverage": dict(coverage), "issues": issues, "unmatched": mapping["unmatched"]}
    (archive / "compile-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps({"coverage": dict(coverage), "issues": dict(Counter(i["issue"] for i in issues))}))
    incomplete = {"missing_export", "missing_file", "missing_reading", "pending_render"}
    if not chapters or (not allow_partial and (mapping["unmatched"] or any(i["issue"] in incomplete for i in issues))):
        raise ValueError("Arşiv tamamlanmadan kitap paketi üretilmedi. compile-report.json dosyasına bakın.")
    book = dict(schemaVersion=1, status="draft", id=slug, language="tr", origin="notebooklm",
                title=config["title"], subtitle=config["subtitle"], description=config["description"], chapters=chapters)
    if "coverFile" in config:
        cover = output / "public/book-covers" / f"{slug}.webp"
        cover.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(config["coverFile"], cover)
        book["cover"] = f"/book-covers/{slug}.webp"
    (data_root / f"{slug}.json").write_text(json.dumps(book, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", required=True, type=Path)
    parser.add_argument("--archive", required=True, type=Path)
    parser.add_argument("--preview-site", required=True, type=Path)
    parser.add_argument("--partial", action="store_true")
    args = parser.parse_args()
    compile_book(private_dir(args.archive), private_dir(args.preview_site), load_config(args.config.resolve()), args.partial)
