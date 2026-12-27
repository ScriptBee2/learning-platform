# Draws the why-images of the chemistry punch cards: assets/images/chemistry/*.svg (one image for all languages).
# Words come from i18n/<language>.json (chemistry.image.word.*), signs get chemistry.image.<image>.<n>.
# Call: python3 tools/images/chemistry.py   (rules and tools: tools/images/draw.py)
#
# Rules (design/cards.md, „Bilder (SVG)“):
#   - Font of the page („Lern Sans“); the image stands directly in the page (inlineSvg in js/core/dom.js).
#   - Symbols (element symbols, charges) sit centred in circles or at their point by their real ink.
# The ink is measured by tools/images/font.mjs in the browser; the values live in tools/images/font-sizes.json and
# are measured again automatically for new texts.
import math
import draw as D
from draw import text, symbol

from draw import TEXT, MUTED, RING, E_FILL, E_STROKE, PURPLE, CYAN


def svg(name, w_, h, body, attr=""):
    D.svg(name, w_, h, body, attr=attr)


# ---------- Fronts of the flash cards (design/cards.md, „Lernkarte im Dialog“: Vorderseite mit Bild) ----------
# Friendlier than the punch cards: outer shells glow cyan as in the octet rule, inner electrons grey, the bond green,
# nuclei in the colour of their group with a face as on the stage. Colours: tokens of app/css/theme.css.
GLOW = "#22d3ee"; INNER = "#d6d1c8"; INNER_S = "#a8a29e"; BOND = "#03bc03"; PAPER = "#fffdf5"
ALKALI = "#f87171"; HALOGEN = "#60a5fa"; HALOGEN_T = "#1d4ed8"
PERIOD = "#d97706"; PERIOD_L = "#fde68a"; GROUP = "#2563eb"; GROUP_M = "#bae6fd"; GROUP_L = "#e0f2fe"; CELL = "#e5e7eb"
BOND_BLUE, BOND_BLUE_T = "#60a5fa", "#1d4ed8"; BOND_CYAN, BOND_CYAN_T = "#22d3ee", "#155e75"
BOND_YELLOW, BOND_YELLOW_T = "#fbbf24", "#854d0e"; AMBER, AMBER_T = "#f59e0b", "#92400e"; SOFT = "#475569"


def wc(k):
    """Word of the flash card images (key chemistry.image.word.card-<k>)"""
    return D.word("chemistry.image.word.card-" + k)


def mix(color, a, base=(253, 250, 244)):
    """color over the page surface with share a (as color-mix in the CSS)"""
    c = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(x * a + y * (1 - a)) for x, y in zip(c, base))


def face(cx, cy, r, fill):
    """nucleus with a smiling face, as makeAtom on the stage"""
    k = r / 14
    return (f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"/>\n'
            f'  <circle cx="{cx - 4.5 * k:.1f}" cy="{cy - 3 * k:.1f}" r="{1.8 * k:.1f}" fill="{TEXT}"/>\n'
            f'  <circle cx="{cx + 4.5 * k:.1f}" cy="{cy - 3 * k:.1f}" r="{1.8 * k:.1f}" fill="{TEXT}"/>\n'
            f'  <path d="M{cx - 5 * k:.1f} {cy + 3 * k:.1f} Q{cx:.1f} {cy + 9 * k:.1f} {cx + 5 * k:.1f} {cy + 3 * k:.1f}" fill="none" '
            f'stroke="{TEXT}" stroke-width="{1.8 * k:.1f}" stroke-linecap="round"/>\n')


