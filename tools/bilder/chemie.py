# Zeichnet die Warum-Bilder der Chemie-Lochkarten: assets/bilder/chemie/*.svg (ein Bild für alle Sprachen) und die
# Texte chemie.<bild>.<n> in data/bilder/<sprache>.json.   Aufruf: python3 tools/bilder/chemie.py
#
# Regeln (DESIGN.md, „Kurze Rückseite“):
#   - Schrift der Seite („Lern Sans“); das Bild steht direkt in der Seite (js/core/bilder.js).
#   - Symbole (Elementzeichen, Ladungen) sitzen nach ihrer echten Tinte mittig in Kreisen bzw. am Punkt.
#   - Elektronenpunkte um ein Lewis-Symbol: immer PUNKT_ABSTAND zwischen Buchstabenrand und Punkt, auf allen Seiten.
# Die Tinte misst tools/bilder/schrift.mjs im Browser; die Werte liegen in tools/bilder/schrift-masse.json und werden
# bei neuen Texten automatisch nachgemessen.
import json, math, os, subprocess, sys
from html import escape

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT = os.path.join(REPO, "assets/bilder/chemie/")
MASSE = os.path.join(REPO, "tools/bilder/schrift-masse.json")
SPRACHEN = ("de", "en")
FONT = "Lern Sans, Segoe UI, Helvetica, Arial, sans-serif"

TEXT = "#1e293b"; MUTED = "#64748b"; RING = "#475569"
E_FILL = "#fbbf24"; E_STROKE = "#b45309"
ROSE = "#fb7185"; GREEN = "#4ade80"; PURPLE = "#c084fc"; CYAN = "#22d3ee"; BLUE = "#60a5fa"
METALL = "#a3e635"; HALB = "#cbd5e1"; LEER = "#e2e8f0"
OK = "#047857"; NO = "#b91c1c"; CYAN_T = "#0e7490"; METALL_T = "#3f6212"; ORANGE_T = "#b45309"
MG = "#fb923c"

PUNKT_R = 4.2          # Elektron im Lewis-Symbol
PUNKT_ABSTAND = 5      # Buchstabenrand → Punktrand
PAAR = 6               # halber Abstand der zwei Punkte eines Paares

LANG = "de"
W = {
    "de": {"voll": "voll: stabil", "fehlt1": "1 fehlt", "gibt": "gibt ab", "nimmt": "nimmt auf", "protonen": "mehr Protonen →", "naeher": "Kern näher", "zieht": "zieht stark",
           "beide": "danach: beide voll", "fest": "fest: kein Strom", "fluessig": "flüssig: Strom", "gibt2": "gibt 2 ab", "nimmt2": "nimmt 2 auf",
           "jeder2": "jedes H zählt 2", "bindungen": "Bindungen", "paare2": "2 Paare", "paare3": "3 Paare", "unpolar": "unpolar", "polar": "polar",
           "stark": "stark", "schwach": "schwach",
           "gas": "Rümpfe fest, Elektronen frei", "leitet": "leitet", "verformbar": "verformbar",
           "gebnehm": "geben – nehmen", "teilen": "teilen", "topf": "ein Topf für alle", "ionen": "Ionen", "komma": ","},
    "en": {"voll": "full: stable", "fehlt1": "1 missing", "gibt": "gives away", "nimmt": "takes in", "protonen": "more protons →", "naeher": "nucleus closer", "zieht": "pulls hard",
           "beide": "then: both full", "fest": "solid: no current", "fluessig": "molten: current", "gibt2": "gives away 2", "nimmt2": "takes in 2",
           "jeder2": "each H counts 2", "bindungen": "bonds", "paare2": "2 pairs", "paare3": "3 pairs", "unpolar": "non-polar", "polar": "polar",
           "stark": "strong", "schwach": "weak",
           "gas": "cores fixed, electrons free", "leitet": "conducts", "verformbar": "bendable",
           "gebnehm": "give – take", "teilen": "share", "topf": "one pool for all", "ionen": "ions", "komma": "."},
}

