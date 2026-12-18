# Shared toolbox of the image scripts (tools/images/<subject>.py): one SVG per image for all languages. Every text
# in the SVG is empty and carries data-i18n; the words live only in i18n/<language>.json. Font of the page
# („Lern Sans“), symbols placed by their real ink (measured by tools/images/font.mjs, stored in font-sizes.json).
#
# Flow in a subject script:
#     import draw as D
#     def my_image(): D.svg("name.svg", 480, 150, D.text(…) + …)
#     D.run("math", [my_image])
#
# Texts in the image:
#   - Words: D.word("chemistry.image.word.full") takes the word from i18n/<language>.json; the SVG carries exactly
#     this key. Add new words to i18n/de.json and i18n/en.json first.
#   - Signs without a language („Na“, „+“, „a“): plain text; they get the key <subject>.image.<image>.<n>,
#     which run() writes into i18n/<language>.json.
#
# Test run: python3 tools/images/<subject>.py --out <folder> writes <folder>/<subject>/*.svg and
# <folder>/i18n/<language>.json instead of the app's files (to compare with what is there).
import json, os, subprocess, sys

APP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SIZES = os.path.join(APP, "tools/images/font-sizes.json")
LANGUAGES = ("de", "en")
FONT = "Lern Sans, Segoe UI, Helvetica, Arial, sans-serif"

# Palette of all images (fills light, text dark enough to read). Meaning:
#   OK green = right/stable/result · NO red = missing/wrong · ORANGE_T = process, highlight of the step
#   MUTED = minor things · TEXT = normal label
TEXT = "#1e293b"; MUTED = "#64748b"; RING = "#475569"
E_FILL = "#fbbf24"; E_STROKE = "#b45309"
ROSE = "#fb7185"; GREEN = "#4ade80"; PURPLE = "#c084fc"; CYAN = "#22d3ee"; BLUE = "#60a5fa"
METAL = "#a3e635"; METALLOID = "#cbd5e1"; EMPTY = "#e2e8f0"; BLUE_LIGHT = "#dbeafe"
OK = "#047857"; NO = "#b91c1c"; CYAN_T = "#0e7490"; METAL_T = "#3f6212"; ORANGE_T = "#b45309"
LANG = "de"
I18N = {lang: os.path.join(APP, f"i18n/{lang}.json") for lang in LANGUAGES}
_words = {lang: json.load(open(path)) for lang, path in I18N.items()}


class Word(str):
    """A word from i18n/<language>.json; key is its key (written like this into the SVG)."""
    def __new__(cls, text, key):
        obj = super().__new__(cls, text)
        obj.key = key
        return obj


def word(key):
    """The word in the language being drawn (missing in English: German)."""
    assert key in _words["de"], f"{key} missing in i18n/de.json"
    return Word(_words[LANG].get(key, _words["de"][key]), key)

sizes = json.load(open(SIZES)) if os.path.exists(SIZES) else {}
missing = set()
images = {}            # name → {lang: (frame without texts, [texts])}


def ink(t, size, weight=700):
    """Ink box (l, r, a, d) relative to the anchor (middle) and the baseline."""
    key = f"{t}|{size:g}|{weight}"
    if key not in sizes:
        missing.add((t, size, weight))
        return size * 0.3 * len(t), size * 0.3 * len(t), size * 0.7, 0
    m = sizes[key]
    return m["l"], m["r"], m["a"], m["d"]


def svg(name, w_, h, body, defs="", attr=""):
    """attr: extra attributes on <svg> (e.g. data-width="full", see design/cards.md)."""
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w_} {h}"{" " + attr if attr else ""} '
         f'font-family="{FONT}" font-size="22" text-anchor="middle">\n' + (f"  <defs>{defs}</defs>\n" if defs else "") + body + '</svg>\n')
    parts = s.split("\x00")           # text() marks texts with \x00…\x00
    images.setdefault(name[:-4], {})[LANG] = (parts[0::2], parts[1::2])


def text(x, y, t, fill=TEXT, size=None, weight=None, anchor=None, italic=False):
    """italic: variables (a, b, x …) as in the formulas of the page."""
    if t == "":
        return ""
    a = f' font-size="{size}"' if size else ""
    a += ' font-style="italic"' if italic else ""
    a += f' font-weight="{weight}"' if weight else ""
    a += f' text-anchor="{anchor}"' if anchor else ""
    target = "=" + t.key if isinstance(t, Word) else "@"      # word: fixed key; otherwise numbered
    return f'  <text x="{x:.1f}" y="{y:.1f}" fill="{fill}"{a} data-i18n="{target}">\x00{t}\x00</text>\n'


