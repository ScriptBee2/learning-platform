# Gemeinsamer Werkzeugkasten der Bild-Skripte (tools/bilder/<fach>.py): ein SVG je Bild für alle Sprachen. Jeder Text
# im SVG ist leer und trägt data-i18n; die Wörter stehen nur in i18n/<sprache>.json. Schrift der Seite („Lern Sans“),
# Symbole nach ihrer echten Tinte ausgerichtet (gemessen von tools/bilder/schrift.mjs, gespeichert in schrift-masse.json).
#
# Ablauf in einem Fach-Skript:
#     import zeichnen as Z
#     def mein_bild(): Z.svg("name.svg", 480, 150, Z.text(…) + …)
#     Z.ausfuehren("mathe", [mein_bild])
#
# Texte im Bild:
#   - Wörter: Z.wort("chemie.bild.wort.voll") holt das Wort aus i18n/<sprache>.json; das SVG trägt genau diesen
#     Schlüssel. Neue Wörter zuerst in i18n/de.json und i18n/en.json eintragen.
#   - Zeichen ohne Sprache („Na“, „+“, „a“): direkt als Text; sie bekommen den Schlüssel <fach>.bild.<bild>.<n>,
#     den ausfuehren() in i18n/<sprache>.json schreibt.
import json, os, subprocess

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
MASSE = os.path.join(REPO, "tools/bilder/schrift-masse.json")
SPRACHEN = ("de", "en")
FONT = "Lern Sans, Segoe UI, Helvetica, Arial, sans-serif"

# Palette aller Bilder (Flächen hell, Schrift dunkel genug für Text). Bedeutung:
#   OK grün = richtig/stabil/Ergebnis · NO rot = fehlt/falsch · ORANGE_T = Vorgang, Hervorhebung des Schritts
#   MUTED = Nebensächliches · TEXT = normale Beschriftung
TEXT = "#1e293b"; MUTED = "#64748b"; RING = "#475569"
E_FILL = "#fbbf24"; E_STROKE = "#b45309"
ROSE = "#fb7185"; GREEN = "#4ade80"; PURPLE = "#c084fc"; CYAN = "#22d3ee"; BLUE = "#60a5fa"
METALL = "#a3e635"; HALB = "#cbd5e1"; LEER = "#e2e8f0"; BLUE_HELL = "#dbeafe"
OK = "#047857"; NO = "#b91c1c"; CYAN_T = "#0e7490"; METALL_T = "#3f6212"; ORANGE_T = "#b45309"
LANG = "de"
I18N = {lang: os.path.join(REPO, f"i18n/{lang}.json") for lang in SPRACHEN}
_woerter = {lang: json.load(open(pfad)) for lang, pfad in I18N.items()}


class Wort(str):
    """Ein Wort aus i18n/<sprache>.json; key ist sein Schlüssel (steht so im SVG)."""
    def __new__(cls, text, key):
        obj = super().__new__(cls, text)
        obj.key = key
        return obj


def wort(key):
    """Das Wort in der Sprache, die gerade gezeichnet wird (fehlt es auf Englisch, gilt Deutsch)."""
    assert key in _woerter["de"], f"{key} fehlt in i18n/de.json"
    return Wort(_woerter[LANG].get(key, _woerter["de"][key]), key)

masse = json.load(open(MASSE)) if os.path.exists(MASSE) else {}
fehlend = set()
bilder = {}            # name → {lang: (gerippe ohne Texte, [Texte])}


def tinte(t, size, weight=700):
    """Tintenkasten (l, r, a, d) relativ zu Anker (Mitte) und Grundlinie."""
    key = f"{t}|{size:g}|{weight}"
    if key not in masse:
        fehlend.add((t, size, weight))
        return size * 0.3 * len(t), size * 0.3 * len(t), size * 0.7, 0
    m = masse[key]
    return m["l"], m["r"], m["a"], m["d"]


def svg(name, w_, h, body, defs="", attr=""):
    """attr: zusätzliche Attribute am <svg> (z. B. data-breite="voll", siehe css/engine/regelkarten.css)."""
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w_} {h}"{" " + attr if attr else ""} '
         f'font-family="{FONT}" font-size="22" text-anchor="middle">\n' + (f"  <defs>{defs}</defs>\n" if defs else "") + body + '</svg>\n')
    teile = s.split("\x00")           # text() markiert Texte mit \x00…\x00
    bilder.setdefault(name[:-4], {})[LANG] = (teile[0::2], teile[1::2])