masse = json.load(open(MASSE)) if os.path.exists(MASSE) else {}
fehlend = set()
bilder = {}            # name → {lang: (svg ohne Texte, [Texte])}


def w(k):
    return W[LANG][k]


def tinte(t, size, weight=700):
    """Tintenkasten (l, r, a, d) relativ zu Anker (Mitte) und Grundlinie."""
    key = f"{t}|{size:g}|{weight}"
    if key not in masse:
        fehlend.add((t, size, weight))
        return size * 0.3 * len(t), size * 0.3 * len(t), size * 0.7, 0
    m = masse[key]
    return m["l"], m["r"], m["a"], m["d"]


def svg(name, w_, h, body):
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w_} {h}" '
         f'font-family="{FONT}" font-size="22" text-anchor="middle">\n'
         '  <defs><marker id="p" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">'
         f'<path d="M0 0 L10 5 L0 10 Z" fill="{MUTED}"/></marker>'
         '<marker id="o" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">'
         f'<path d="M0 0 L10 5 L0 10 Z" fill="{ORANGE_T}"/></marker></defs>\n' + body + '</svg>\n')
    texte = []
    teile = s.split("\x00")           # text() markiert Texte mit \x00…\x00
    gerippe = teile[0::2]
    texte = teile[1::2]
    bilder.setdefault(name[:-4], {})[LANG] = (gerippe, texte)


def text(x, y, t, fill=TEXT, size=None, weight=None, anchor=None):
    if t == "":
        return ""
    a = f' font-size="{size}"' if size else ""
    a += f' font-weight="{weight}"' if weight else ""
    a += f' text-anchor="{anchor}"' if anchor else ""
    return f'  <text x="{x:.1f}" y="{y:.1f}" fill="{fill}"{a} data-t="@">\x00{t}\x00</text>\n'


def grundlinie(cy, t, size, weight=700):
    """Grundlinie, damit das Symbol mittig auf cy steht: Buchstaben nach der Höhe der Großbuchstaben (so stehen
    „Mg“ und „Na“ auf einer Linie, Unterlängen zählen nicht), Zeichen ohne Buchstaben (+, −) nach ihrer Tinte."""
    if any(c.isalpha() for c in t):
        return cy + tinte("H", size, weight)[2] / 2
    _, _, a, d = tinte(t, size, weight)
    return cy + (a - d) / 2


def zeichen(cx, cy, t, fill=TEXT, size=20, weight=700):
    """Symbol mittig auf (cx, cy): waagrecht nach seiner Tinte, senkrecht siehe grundlinie()."""
    if t == "":
        return ""
    l, r, _, _ = tinte(t, size, weight)
    return text(cx - (r - l) / 2, grundlinie(cy, t, size, weight), t, fill, size, weight)


def e(x, y, r=5.5, faint=False):
    extra = ' opacity="0.5"' if faint else ""
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.4"{extra}/>\n'


def seat(x, y, r=5.5):
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="none" stroke="{NO}" stroke-width="1.8" stroke-dasharray="3 2.5"/>\n'


def atom(cx, cy, core, sym, shells, rings, outer_seats=0, core_r=16, seat_angle=None):
    """shells: Elektronen je Schale (innen → außen); innere Schalen blass. Leere Plätze außen gestrichelt rot.
    seat_angle: Winkel (Grad, 0 = rechts, 180 = links), an dem der letzte leere Platz sitzen soll."""
    s = ""
    for i, (n, r) in enumerate(zip(shells, rings)):
        outer = i == len(shells) - 1
        s += f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{RING}" stroke-width="{2 if outer else 1.2}"{"" if outer else " opacity=\"0.45\""}/>\n'
        total = n + (outer_seats if outer else 0)
        start = -math.pi / 2
        if outer and seat_angle is not None and total:
            start = math.radians(seat_angle) - 2 * math.pi * (total - 1) / total
        for k in range(total):
            a = start + 2 * math.pi * k / total
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            s += (e(x, y) if outer else e(x, y, 3.8, True)) if k < n else seat(x, y)
    s += f'  <circle cx="{cx}" cy="{cy}" r="{core_r}" fill="{core}"/>\n'
    s += zeichen(cx, cy, sym, TEXT, 16)
    return s


