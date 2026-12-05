"""NotebookLM alıştırmalarındaki matematik biçimini okunabilir metne dönüştür."""

import re

from pylatexenc.latex2text import LatexNodes2Text, MacroTextSpec, get_default_latex_context_db


def _fraction(node, l2tobj):
    numerator, denominator = node.nodeargd.argnlist
    return f"({l2tobj.node_to_text(numerator)}) / ({l2tobj.node_to_text(denominator)})"


context = get_default_latex_context_db()
context.add_context_category("book-fractions", prepend=True,
                             macros=[MacroTextSpec("frac", simplify_repl=_fraction)])
converter = LatexNodes2Text(latex_context=context, math_mode="text", strict_latex_spaces="macros")
delimiter = re.compile(r"(?<!\\)\$\$?")
number = re.compile(r"[+−-]?\d[\d.,]*(?:\\?%)?")
math_marker = re.compile(r"\\(?:[a-zA-Z]+|[%$])|[_^{}=<>+×÷]|\b[A-Z][a-zA-Z]*\([^()\n]{1,60}\)")


def _is_formula(body, marker):
    body = body.strip()
    if not body or body.startswith(("'", "’")):
        return False
    if marker == "$$":
        return True
    if number.fullmatch(body) or re.fullmatch(r"[A-Za-z]", body):
        return True
    if body.isascii() and body.isalpha() and body.isupper() and len(body) <= 7:
        return True
    # Dolar cinsinden iki fiyatın arasındaki cümleyi formül sayma.
    return len(body) <= 320 and "\n" not in body and bool(math_marker.search(body))


def _pretty(body):
    body = re.sub(r"\\\\(?=[a-zA-Z]+)", r"\\", body.strip())
    body = re.sub(r"(?<!\\)%", r"\\%", body)
    # Üs ve indis grupları düz metinde de kapsamını korur.
    body = re.sub(r"([_^])\{([^{}]+)\}", r"\1(\2)", body)
    return converter.latex_to_text(body).strip()


def normalize_notebooklm_text(text):
    # JSON dışa aktarımında ters eğik çizgisi hatalı çözülen LaTeX komutları.
    text = text.replace("\x0crac", r"\frac").replace("\t" + "ext{", r"\text{")
    if "$" in text:
        positions = list(delimiter.finditer(text))
        parts = []
        offset = 0
        index = 0
        while index + 1 < len(positions):
            left, right = positions[index:index + 2]
            marker = left.group()
            body = text[left.end():right.start()]
            if (right.group() == marker
                    and (marker == "$$" or (body and (not body[0].isspace() or math_marker.search(body))))
                    and _is_formula(body, marker)):
                parts.append(text[offset:left.start()])
                parts.append(_pretty(body))
                offset = right.end()
                index += 2
            else:
                index += 1
        parts.append(text[offset:])
        text = "".join(parts)

    text = re.sub(r"\\([$%])", r"\1", text)
    text = re.sub(r"\\+(?:alpha|beta|gamma|mu|sigma|lambda|theta|varepsilon|epsilon|Delta|Gamma|ge|le|times|cdot|approx|infty)\b",
                  lambda match: _pretty(re.sub(r"^\\+", lambda _: "\\", match[0])), text)
    text = re.sub(r"\*\*(\S[^*\n]*?)\*\*", r"\1", text)
    return text