def text(x, y, t, fill=TEXT, size=None, weight=None, anchor=None, kursiv=False):
    """kursiv: Variablen (a, b, x …) wie in den Formeln der Seite."""
    if t == "":
        return ""
    a = f' font-size="{size}"' if size else ""
    a += ' font-style="italic"' if kursiv else ""
    a += f' font-weight="{weight}"' if weight else ""
    a += f' text-anchor="{anchor}"' if anchor else ""
    ziel = "=" + t.key if isinstance(t, Wort) else "@"      # Wort: fester Schlüssel; sonst nummeriert
    return f'  <text x="{x:.1f}" y="{y:.1f}" fill="{fill}"{a} data-i18n="{ziel}">\x00{t}\x00</text>\n'


def grundlinie(cy, t, size, weight=700):
    """Grundlinie, damit das Symbol mittig auf cy steht: Buchstaben und Ziffern nach der Höhe der Großbuchstaben
    (so stehen „Mg“ und „Na“ auf einer Linie, Unterlängen zählen nicht), reine Zeichen (+, −, =) nach ihrer Tinte."""
    if any(c.isalnum() for c in t):
        return cy + tinte("H", size, weight)[2] / 2
    _, _, a, d = tinte(t, size, weight)
    return cy + (a - d) / 2


def zeichen(cx, cy, t, fill=TEXT, size=20, weight=700):
    """Symbol mittig auf (cx, cy): waagrecht nach seiner Tinte, senkrecht siehe grundlinie()."""
    if t == "":
        return ""
    l, r, _, _ = tinte(t, size, weight)
    return text(cx - (r - l) / 2, grundlinie(cy, t, size, weight), t, fill, size, weight)


def _messen():
    wuensche = [[t, s, wt] for t, s, wt in sorted(fehlend)]
    out = subprocess.run(["node", os.path.join(REPO, "tools/bilder/schrift.mjs"), json.dumps(wuensche)],
                         check=True, capture_output=True, text=True).stdout
    masse.update(json.loads(out))
    with open(MASSE, "w") as f:
        json.dump(dict(sorted(masse.items())), f, ensure_ascii=False, indent=1)
        f.write("\n")


def _zeichnen(kapitel):
    global LANG
    bilder.clear()
    for LANG in SPRACHEN:
        for k in kapitel:
            k()


def ausfuehren(fach, kapitel):
    """Zeichnet alle Bilder in allen Sprachen, misst fehlende Schrift nach, schreibt assets/bilder/<fach>/*.svg (Texte
    leer, nur data-i18n) und ersetzt die nummerierten Einträge <fach>.bild.<bild>.<n> in i18n/<sprache>.json.
    Wörter (<fach>.bild.wort.*) bleiben, wie sie sind. Die Lage darf nicht von der Sprache abhängen."""
    _zeichnen(kapitel)
    if fehlend:
        _messen()
        fehlend.clear()
        _zeichnen(kapitel)
        assert not fehlend, fehlend
    out = os.path.join(REPO, f"assets/bilder/{fach}/")
    os.makedirs(out, exist_ok=True)
    nummeriert = {lang: {} for lang in SPRACHEN}
    for name, je_sprache in sorted(bilder.items()):
        gerippe, _ = je_sprache["de"]
        for lang in SPRACHEN:
            assert je_sprache[lang][0] == gerippe, f"{name}: Lage hängt von der Sprache ab ({lang})"
        svg_text = gerippe[0]
        n = 0
        for i, rest in enumerate(gerippe[1:]):
            # das Stück davor endet mit data-i18n="@" (nummeriert) oder data-i18n="=<schlüssel>" (Wort)
            if svg_text.endswith('data-i18n="@">'):
                n += 1
                key = f"{fach}.bild.{name}.{n}"
                svg_text = svg_text[:-len('@">')] + key + '">'
                for lang in SPRACHEN:
                    nummeriert[lang][key] = je_sprache[lang][1][i]
            else:
                kopf, _, schluss = svg_text.rpartition('data-i18n="=')
                svg_text = kopf + 'data-i18n="' + schluss
            svg_text += rest
        with open(out + name + ".svg", "w") as f:
            f.write(svg_text)
    for lang in SPRACHEN:
        alt = json.load(open(I18N[lang]))
        eigene = lambda k: k.startswith(f"{fach}.bild.") and not k.startswith(f"{fach}.bild.wort.")
        neu, eingefuegt = {}, False
        for k, v in alt.items():                       # Reihenfolge der Datei behalten; neue Bildtexte dort,
            if eigene(k):                              # wo die alten standen
                if not eingefuegt:
                    neu.update(nummeriert[lang])
                    eingefuegt = True
                continue
            neu[k] = v
        if not eingefuegt:
            neu.update(nummeriert[lang])
        with open(I18N[lang], "w") as f:
            json.dump(neu, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print(fach + ":", len(bilder), "Bilder,", len(nummeriert["de"]), "nummerierte Texte")