def punkt(x, y, rot=False, r=PUNKT_R):
    stroke = NO if rot else E_STROKE
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{E_FILL}" stroke="{stroke}" stroke-width="{2.2 if rot else 1.2}"/>\n'


def lewis(cx, cy, sym, n, size=28, fill=TEXT, rot_einzeln=False, **_):
    """Lewis-Symbol, Mitte der Tinte auf (cx, cy): erst je ein Punkt oben, rechts, unten, links, dann Paare.
    Jeder Punkt hat PUNKT_ABSTAND zum Buchstabenrand. rot_einzeln: ungepaarte Elektronen rot umrandet."""
    l, r, a, d = tinte(sym, size)
    y0 = grundlinie(cy, sym, size)
    halb_b = (l + r) / 2
    abstand = PUNKT_ABSTAND + PUNKT_R
    rand = {(0, -1): y0 - a - abstand, (0, 1): y0 + d + abstand, (1, 0): cx + halb_b + abstand, (-1, 0): cx - halb_b - abstand}
    s = zeichen(cx, cy, sym, fill, size)
    seiten = [(0, -1), (1, 0), (0, 1), (-1, 0)]
    for i, (sx, sy) in enumerate(seiten):
        zahl = (1 if n > i else 0) + (1 if n - 4 > i else 0)
        offs = [0] if zahl == 1 else [-PAAR, PAAR] if zahl == 2 else []
        for o in offs:
            x = (rand[(sx, sy)] if sx else cx) + (o if sy else 0)
            y = (rand[(sx, sy)] if sy else cy) + (o if sx else 0)
            s += punkt(x, y, rot=rot_einzeln and zahl == 1)
    return s


def lewis_frei(cx, cy, sym, n, size=30):
    return lewis(cx, cy, sym, n, size, rot_einzeln=True)


def ion_kreis(cx, cy, z, farbe, r=17, size=20):
    return f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{farbe}"/>\n' + zeichen(cx, cy, z, TEXT, size)


def arrow(x1, y1, x2, y2, color=MUTED, dash=False, curve=None, width=2.5, marker="p"):
    m = f'marker-end="url(#{marker})"'
    d = ' stroke-dasharray="7 6"' if dash else ""
    if curve:
        return f'  <path d="M{x1:g} {y1:g} Q{curve[0]:g} {curve[1]:g} {x2:g} {y2:g}" fill="none" stroke="{color}" stroke-width="{width}"{d} {m}/>\n'
    return f'  <line x1="{x1:g}" y1="{y1:g}" x2="{x2:g}" y2="{y2:g}" stroke="{color}" stroke-width="{width}"{d} {m}/>\n'


def raster(x0, y0, cw, ch, farbe, rand=None):
    """Hauptgruppen-Raster (8 Spalten, 6 Perioden; erste Periode nur H und He). farbe(col,row) → Füllung."""
    s = ""
    for row in range(6):
        for col in range(8):
            if row == 0 and col not in (0, 7):
                continue
            stroke = f' stroke="{TEXT}" stroke-width="2.5"' if rand and (col, row) in rand else ""
            s += f'  <rect x="{x0 + col * (cw + 2):g}" y="{y0 + row * (ch + 2):g}" width="{cw}" height="{ch}" rx="3" fill="{farbe(col, row)}"{stroke}/>\n'
    return s