def baseline(cy, t, size, weight=700):
    """Baseline so the symbol sits centred on cy: letters and digits by the height of capitals (so „Mg“ and „Na“
    stand on one line, descenders do not count), pure signs (+, −, =) by their ink."""
    if any(c.isalnum() for c in t):
        return cy + ink("H", size, weight)[2] / 2
    _, _, a, d = ink(t, size, weight)
    return cy + (a - d) / 2


def symbol(cx, cy, t, fill=TEXT, size=20, weight=700):
    """Symbol centred on (cx, cy): across by its ink, up and down see baseline()."""
    if t == "":
        return ""
    l, r, _, _ = ink(t, size, weight)
    return text(cx - (r - l) / 2, baseline(cy, t, size, weight), t, fill, size, weight)


def _measure():
    wanted = [[t, s, wt] for t, s, wt in sorted(missing)]
    out = subprocess.run(["node", os.path.join(APP, "tools/images/font.mjs"), json.dumps(wanted)],
                         check=True, capture_output=True, text=True).stdout
    sizes.update(json.loads(out))
    with open(SIZES, "w") as f:
        json.dump(dict(sorted(sizes.items())), f, ensure_ascii=False, indent=1)
        f.write("\n")


def _draw(chapters):
    global LANG
    images.clear()
    for LANG in LANGUAGES:
        for chapter in chapters:
            chapter()


def _out_folder():
    """--out <folder> (test run) or None (the app's files)."""
    args = sys.argv[1:]
    if not args:
        return None
    assert len(args) == 2 and args[0] == "--out", "usage: python3 tools/images/<subject>.py [--out <folder>]"
    return os.path.abspath(args[1])


def run(subject, chapters):
    """Draws all images in all languages, measures missing font sizes, writes assets/images/<subject>/*.svg (texts
    empty, only data-i18n) and replaces the numbered entries <subject>.image.<image>.<n> in i18n/<language>.json.
    Words (<subject>.image.word.*) stay as they are. The layout must not depend on the language."""
    _draw(chapters)
    if missing:
        _measure()
        missing.clear()
        _draw(chapters)
        assert not missing, missing
    test = _out_folder()
    out = os.path.join(test, subject) + "/" if test else os.path.join(APP, f"assets/images/{subject}/")
    os.makedirs(out, exist_ok=True)
    numbered = {lang: {} for lang in LANGUAGES}
    for name, per_language in sorted(images.items()):
        frame, _ = per_language["de"]
        for lang in LANGUAGES:
            assert per_language[lang][0] == frame, f"{name}: layout depends on the language ({lang})"
        svg_text = frame[0]
        n = 0
        for i, rest in enumerate(frame[1:]):
            # the piece before ends with data-i18n="@" (numbered) or data-i18n="=<key>" (word)
            if svg_text.endswith('data-i18n="@">'):
                n += 1
                key = f"{subject}.image.{name}.{n}"
                svg_text = svg_text[:-len('@">')] + key + '">'
                for lang in LANGUAGES:
                    numbered[lang][key] = per_language[lang][1][i]
            else:
                head, _, tail = svg_text.rpartition('data-i18n="=')
                svg_text = head + 'data-i18n="' + tail
            svg_text += rest
        with open(out + name + ".svg", "w") as f:
            f.write(svg_text)
    for lang in LANGUAGES:
        old = json.load(open(I18N[lang]))
        own = lambda k: k.startswith(f"{subject}.image.") and not k.startswith(f"{subject}.image.word.")
        new, placed = {}, False
        for k, v in old.items():                       # keep the order of the file; new image texts go where
            if own(k):                                 # the old ones were
                if not placed:
                    new.update(numbered[lang])
                    placed = True
                continue
            new[k] = v
        if not placed:
            new.update(numbered[lang])
        target = os.path.join(test, "i18n", f"{lang}.json") if test else I18N[lang]
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "w") as f:
            json.dump(new, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print(subject + ":", len(images), "images,", len(numbered["de"]), "numbered texts", "(test run: " + test + ")" if test else "")