def glow_ring(cx, cy, r, width=3):
    """outer shell: cyan with a soft glow (a wide light ring below)"""
    return (f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{PAPER}" stroke="{GLOW}" stroke-width="{width + 6}" stroke-opacity="0.25"/>\n'
            f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{GLOW}" stroke-width="{width}"/>\n')


def ring_electrons(cx, cy, r, angles, er, inner=False):
    s = ""
    for a in angles:
        x, y = cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
        fill, stroke = (INNER, INNER_S) if inner else (E_FILL, E_STROKE)
        s += f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{er}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>\n'
    return s


def flashcards():
    # Period & main group: part of the table, period 3 (orange, Na) and main group VII (blue, Cl), labels outside
    cw, ch, g, x0, y0 = 36, 30, 5, 146, 84
    b = ""
    gx = x0 + 6 * (cw + g)
    b += f'  <rect x="{gx - 4}" y="{y0 - 30}" width="{cw + 8}" height="{4 * (ch + g) + 30}" rx="8" fill="{GROUP_L}" stroke="{GROUP}" stroke-width="2.5"/>\n'
    for i, numeral in enumerate(("I", "II", "III", "IV", "V", "VI", "VII", "VIII")):
        b += text(x0 + i * (cw + g) + cw / 2, y0 - 10, numeral, MUTED, 14, 700)
    for r_ in range(4):
        for i in range(8):
            if r_ == 0 and 0 < i < 7:
                continue
            fill = PERIOD_L if r_ == 2 else GROUP_M if i == 6 else CELL
            b += f'  <rect x="{x0 + i * (cw + g)}" y="{y0 + r_ * (ch + g)}" width="{cw}" height="{ch}" rx="5" fill="{fill}"/>\n'
    ry = y0 + 2 * (ch + g)
    b += f'  <rect x="{x0 - 4}" y="{ry - 4}" width="{8 * (cw + g) - g + 8}" height="{ch + 8}" rx="8" fill="none" stroke="{PERIOD}" stroke-width="2.5"/>\n'
    b += f'  <rect x="{x0}" y="{ry}" width="{cw}" height="{ch}" rx="5" fill="{PERIOD}"/>\n' + symbol(x0 + cw / 2, ry + ch / 2, "Na", "#ffffff", 15)
    b += f'  <rect x="{gx}" y="{ry}" width="{cw}" height="{ch}" rx="5" fill="{GROUP}"/>\n' + symbol(gx + cw / 2, ry + ch / 2, "Cl", "#ffffff", 15)
    b += text(x0 - 14, ry + 12, wc("period"), PERIOD, 17, 700, "end") + text(x0 - 14, ry + 31, wc("shells"), PERIOD, 15, None, "end")
    b += text(476, 20, wc("group"), GROUP, 17, 700, "end") + text(476, 40, wc("outer"), GROUP, 15, None, "end")
    svg("card-periods.svg", 480, 228, b)

    # Lewis notation in the friendly look of the card (the explanation draws it as in the school book):
    # symbol in a light circle of its group colour, pairs yellow, the bond a green bar
    b = ""
    for cx, sides in ((70, (-90, 90, 180)), (250, (-90, 90, 0))):
        b += f'  <circle cx="{cx}" cy="70" r="30" fill="{mix(HALOGEN, 0.25)}" stroke="{HALOGEN}" stroke-width="2"/>\n'
        b += symbol(cx, 70, "Cl", HALOGEN_T, 26)
        for a in sides:
            for off in (-9, 9):
                ra = math.radians(a)
                x = cx + 44 * math.cos(ra) - off * math.sin(ra); y = 70 + 44 * math.sin(ra) + off * math.cos(ra)
                b += f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.5"/>\n'
    b += f'  <rect x="114" y="65" width="92" height="10" rx="5" fill="{BOND}"/>\n'
    b += text(160, 150, wc("chlorine"), SOFT, 16)
    svg("card-lewis.svg", 320, 160, b)

    # Octet rule: neon with a full outer shell, as in the explanation
    b = glow_ring(120, 92, 70) + f'  <circle cx="120" cy="92" r="40" fill="none" stroke="{RING}" stroke-width="3"/>\n'
    b += face(120, 92, 24, PURPLE)
    b += ring_electrons(120, 92, 40, (-90, 90), 8, inner=True)
    b += ring_electrons(120, 92, 70, [-67.5 + 45 * k for k in range(8)], 8.5)
    b += text(120, 204, wc("neon"), TEXT, 22, 700)
    svg("card-octet.svg", 240, 214, b)

    # Ionic bond: the end of the bond film (Na⁺ and Cl⁻), outer shells glowing
    b = glow_ring(70, 80, 44) + face(70, 80, 15, ALKALI)
    b += glow_ring(220, 80, 56) + face(220, 80, 17, HALOGEN)
    b += ring_electrons(220, 80, 56, [-112.5, -67.5, -22.5, 22.5, 67.5, 112.5, 157.5, 202.5], 6)
    b += symbol(70, 168, "Na⁺", TEXT, 20) + symbol(220, 168, "Cl⁻", TEXT, 20)
    svg("card-ionic.svg", 290, 186, b)

    # Covalent bond: Cl–Cl, the shared pair as a green bar
    b = f'  <line x1="140" y1="80" x2="200" y2="80" stroke="{BOND}" stroke-width="7" stroke-linecap="round"/>\n'
    for cx, angles in ((84, (-60, -120, 165, 195, 120, 60)), (256, (-120, -60, 15, -15, 60, 120))):
        b += glow_ring(cx, 80, 56) + face(cx, 80, 17, HALOGEN)
        b += ring_electrons(cx, 80, 56, angles, 6)
        b += symbol(cx, 168, "Cl", TEXT, 20)
    svg("card-covalent.svg", 340, 186, b)

    # Metallic bond: six Na⁺ in the electron gas, the electrons between them
    b = f'  <rect x="8" y="8" width="264" height="194" rx="26" fill="#fdf2cc" stroke="#fcd34d" stroke-width="2" stroke-dasharray="6 5"/>\n'
    for row, y in enumerate((52, 140)):
        for col, x in enumerate((52, 140, 228)):
            b += glow_ring(x, y, 30, 2.5) + face(x, y, 11, ALKALI) + symbol(x, y + 44, "Na⁺", TEXT, 13)
    for x, y in ((96, 34), (184, 76), (96, 118), (184, 162), (22, 96), (258, 108)):
        b += f'  <circle cx="{x}" cy="{y}" r="5" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.5"/>\n'
    svg("card-metallic.svg", 280, 210, b)

    # Which bond? elements → bond, a tag with the ΔEN, below the three ranges of the ΔEN (narrow, so the text stays
    # readable on the phone too)
    R = 426
    b = text(0, 15, wc("metals"), AMBER_T, 15, 700, "start") + text(0, 33, wc("metals-do"), SOFT, 13, None, "start")
    b += text(R, 15, wc("nonmetals"), BOND_CYAN_T, 15, 700, "end") + text(R, 33, wc("nonmetals-do"), SOFT, 13, None, "end")
    def chip(x, y, metal):
        c, ct, lbl = (AMBER, AMBER_T, "M") if metal else (BOND_CYAN, BOND_CYAN_T, "NM")
        return f'  <rect x="{x}" y="{y}" width="38" height="38" rx="10" fill="{mix(c, 0.25)}" stroke="{c}" stroke-width="1.5"/>\n' + symbol(x + 19, y + 19, lbl, ct, 14)
    rows = [(True, False, BOND_BLUE, BOND_BLUE_T, "ionic"), (False, False, BOND_CYAN, BOND_CYAN_T, "covalent"),
            (True, True, BOND_YELLOW, BOND_YELLOW_T, "metallic")]
    for i, (m1, m2, c, ct, key) in enumerate(rows):
        y = 52 + i * 62
        b += chip(0, y + 4, m1) + symbol(46, y + 23, "+", MUTED, 15) + chip(54, y + 4, m2)
        b += (f'  <path d="M98 {y + 23} H116" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>\n'
              f'  <path d="M112 {y + 17} l7 6 l-7 6" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>\n')
        b += f'  <rect x="126" y="{y}" width="{R - 126}" height="48" rx="12" fill="{mix(c, 0.16)}" stroke="{c}" stroke-width="1.8"/>\n'
        b += text(138, y + 20, wc(key), ct, 17, 700, "start") + text(138, y + 39, wc(key + "-how"), SOFT, 13, None, "start")
        b += f'  <rect x="{R - 104}" y="{y + 6}" width="96" height="20" rx="10" fill="{mix(c, 0.45)}"/>\n' + text(R - 56, y + 20.5, wc(key + "-tag"), ct, 12.5, 700)
    y = 52 + 3 * 62 + 2
    b += f'  <path d="M0 {y} H{R}" stroke="#e7dccb" stroke-width="1.5"/>\n'
    b += text(0, y + 22, wc("check"), TEXT, 13, 700, "start")
    for x, key, ct, wt in ((140, "range-1", BOND_CYAN_T, None), (265, "range-2", BOND_CYAN_T, 700), (375, "range-3", BOND_BLUE_T, 700)):
        b += text(x, y + 22, wc(key), ct, 13, wt)
    D.svg("card-bond-choice.svg", R + 12, y + 34, attr='data-width="full"', body= f'  <g transform="translate(6 3)">\n{b}  </g>\n')


# ---------- Backs of the punch cards (design/cards.md, „Rückseite der Lochkarte“) ----------
# Same style as card-bond-choice.svg: light rounded boxes, one colour family per meaning. Metal amber, non-metal cyan,
# ionic blue, metallic yellow; plus red, minus blue, electrons yellow everywhere. Width 438 like card-bond-choice.
BW = 438
FULL = 'data-width="full"'       # full width of the card like card-bond-choice, so the small texts stay readable
ARROW_C = "#94a3b8"
EM_GREEN, EM_GREEN_T = "#4ade80", "#047857"
PLUS, PLUS_T = "#fb7185", "#b91c1c"
MINUS, MINUS_T = BOND_BLUE, BOND_BLUE_T


def wb(k):
    """Word of the punch card backs (key chemistry.image.word.back-<k>)"""
    return D.word("chemistry.image.word.back-" + k)


def bbox(x, y, w_, h, c, a=0.16, rx=12, sw=1.8, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'  <rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="{rx}" fill="{mix(c, a)}" stroke="{c}" stroke-width="{sw}"{d}/>\n'


def bchip(x, y, sym, c, ct, w_=38, h=38, size=14):
    return bbox(x, y, w_, h, c, 0.25, 10, 1.5) + symbol(x + w_ / 2, y + h / 2, sym, ct, size)


def btag(x, y, w_, label, c, ct, size=12.5):
    return f'  <rect x="{x}" y="{y}" width="{w_}" height="20" rx="10" fill="{mix(c, 0.45)}"/>\n' + text(x + w_ / 2, y + 14.5, label, ct, size, 700)


def barrow(x1, y, x2, c=ARROW_C):
    return (f'  <path d="M{x1} {y} H{x2}" stroke="{c}" stroke-width="2.5" stroke-linecap="round"/>\n'
            f'  <path d="M{x2 - 4} {y - 6} l7 6 l-7 6" fill="none" stroke="{c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>\n')


def bel(x, y, r=4.5):
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.3"/>\n'


def bseat(x, y, r=4.5):
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="none" stroke="{PLUS_T}" stroke-width="1.4" stroke-dasharray="2.5 2"/>\n'


def batom(x, y, sym, c, ct, r=30, n=0, seats=0, core=15, ring=CYAN):
    """core with symbol, outer ring, n electrons spread evenly, seats empty"""
    s = f'  <circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{ring}" stroke-width="2.2" stroke-opacity="0.8"/>\n'
    s += f'  <circle cx="{x}" cy="{y}" r="{core}" fill="{mix(c, 0.35)}" stroke="{c}" stroke-width="1.5"/>\n' + symbol(x, y, sym, ct, 14)
    tot = n + seats
    for i in range(tot):
        a = math.radians(-90 + i * 360 / tot)
        s += (bel if i < n else bseat)(x + r * math.cos(a), y + r * math.sin(a))
    return s


def bion(x, y, sign, r=15):
    c, ct = (PLUS, PLUS_T) if sign == "+" else (MINUS, MINUS_T)
    return f'  <circle cx="{x}" cy="{y}" r="{r}" fill="{mix(c, 0.3)}" stroke="{c}" stroke-width="1.6"/>\n' + symbol(x, y, sign, ct, 17)


def bcore(x, y, r=17, size=18):
    """atomic core of a metal: yellow with a red plus"""
    return f'  <circle cx="{x}" cy="{y}" r="{r}" fill="{mix(BOND_YELLOW, 0.4)}" stroke="{BOND_YELLOW}" stroke-width="1.6"/>\n' + symbol(x, y, "+", PLUS_T, size)


def bfact(x, y, w_, h, title, sub, c, ct, icon=""):
    """box with a title and a small line below; icon: drawing left of the text (then the text starts further right)"""
    tx = x + (40 if icon else 14)
    return bbox(x, y, w_, h, c) + icon + text(tx, y + h / 2 - 3, title, ct, 15, 700, "start") + text(tx, y + h / 2 + 14, sub, SOFT, 12.5, None, "start")


def backs():
    # Octet rule: Cl with 7 → Ar with 8 = noble gas state, stable
    b = batom(60, 66, "Cl", CYAN, BOND_CYAN_T, 38, 7, 1) + text(60, 128, wb("outer-7"), SOFT, 13)
    b += barrow(116, 66, 150)
    b += batom(214, 66, "Ar", EM_GREEN, EM_GREEN_T, 38, 8) + text(214, 128, wb("outer-8"), SOFT, 13)
    b += bbox(282, 34, 150, 64, EM_GREEN) + text(357, 61, wb("noble-gas"), EM_GREEN_T, 15, 700) + text(357, 83, wb("stable"), SOFT, 13)
    svg("octet.svg", BW, 142, b, FULL)

    # Electronegativity: the pair sits closer to Cl; bars with the EN values
    b = f'  <path d="M96 62 H262" stroke="{ARROW_C}" stroke-width="2" stroke-opacity="0.5"/>\n'
    b += batom(70, 62, "H", BOND_BLUE, BOND_BLUE_T, 26) + batom(300, 62, "Cl", CYAN, BOND_CYAN_T, 38)
    b += f'  <ellipse cx="224" cy="62" rx="20" ry="13" fill="{mix(BOND_YELLOW, 0.3)}" stroke="{BOND_YELLOW}" stroke-width="1.5"/>\n' + bel(217, 62) + bel(231, 62)
    b += barrow(190, 30, 236, BOND_CYAN_T) + text(214, 20, wb("pulls-harder"), BOND_CYAN_T, 13, 700)
    for i, (sym, v, c, ct, key) in enumerate((("H", 2.2, BOND_BLUE, BOND_BLUE_T, "en-h"), ("Cl", 3.2, CYAN, BOND_CYAN_T, "en-cl"))):
        y = 116 + i * 26
        b += symbol(24, y, sym, ct, 14) + f'  <rect x="44" y="{y - 8}" width="{v * 90:.0f}" height="16" rx="8" fill="{mix(c, 0.45)}"/>\n'
        b += text(52 + v * 90, y + 5, wb(key), ct, 13, 700, "start")
    svg("electronegativity.svg", BW, 156, b, FULL)

    # Electrons move: one electron from Na to Cl
    b = batom(70, 62, "Na", AMBER, AMBER_T, 32, 1) + batom(330, 62, "Cl", CYAN, BOND_CYAN_T, 38, 7, 1)
    b += (f'  <path d="M108 44 Q200 0 286 44" fill="none" stroke="{AMBER_T}" stroke-width="2.2" stroke-dasharray="6 5"/>\n'
          f'  <path d="M280 36 l8 9 l-11 2" fill="none" stroke="{AMBER_T}" stroke-width="2.2" stroke-linecap="round"/>\n')
    b += bel(200, 22, 5.5)
    b += btag(14, 112, 112, wb("gives"), AMBER, AMBER_T) + btag(274, 112, 112, wb("takes"), CYAN, BOND_CYAN_T)
    b += text(200, 126, wb("metal-to-nonmetal"), SOFT, 13)
    svg("electrons-move.svg", BW, 140, b, FULL)

    # Cation and anion: count protons and electrons
    b = ""
    for y, sym, p, n, plus in ((4, "Na", 11, 10, True), (66, "Cl", 17, 18, False)):
        c, ct = (PLUS, PLUS_T) if plus else (MINUS, MINUS_T)
        b += bchip(0, y + 5, sym, AMBER if plus else CYAN, AMBER_T if plus else BOND_CYAN_T, 44)
        b += text(56, y + 22, f"{p} p⁺", PLUS_T, 14, 700, "start") + text(56, y + 40, f"{n} e⁻", MINUS_T, 14, 700, "start")
        b += barrow(112, y + 24, 134)
        b += bbox(146, y, BW - 152, 48, c)
        b += text(160, y + 21, wb("cation" if plus else "anion"), ct, 17, 700, "start")
        b += text(160, y + 40, wb("gave-1" if plus else "took-1"), SOFT, 13, None, "start")
        b += btag(BW - 120, y + 6, 106, wb("positive" if plus else "negative"), c, ct)
    svg("cation-anion.svg", BW, 118, b, FULL)

    # Ionic lattice: lattice and its properties
    b = bbox(4, 4, 196, 150, BOND_BLUE, 0.12, 16, 1.8, "6 5")
    for r_ in range(3):
        for c in range(4):
            b += bion(40 + c * 41, 38 + r_ * 41, "+" if (r_ + c) % 2 == 0 else "−")
    for i, key in enumerate(("hard", "brittle", "melt")):
        b += bfact(216, 4 + i * 51, BW - 222, 46, wb(key), wb(key + "-why"), BOND_BLUE, BOND_BLUE_T)
    svg("ionic-lattice.svg", BW, 158, b, FULL)

    # Electron pair: two Cl share one pair
    b = batom(130, 66, "Cl", CYAN, BOND_CYAN_T, 40) + batom(232, 66, "Cl", CYAN, BOND_CYAN_T, 40)
    for x, y in ((130, 26), (130, 106), (90, 66), (232, 26), (232, 106), (272, 66)):
        b += bel(x - 7, y) + bel(x + 7, y)
    b += f'  <ellipse cx="181" cy="66" rx="16" ry="22" fill="{mix(EM_GREEN, 0.25)}" stroke="{EM_GREEN_T}" stroke-width="1.6"/>\n' + bel(181, 57) + bel(181, 75)
    b += text(181, 134, wb("bonding-pair"), EM_GREEN_T, 13, 700)
    b += bbox(316, 46, 116, 40, CYAN) + symbol(374, 66, "Cl–Cl", BOND_CYAN_T, 18)
    svg("electron-pair.svg", BW, 146, b, FULL)

    # Polar or non-polar: the pair in the middle or closer to Cl
    b = ""
    for y, left, lc, lct, shift, key, c, ct, polar in ((4, "Cl", CYAN, BOND_CYAN_T, 0, "nonpolar", CYAN, BOND_CYAN_T, False),
                                                     (70, "H", BOND_BLUE, BOND_BLUE_T, 30, "polar", BOND_BLUE, BOND_BLUE_T, True)):
        b += bbox(0, y, BW - 6, 58, c, 0.12)
        b += bchip(14, y + 10, left, lc, lct) + bchip(170, y + 10, "Cl", CYAN, BOND_CYAN_T)
        b += f'  <path d="M52 {y + 29} H170" stroke="{ARROW_C}" stroke-width="2" stroke-opacity="0.5"/>\n'
        b += bel(104 + shift, y + 29) + bel(118 + shift, y + 29)
        if polar:
            b += text(66, y + 22, "δ+", PLUS_T, 14, 700) + text(222, y + 22, "δ−", MINUS_T, 14, 700)
        b += text(240, y + 26, wb(key), ct, 15, 700, "start") + text(240, y + 44, wb(key + "-why"), SOFT, 12.5, None, "start")
    svg("polar.svg", BW, 132, b, FULL)

    # Molecules: single water molecules with space between them
    b = bbox(4, 4, 196, 150, CYAN, 0.08, 16, 1.5, "6 5")
    for x, y, rot in ((52, 46, -15), (148, 40, 20), (100, 104, 5), (40, 126, 30), (162, 118, -25)):
        b += (f'  <g transform="translate({x} {y}) rotate({rot})">\n'
              f'  <circle cx="-17" cy="13" r="9" fill="{mix(BOND_BLUE, 0.3)}" stroke="{BOND_BLUE}" stroke-width="1.3"/>\n'
              f'  <circle cx="17" cy="13" r="9" fill="{mix(BOND_BLUE, 0.3)}" stroke="{BOND_BLUE}" stroke-width="1.3"/>\n'
              f'  <circle cx="0" cy="0" r="15" fill="{mix(CYAN, 0.35)}" stroke="{CYAN}" stroke-width="1.5"/>\n'
              + symbol(0, 0, "O", BOND_CYAN_T, 13) + '  </g>\n')
    for i, key in enumerate(("insulator", "low-boiling")):
        b += bfact(216, 22 + i * 62, BW - 222, 50, wb(key), wb(key + "-why"), CYAN, BOND_CYAN_T)
    svg("molecules.svg", BW, 158, b, FULL)

    # Giving away electrons: Al → atomic core 3+ and 3 electrons
    b = batom(64, 62, "Al", BOND_YELLOW, BOND_YELLOW_T, 36, 3) + text(64, 126, wb("metal-atom"), SOFT, 13)
    b += barrow(116, 62, 150)
    b += f'  <circle cx="210" cy="62" r="22" fill="{mix(BOND_YELLOW, 0.35)}" stroke="{BOND_YELLOW}" stroke-width="1.6"/>\n' + symbol(210, 62, "Al", BOND_YELLOW_T, 15)
    b += f'  <circle cx="231" cy="40" r="12" fill="{mix(PLUS, 0.3)}" stroke="{PLUS}" stroke-width="1.3"/>\n' + symbol(231, 40, "3+", PLUS_T, 11)
    b += text(210, 126, wb("core"), PLUS_T, 13, 700)
    b += symbol(290, 62, "+", SOFT, 18) + bel(334, 62, 6) + bel(354, 62, 6) + bel(374, 62, 6) + text(354, 126, wb("electrons-3"), MINUS_T, 13, 700)
    svg("give-electrons.svg", BW, 140, b, FULL)

    # Electron gas: cores in the yellow pot, electrons free; legend with the same signs
    b = bbox(4, 4, 212, 140, BOND_YELLOW, 0.2, 22, 2, "6 5")
    for y in (46, 106):
        for x in (44, 110, 176):
            b += bcore(x, y)
    for x, y in ((77, 30), (143, 72), (77, 118), (200, 76), (20, 78), (143, 128), (110, 16)):
        b += bel(x, y, 5)
    b += bfact(228, 16, BW - 230, 50, wb("cores"), wb("cores-why"), BOND_YELLOW, BOND_YELLOW_T, bcore(248, 41, 11, 14))
    b += bfact(228, 82, BW - 230, 50, wb("free-electrons"), wb("free-electrons-why"), BOND_YELLOW, BOND_YELLOW_T, bel(248, 107, 6))
    svg("electron-gas.svg", BW, 148, b, FULL)

    # Metal lattice: three properties, each with a small picture
    def cores(x0, y0, shift=0):
        s = ""
        for r_ in range(2):
            for c in range(3):
                s += bcore(x0 + c * 30 + (shift if r_ == 0 else 0), y0 + r_ * 30, 11, 13)
        return s
    def cell(x, key, pic):
        return (bbox(x, 4, 138, 150, BOND_YELLOW, 0.14, 14) + pic
                + text(x + 69, 120, wb(key), BOND_YELLOW_T, 15, 700) + text(x + 69, 140, wb(key + "-why"), SOFT, 12))
    p1 = cores(40, 40) + bel(55, 55) + bel(85, 55) + barrow(30, 86, 110, BOND_YELLOW_T)
    p2 = cores(176, 44, 14) + barrow(174, 24, 222)
    p3 = (f'  <rect x="318" y="30" width="64" height="56" rx="8" fill="{mix(BOND_YELLOW, 0.35)}" stroke="{BOND_YELLOW}" stroke-width="1.5"/>\n'
          '  <path d="M330 76 L352 40" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-opacity="0.9"/>\n'
          '  <path d="M344 78 L364 46" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity="0.8"/>\n'
          '  <path d="M394 26 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z" fill="#fde68a" stroke="#d97706" stroke-width="1"/>\n')
    b = cell(2, "conductor", p1) + cell(148, "malleable", p2) + cell(294, "shiny", p3)
    svg("metal-properties.svg", BW, 158, b, FULL)


if __name__ == "__main__":
    D.run("chemistry", (backs, flashcards))