# ---------- Grundlagen ----------
def grundlagen():
    # Oktettregel: Neon voll und ruhig, Chlor mit einer Lücke will dorthin
    b = atom(105, 68, PURPLE, "Ne", [2, 8], rings=[30, 54])
    b += text(105, 150, w("voll"), OK, 22, 700)
    b += atom(370, 68, GREEN, "Cl", [2, 8, 7], rings=[26, 40, 56], outer_seats=1)
    b += text(370, 150, w("fehlt1"), NO, 22, 700)
    b += arrow(298, 40, 182, 40, curve=(240, 0), dash=True)
    svg("oktett.svg", 480, 160, b)

    # Außenelektronen: Gruppe = Zahl der Punkte
    # vier Beispiele wie auf der Karte (Na, Mg, O, Cl), damit es auch auf dem Handy groß genug bleibt
    b = ""
    for i, (s_, r_, n) in enumerate([("Na", "I", 1), ("Mg", "II", 2), ("O", "VI", 6), ("Cl", "VII", 7)]):
        x = 50 + i * 100
        b += text(x, 30, r_, ORANGE_T, 26, 700)
        b += lewis(x, 92, s_, n, size=28, d=26, gap=6)
    svg("aussenelektronen.svg", 400, 136, b)

    # Metall oder Nichtmetall: Raster mit Na und Cl markiert; warum: Metalle geben ab, Nichtmetalle nehmen auf
    metall = {(0, r) for r in range(1, 6)} | {(1, r) for r in range(1, 6)} | {(2, r) for r in range(2, 6)} | {(3, 4), (3, 5), (4, 5), (5, 5)}
    halb = {(2, 1), (3, 2), (3, 3), (4, 3), (4, 4), (5, 4), (6, 5)}
    b = raster(8, 8, 25, 21, lambda c, r: METALL if (c, r) in metall else HALB if (c, r) in halb else CYAN, rand={(0, 2), (6, 2)})
    b += f'  <rect x="262" y="14" width="62" height="44" rx="6" fill="{METALL}"/>\n' + text(293, 44, "Na", TEXT, 24, 700)
    b += e(338, 36)
    b += arrow(352, 36, 392, 36)
    b += text(400, 44, w("gibt"), METALL_T, 24, 700, "start")
    b += f'  <rect x="262" y="88" width="62" height="44" rx="6" fill="{CYAN}"/>\n' + text(293, 118, "Cl", TEXT, 24, 700)
    b += e(338, 110)
    b += arrow(392, 110, 352, 110)
    b += text(400, 118, w("nimmt"), CYAN_T, 24, 700, "start")
    svg("metall-nichtmetall.svg", 545, 146, b)

    # Elektronegativität: nach rechts mehr Protonen, nach oben Kern näher → Fluor (rechts oben) zieht am stärksten
    b = text(8, 24, "↑ " + w("naeher"), ORANGE_T, 22, 700, "start")
    b += raster(30, 36, 26, 13, lambda c, r: BLUE if (c, r) == (6, 1) else LEER)
    b += text(30 + 6 * 28 + 13, 36 + 15 + 12, "F", "#fff", 12, 700)
    b += arrow(14, 122, 14, 40, color=ORANGE_T, width=3, marker="o")
    b += arrow(30, 132, 250, 132, color=ORANGE_T, width=3, marker="o")
    b += text(140, 155, w("protonen"), ORANGE_T, 22, 700)
    b += atom(360, 70, BLUE, "F", [2, 7], rings=[26, 44], outer_seats=1)
    b += text(360, 150, w("zieht"), OK, 22, 700)
    svg("elektronegativitaet.svg", 430, 164, b)


# ---------- Ionenbindung ----------
def ionen():
    # Elektronen wandern: Na gibt sein eines Außenelektron an Cl, danach sind beide außen voll
    b = atom(95, 72, ROSE, "Na", [2, 8, 0], rings=[24, 38, 54])
    b += e(95 + 54, 72)
    b += atom(345, 72, GREEN, "Cl", [2, 8, 7], rings=[24, 38, 54], outer_seats=1, seat_angle=180)
    b += arrow(156, 62, 280, 64, curve=(218, 4), dash=True, color=ORANGE_T, marker="o")
    b += text(220, 154, w("beide"), OK, 22, 700)
    svg("elektronen-wandern.svg", 440, 164, b)

    # Kation und Anion: Protonen und Elektronen zählen
    b = ""
    for x0, sym, p, el, erg, farbe in ((20, "Na", 11, 10, "+", ROSE), (250, "Cl", 17, 18, "−", GREEN)):
        b += ion_kreis(x0 + 26, 30, sym, farbe, 22, 18)
        b += f'  <circle cx="{x0 + 18}" cy="84" r="13" fill="#fecaca" stroke="{NO}" stroke-width="1.5"/>\n' + text(x0 + 18, 92, "+", NO, 22, 700)
        b += text(x0 + 40, 92, str(p), TEXT, 24, 700, "start")
        b += f'  <circle cx="{x0 + 18}" cy="126" r="13" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.5"/>\n' + text(x0 + 18, 134, "−", TEXT, 22, 700)
        b += text(x0 + 40, 134, str(el), TEXT, 24, 700, "start")
        b += f'  <line x1="{x0 + 90}" y1="105" x2="{x0 + 120}" y2="105" stroke="{MUTED}" stroke-width="2.5" marker-end="url(#p)"/>\n'
        b += text(x0 + 165, 118, sym + ("⁺" if erg == "+" else "⁻"), NO if erg == "+" else CYAN_T, 34, 700)
    svg("kation-anion.svg", 470, 150, b)

    # Ladung ablesen: Mg gibt 2 ab → Mg²⁺; O nimmt 2 auf → O²⁻
    b = lewis(60, 54, "Mg", 2, size=28, d=26)
    b += arrow(110, 54, 160, 54)
    b += text(220, 66, "Mg²⁺", NO, 34, 700)
    b += lewis(60, 128, "O", 6, size=28, d=26)
    b += arrow(110, 128, 160, 128)
    b += text(220, 140, "O²⁻", CYAN_T, 34, 700)
    b += text(300, 66, w("gibt2"), METALL_T, 22, 700, "start")
    b += text(300, 140, w("nimmt2"), CYAN_T, 22, 700, "start")
    svg("ladung.svg", 480, 160, b)

    # Verhältnisformel: Mg gibt zwei Elektronen ab, jedes Cl nimmt nur eins → MgCl₂
    b = ion_kreis(80, 80, "Mg", MG, 26, 20)
    b += ion_kreis(260, 34, "Cl", GREEN, 22, 18) + ion_kreis(260, 126, "Cl", GREEN, 22, 18)
    b += e(118, 62) + e(118, 98)
    b += arrow(130, 58, 228, 38, color=ORANGE_T, marker="o", dash=True)
    b += arrow(130, 102, 228, 122, color=ORANGE_T, marker="o", dash=True)
    b += text(400, 92, "MgCl₂", TEXT, 34, 700)
    svg("verhaeltnisformel.svg", 480, 160, b)

    # Ionengitter: fest sitzen die Ionen fest, geschmolzen wandern sie
    b = ""
    for r_ in range(3):
        for c in range(4):
            plus = (r_ + c) % 2 == 0
            b += ion_kreis(30 + c * 40, 26 + r_ * 40, "+" if plus else "−", ROSE if plus else GREEN, 15, 20)
    b += text(90, 158, w("fest"), MUTED, 22, 700)
    lose = [(270, 40, True), (330, 30, False), (390, 52, True), (300, 96, False), (360, 104, True), (420, 92, False)]
    for x, y, plus in lose:
        b += ion_kreis(x, y, "+" if plus else "−", ROSE if plus else GREEN, 15, 20)
        b += arrow(x + (-18 if plus else 18), y + 18, x + (-36 if plus else 36), y + 24, color=MUTED, width=2)
    b += text(345, 158, w("fluessig"), OK, 22, 700)
    svg("ionengitter.svg", 470, 168, b)


# ---------- Atombindung ----------


# ---------- Atombindung ----------
def atombindung():
    # Gemeinsames Paar: H–H, jede Schale enthält beide Elektronen → jedes H zählt 2
    b = f'  <circle cx="120" cy="70" r="50" fill="#dbeafe" fill-opacity="0.5" stroke="{RING}" stroke-width="2"/>\n'
    b += f'  <circle cx="190" cy="70" r="50" fill="#dbeafe" fill-opacity="0.5" stroke="{RING}" stroke-width="2"/>\n'
    b += ion_kreis(102, 70, "H", BLUE, 16, 18) + ion_kreis(208, 70, "H", BLUE, 16, 18)
    b += e(155, 58) + e(155, 82)
    b += text(155, 152, w("jeder2"), OK, 22, 700)
    b += arrow(262, 70, 302, 70)
    b += text(370, 82, "H–H", TEXT, 34, 700)
    svg("elektronenpaar.svg", 440, 162, b)

    # Wie viele Bindungen: rote Punkte = einzelne Elektronen = Bindungen
    b = ""
    for i, (sym, n) in enumerate([("Cl", 7), ("O", 6), ("N", 5), ("C", 4)]):
        x = 55 + i * 110
        b += lewis_frei(x, 62, sym, n)
        b += text(x, 140, str(8 - n), NO, 30, 700)
    svg("wie-viele-bindungen.svg", 440, 152, b)

    # Mehrfachbindung: geteilte Paare zwischen den Atomen
    b = ""
    for row, (sym, paare, farbe, label) in enumerate([("O", 2, CYAN, w("paare2")), ("N", 3, BLUE, w("paare3"))]):
        y = 42 + row * 78
        b += ion_kreis(60, y, sym, farbe, 22, 22) + ion_kreis(190, y, sym, farbe, 22, 22)
        b += f'  <ellipse cx="125" cy="{y}" rx="26" ry="{12 + paare * 6}" fill="#fef3c7" stroke="{E_STROKE}" stroke-width="1.5" stroke-dasharray="4 3"/>\n'
        for k in range(paare):
            yy = y + (k - (paare - 1) / 2) * 13
            b += punkt(117, yy, r=4.5) + punkt(133, yy, r=4.5)
        b += text(300, y + 10, sym + ("=" if paare == 2 else "≡") + sym, TEXT, 30, 700)
        b += text(370, y + 8, label, ORANGE_T, 22, 700, "start")
    svg("mehrfachbindung.svg", 490, 160, b)

    # Polar oder unpolar: das Paar liegt in der Mitte oder rutscht zum stärkeren Atom
    b = ""
    for row, (l, r_, fl, fr, px, label, farbe) in enumerate([("Cl", "Cl", GREEN, GREEN, 150, w("unpolar"), MUTED),
                                                           ("H", "Cl", BLUE, GREEN, 186, w("polar"), NO)]):
        y = 32 + row * 76
        b += f'  <line x1="70" y1="{y}" x2="230" y2="{y}" stroke="{RING}" stroke-width="2" opacity="0.4"/>\n'
        b += ion_kreis(70, y, l, fl, 24, 20) + ion_kreis(230, y, r_, fr, 24, 20)
        b += e(px - 7, y) + e(px + 7, y)
        if row == 1:
            b += text(70, y + 50, "δ+", NO, 22, 700) + text(230, y + 50, "δ−", CYAN_T, 22, 700)
        b += text(300, y + 8, label, farbe, 24, 700, "start")
    svg("polar.svg", 440, 166, b)

    # Moleküle: innen starke Bindung, zwischen den Molekülen nur schwache Kräfte
    b = ""
    mol = [(70, 50), (190, 100), (300, 46)]
    for x, y in mol:
        b += f'  <line x1="{x - 22}" y1="{y}" x2="{x + 22}" y2="{y}" stroke="{TEXT}" stroke-width="6"/>\n'
        b += ion_kreis(x - 24, y, "", CYAN, 16) + ion_kreis(x + 24, y, "", CYAN, 16)
    for (x1, y1), (x2, y2) in [(mol[0], mol[1]), (mol[1], mol[2])]:
        ax, ay, bx, by = x1 + 24, y1, x2 - 24, y2
        dist = math.hypot(bx - ax, by - ay)
        ux, uy = (bx - ax) / dist, (by - ay) / dist
        b += (f'  <line x1="{ax + ux * 20:.1f}" y1="{ay + uy * 20:.1f}" x2="{bx - ux * 20:.1f}" y2="{by - uy * 20:.1f}" '
              f'stroke="{MUTED}" stroke-width="2.5" stroke-dasharray="3 5"/>\n')
    b += text(70, 98, w("stark"), TEXT, 22, 700)
    b += text(255, 146, w("schwach"), MUTED, 22, 700)
    svg("molekuele.svg", 360, 156, b)


# ---------- Metallbindung ----------
GAS = [(-0.5, -0.45), (0.45, -0.5), (-0.4, 0.5), (0.5, 0.4), (0.05, -0.05)]


def metallgitter(x0, y0, cols, rows, d=40, versatz=None, pfeile=False):
    """Atomrümpfe (+) im Raster, dazwischen frei verteilte Elektronen. versatz: {row: dx} verschiebt Reihen."""
    versatz = versatz or {}
    s = ""
    for r_ in range(rows):
        for c in range(cols):
            x, y = x0 + c * d + versatz.get(r_, 0), y0 + r_ * d
            s += ion_kreis(x, y, "+", METALL, 13, 18)
    k = 0
    for r_ in range(rows - 1):
        for c in range(cols - 1):
            gx = x0 + (c + 0.5) * d + (versatz.get(r_, 0) + versatz.get(r_ + 1, 0)) / 2
            gy = y0 + (r_ + 0.5) * d
            ox, oy = GAS[k % len(GAS)]
            k += 1
            s += e(gx + ox * 10, gy + oy * 10, 4.5)
            if pfeile:
                s += arrow(gx + ox * 10 + 7, gy + oy * 10, gx + ox * 10 + 20, gy + oy * 10, color=ORANGE_T, width=2, marker="o")
    return s


def metall():
    b = metallgitter(80, 22, 6, 3, d=44)
    b += text(190, 152, w("gas"), METALL_T, 22, 700)
    svg("elektronengas.svg", 380, 162, b)

    # Eigenschaften: Elektronen fließen (leitet); Schichten gleiten, das Gas hält sie (verformbar)
    b = metallgitter(26, 26, 4, 3, d=40, pfeile=True)
    b += text(86, 150, w("leitet"), ORANGE_T, 24, 700)
    b += metallgitter(236, 26, 4, 3, d=40, versatz={0: 20})
    b += arrow(250, 4, 290, 4, color=MUTED, width=2.5)
    b += text(296, 150, w("verformbar"), METALL_T, 24, 700)
    svg("metall-eigenschaften.svg", 400, 160, b)


# ---------- Welche Bindung? ----------
def welche():
    # Nach den Elementen: Metall + Nichtmetall geben/nehmen, Nichtmetalle teilen, Metalle legen in einen Topf
    b = ""
    reihen = [((METALL, "M"), (CYAN, "N"), "gebnehm"), ((CYAN, "N"), (CYAN, "N"), "teilen"), ((METALL, "M"), (METALL, "M"), "topf")]
    for i, ((f1, s1), (f2, s2), key) in enumerate(reihen):
        y = 26 + i * 50
        b += ion_kreis(40, y, s1, f1, 20, 20) + ion_kreis(140, y, s2, f2, 20, 20)
        if key == "gebnehm":
            b += e(70, y) + arrow(80, y, 108, y, color=ORANGE_T, marker="o", width=2)
        elif key == "teilen":
            b += e(84, y) + e(96, y)
        else:
            b += e(72, y - 8, 4.5) + e(90, y + 6, 4.5) + e(108, y - 6, 4.5)
        b += text(190, y + 8, w(key), TEXT, 22, 700, "start")
    svg("nach-elementen.svg", 420, 152, b)

    # Nach der ΔEN: das Paar rutscht immer weiter, bis es ganz hinüberwandert
    k = w("komma")
    b = ""
    # drei gleich breite Abschnitte (nicht maßstäblich), darüber je ein Beispiel: das Paar wandert nach rechts
    teile = [(HALB, w("unpolar"), "Cl", "Cl", 0, GREEN), (E_FILL, w("polar"), "H", "Cl", 10, BLUE), (ROSE, w("ionen"), "Na⁺", "Cl⁻", 22, ROSE)]
    for i, (farbe, label, l, r_, schub, fl) in enumerate(teile):
        x = 20 + i * 150
        cx = x + 75
        b += f'  <rect x="{x}" y="92" width="150" height="16" fill="{farbe}"/>\n'
        if i < 2:
            b += f'  <line x1="{cx - 40}" y1="46" x2="{cx + 40}" y2="46" stroke="{RING}" stroke-width="2" opacity="0.45"/>\n'
        b += text(cx, 138, label, TEXT, 22, 700)
        b += ion_kreis(cx - 42, 46, l, fl, 18, 14 if len(l) > 1 else 16)
        b += ion_kreis(cx + 42, 46, r_, GREEN, 18, 14)
        b += e(cx - 5 + schub, 46, 4.5) + e(cx + 5 + schub, 46, 4.5)
    for i, v in enumerate(("0.4", "1.7")):
        b += text(170 + i * 150, 86, v.replace(".", k), MUTED, 18)
    svg("en-differenz.svg", 490, 150, b)



KAPITEL = (grundlagen, ionen, atombindung, metall, welche)


def zeichne():
    global LANG
    bilder.clear()
    for LANG in SPRACHEN:
        for kapitel in KAPITEL:
            kapitel()


def messen():
    wuensche = [[t, s, wt] for t, s, wt in sorted(fehlend)]
    out = subprocess.run(["node", os.path.join(REPO, "tools/bilder/schrift.mjs"), json.dumps(wuensche)],
                         check=True, capture_output=True, text=True).stdout
    masse.update(json.loads(out))
    with open(MASSE, "w") as f:
        json.dump(dict(sorted(masse.items())), f, ensure_ascii=False, indent=1)
        f.write("\n")


if __name__ == "__main__":
    zeichne()
    if fehlend:
        messen()
        fehlend.clear()
        zeichne()
        assert not fehlend, fehlend
    woerter = {lang: {} for lang in SPRACHEN}
    for name, je_sprache in sorted(bilder.items()):
        gerippe, _ = je_sprache["de"]
        for lang in SPRACHEN:
            assert je_sprache[lang][0] == gerippe, f"{name}: Lage hängt von der Sprache ab ({lang})"
        teile = [gerippe[0]]
        for n, rest in enumerate(gerippe[1:], 1):
            for lang in SPRACHEN:
                woerter[lang][f"chemie.{name}.{n}"] = je_sprache[lang][1][n - 1]
            teile += [escape(je_sprache["de"][1][n - 1], quote=False), rest]
        stuecke = "".join(teile).split('data-t="@"')
        svg_text = stuecke[0] + "".join(f'data-t="chemie.{name}.{i}"' + t for i, t in enumerate(stuecke[1:], 1))
        with open(OUT + name + ".svg", "w") as f:
            f.write(svg_text)
    for lang in SPRACHEN:
        pfad = os.path.join(REPO, f"data/bilder/{lang}.json")
        alt = json.load(open(pfad))
        neu = {k: v for k, v in alt.items() if not k.startswith("chemie.")} | woerter[lang]
        with open(pfad, "w") as f:
            json.dump(dict(sorted(neu.items())), f, ensure_ascii=False, indent=2)
            f.write("\n")
    print(len(bilder), "Bilder,", len(woerter["de"]), "Texte")
