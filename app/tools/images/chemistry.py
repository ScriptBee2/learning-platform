# Draws the why-images of the chemistry punch cards: assets/images/chemistry/*.svg (one image for all languages).
# Words come from i18n/<language>.json (chemistry.image.word.*), signs get chemistry.image.<image>.<n>.
# Call: python3 tools/images/chemistry.py   (rules and tools: tools/images/draw.py)
#
# Rules (design/cards.md, „Bilder (SVG)“):
#   - Font of the page („Lern Sans“); the image stands directly in the page (inlineSvg in js/core/dom.js).
#   - Symbols (element symbols, charges) sit centred in circles or at their point by their real ink.
#   - Electron dots around a Lewis symbol: always DOT_GAP between the letter's edge and the dot, on every side.
# The ink is measured by tools/images/font.mjs in the browser; the values live in tools/images/font-sizes.json and
# are measured again automatically for new texts.
import math
import draw as D
from draw import text, symbol

from draw import TEXT, MUTED, RING, E_FILL, E_STROKE, ROSE, GREEN, PURPLE, CYAN, BLUE, METAL, METALLOID, EMPTY, OK, NO, CYAN_T, METAL_T, ORANGE_T
MG = "#fb923c"

DOT_R = 4.2            # electron in the Lewis symbol
DOT_GAP = 5            # letter edge → dot edge
PAIR = 6               # half the distance between the two dots of a pair

def w(k):
    """Word from i18n/<language>.json (key chemistry.image.word.<k>)"""
    return D.word("chemistry.image.word." + k)


def svg(name, w_, h, body):
    D.svg(name, w_, h, body, defs='<marker id="p" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">'
          f'<path d="M0 0 L10 5 L0 10 Z" fill="{MUTED}"/></marker>'
          '<marker id="o" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">'
          f'<path d="M0 0 L10 5 L0 10 Z" fill="{ORANGE_T}"/></marker>')


def e(x, y, r=5.5, faint=False):
    extra = ' opacity="0.5"' if faint else ""
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.4"{extra}/>\n'


def seat(x, y, r=5.5):
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="none" stroke="{NO}" stroke-width="1.8" stroke-dasharray="3 2.5"/>\n'


def atom(cx, cy, core, sym, shells, rings, outer_seats=0, core_r=16, seat_angle=None):
    """shells: electrons per shell (inside → outside); inner shells faint. Empty seats outside dashed red.
    seat_angle: angle (degrees, 0 = right, 180 = left) where the last empty seat should sit."""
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
    s += symbol(cx, cy, sym, TEXT, 16)
    return s


def dot(x, y, red=False, r=DOT_R):
    stroke = NO if red else E_STROKE
    return f'  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{E_FILL}" stroke="{stroke}" stroke-width="{2.2 if red else 1.2}"/>\n'


def lewis(cx, cy, sym, n, size=28, fill=TEXT, red_single=False, **_):
    """Lewis symbol, middle of the ink on (cx, cy): first one dot each top, right, bottom, left, then pairs.
    Every dot has DOT_GAP to the letter's edge. red_single: unpaired electrons with a red edge."""
    l, r, a, d = D.ink(sym, size)
    y0 = D.baseline(cy, sym, size)
    half_w = (l + r) / 2
    gap = DOT_GAP + DOT_R
    edge = {(0, -1): y0 - a - gap, (0, 1): y0 + d + gap, (1, 0): cx + half_w + gap, (-1, 0): cx - half_w - gap}
    s = symbol(cx, cy, sym, fill, size)
    sides = [(0, -1), (1, 0), (0, 1), (-1, 0)]
    for i, (sx, sy) in enumerate(sides):
        count = (1 if n > i else 0) + (1 if n - 4 > i else 0)
        offs = [0] if count == 1 else [-PAIR, PAIR] if count == 2 else []
        for o in offs:
            x = (edge[(sx, sy)] if sx else cx) + (o if sy else 0)
            y = (edge[(sx, sy)] if sy else cy) + (o if sx else 0)
            s += dot(x, y, red=red_single and count == 1)
    return s


def lewis_free(cx, cy, sym, n, size=30):
    return lewis(cx, cy, sym, n, size, red_single=True)


def ion_circle(cx, cy, z, fill, r=17, size=20):
    return f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"/>\n' + symbol(cx, cy, z, TEXT, size)


def arrow(x1, y1, x2, y2, color=MUTED, dash=False, curve=None, width=2.5, marker="p"):
    m = f'marker-end="url(#{marker})"'
    d = ' stroke-dasharray="7 6"' if dash else ""
    if curve:
        return f'  <path d="M{x1:g} {y1:g} Q{curve[0]:g} {curve[1]:g} {x2:g} {y2:g}" fill="none" stroke="{color}" stroke-width="{width}"{d} {m}/>\n'
    return f'  <line x1="{x1:g}" y1="{y1:g}" x2="{x2:g}" y2="{y2:g}" stroke="{color}" stroke-width="{width}"{d} {m}/>\n'


def grid(x0, y0, cw, ch, fill, border=None):
    """Main group grid (8 columns, 6 periods; first period only H and He). fill(col, row) → fill colour."""
    s = ""
    for row in range(6):
        for col in range(8):
            if row == 0 and col not in (0, 7):
                continue
            stroke = f' stroke="{TEXT}" stroke-width="2.5"' if border and (col, row) in border else ""
            s += f'  <rect x="{x0 + col * (cw + 2):g}" y="{y0 + row * (ch + 2):g}" width="{cw}" height="{ch}" rx="3" fill="{fill(col, row)}"{stroke}/>\n'
    return s


# ---------- Basics ----------
def basics():
    # Octet rule: neon full and calm, chlorine with one gap wants to get there
    b = atom(105, 68, PURPLE, "Ne", [2, 8], rings=[30, 54])
    b += text(105, 150, w("full"), OK, 22, 700)
    b += atom(370, 68, GREEN, "Cl", [2, 8, 7], rings=[26, 40, 56], outer_seats=1)
    b += text(370, 150, w("missing-1"), NO, 22, 700)
    b += arrow(298, 40, 182, 40, curve=(240, 0), dash=True)
    svg("octet.svg", 480, 160, b)

    # Outer electrons: group = number of dots
    # four examples as on the card (Na, Mg, O, Cl), so it stays large enough on the phone too
    b = ""
    for i, (s_, r_, n) in enumerate([("Na", "I", 1), ("Mg", "II", 2), ("O", "VI", 6), ("Cl", "VII", 7)]):
        x = 50 + i * 100
        b += text(x, 30, r_, ORANGE_T, 26, 700)
        b += lewis(x, 92, s_, n, size=28, d=26, gap=6)
    svg("outer-electrons.svg", 400, 136, b)

    # Metal or nonmetal: grid with Na and Cl marked; why: metals give, nonmetals take
    metal = {(0, r) for r in range(1, 6)} | {(1, r) for r in range(1, 6)} | {(2, r) for r in range(2, 6)} | {(3, 4), (3, 5), (4, 5), (5, 5)}
    metalloid = {(2, 1), (3, 2), (3, 3), (4, 3), (4, 4), (5, 4), (6, 5)}
    b = grid(8, 8, 25, 21, lambda c, r: METAL if (c, r) in metal else METALLOID if (c, r) in metalloid else CYAN, border={(0, 2), (6, 2)})
    b += f'  <rect x="262" y="14" width="62" height="44" rx="6" fill="{METAL}"/>\n' + text(293, 44, "Na", TEXT, 24, 700)
    b += e(338, 36)
    b += arrow(352, 36, 392, 36)
    b += text(400, 44, w("gives"), METAL_T, 24, 700, "start")
    b += f'  <rect x="262" y="88" width="62" height="44" rx="6" fill="{CYAN}"/>\n' + text(293, 118, "Cl", TEXT, 24, 700)
    b += e(338, 110)
    b += arrow(392, 110, 352, 110)
    b += text(400, 118, w("takes"), CYAN_T, 24, 700, "start")
    svg("metal-nonmetal.svg", 545, 146, b)

    # Electronegativity: to the right more protons, upwards the core is closer → fluorine (top right) pulls hardest
    b = text(8, 24, w("closer"), ORANGE_T, 22, 700, "start")
    b += grid(30, 36, 26, 13, lambda c, r: BLUE if (c, r) == (6, 1) else EMPTY)
    b += text(30 + 6 * 28 + 13, 36 + 15 + 12, "F", "#fff", 12, 700)
    b += arrow(14, 122, 14, 40, color=ORANGE_T, width=3, marker="o")
    b += arrow(30, 132, 250, 132, color=ORANGE_T, width=3, marker="o")
    b += text(140, 155, w("protons"), ORANGE_T, 22, 700)
    b += atom(360, 70, BLUE, "F", [2, 7], rings=[26, 44], outer_seats=1)
    b += text(360, 150, w("pulls"), OK, 22, 700)
    svg("electronegativity.svg", 430, 164, b)


# ---------- Ionic bond ----------
def ionic():
    # Electrons move: Na gives its one outer electron to Cl, then both are full outside
    b = atom(95, 72, ROSE, "Na", [2, 8, 0], rings=[24, 38, 54])
    b += e(95 + 54, 72)
    b += atom(345, 72, GREEN, "Cl", [2, 8, 7], rings=[24, 38, 54], outer_seats=1, seat_angle=180)
    b += arrow(156, 62, 280, 64, curve=(218, 4), dash=True, color=ORANGE_T, marker="o")
    b += text(220, 154, w("both"), OK, 22, 700)
    svg("electrons-move.svg", 440, 164, b)

    # Cation and anion: count protons and electrons
    b = ""
    for x0, sym, p, el, charge, fill in ((20, "Na", 11, 10, "+", ROSE), (250, "Cl", 17, 18, "−", GREEN)):
        b += ion_circle(x0 + 26, 30, sym, fill, 22, 18)
        b += f'  <circle cx="{x0 + 18}" cy="84" r="13" fill="#fecaca" stroke="{NO}" stroke-width="1.5"/>\n' + text(x0 + 18, 92, "+", NO, 22, 700)
        b += text(x0 + 40, 92, str(p), TEXT, 24, 700, "start")
        b += f'  <circle cx="{x0 + 18}" cy="126" r="13" fill="{E_FILL}" stroke="{E_STROKE}" stroke-width="1.5"/>\n' + text(x0 + 18, 134, "−", TEXT, 22, 700)
        b += text(x0 + 40, 134, str(el), TEXT, 24, 700, "start")
        b += f'  <line x1="{x0 + 90}" y1="105" x2="{x0 + 120}" y2="105" stroke="{MUTED}" stroke-width="2.5" marker-end="url(#p)"/>\n'
        b += text(x0 + 165, 118, sym + ("⁺" if charge == "+" else "⁻"), NO if charge == "+" else CYAN_T, 34, 700)
    svg("cation-anion.svg", 470, 150, b)

    # Reading the charge: Mg gives 2 → Mg²⁺; O takes 2 → O²⁻
    b = lewis(60, 54, "Mg", 2, size=28, d=26)
    b += arrow(110, 54, 160, 54)
    b += text(220, 66, "Mg²⁺", NO, 34, 700)
    b += lewis(60, 128, "O", 6, size=28, d=26)
    b += arrow(110, 128, 160, 128)
    b += text(220, 140, "O²⁻", CYAN_T, 34, 700)
    b += text(300, 66, w("gives-2"), METAL_T, 22, 700, "start")
    b += text(300, 140, w("takes-2"), CYAN_T, 22, 700, "start")
    svg("charge.svg", 480, 160, b)

    # Empirical formula: Mg gives two electrons, each Cl takes only one → MgCl₂
    b = ion_circle(80, 80, "Mg", MG, 26, 20)
    b += ion_circle(260, 34, "Cl", GREEN, 22, 18) + ion_circle(260, 126, "Cl", GREEN, 22, 18)
    b += e(118, 62) + e(118, 98)
    b += arrow(130, 58, 228, 38, color=ORANGE_T, marker="o", dash=True)
    b += arrow(130, 102, 228, 122, color=ORANGE_T, marker="o", dash=True)
    b += text(400, 92, "MgCl₂", TEXT, 34, 700)
    svg("empirical-formula.svg", 480, 160, b)

    # Ionic lattice: solid, the ions sit fixed; molten, they move
    b = ""
    for r_ in range(3):
        for c in range(4):
            plus = (r_ + c) % 2 == 0
            b += ion_circle(30 + c * 40, 26 + r_ * 40, "+" if plus else "−", ROSE if plus else GREEN, 15, 20)
    b += text(90, 158, w("solid"), MUTED, 22, 700)
    loose = [(270, 40, True), (330, 30, False), (390, 52, True), (300, 96, False), (360, 104, True), (420, 92, False)]
    for x, y, plus in loose:
        b += ion_circle(x, y, "+" if plus else "−", ROSE if plus else GREEN, 15, 20)
        b += arrow(x + (-18 if plus else 18), y + 18, x + (-36 if plus else 36), y + 24, color=MUTED, width=2)
    b += text(345, 158, w("liquid"), OK, 22, 700)
    svg("ionic-lattice.svg", 470, 168, b)


# ---------- Covalent bond ----------
def covalent():
    # Shared pair: H–H, each shell holds both electrons → each H counts 2
    b = f'  <circle cx="120" cy="70" r="50" fill="#dbeafe" fill-opacity="0.5" stroke="{RING}" stroke-width="2"/>\n'
    b += f'  <circle cx="190" cy="70" r="50" fill="#dbeafe" fill-opacity="0.5" stroke="{RING}" stroke-width="2"/>\n'
    b += ion_circle(102, 70, "H", BLUE, 16, 18) + ion_circle(208, 70, "H", BLUE, 16, 18)
    b += e(155, 58) + e(155, 82)
    b += text(155, 152, w("each-2"), OK, 22, 700)
    b += arrow(262, 70, 302, 70)
    b += text(370, 82, "H–H", TEXT, 34, 700)
    svg("electron-pair.svg", 440, 162, b)

    # How many bonds: red dots = single electrons = bonds
    b = ""
    for i, (sym, n) in enumerate([("Cl", 7), ("O", 6), ("N", 5), ("C", 4)]):
        x = 55 + i * 110
        b += lewis_free(x, 62, sym, n)
        b += text(x, 140, str(8 - n), NO, 30, 700)
    svg("how-many-bonds.svg", 440, 152, b)

    # Multiple bond: shared pairs between the atoms
    b = ""
    for row, (sym, pairs, fill, label) in enumerate([("O", 2, CYAN, w("pairs-2")), ("N", 3, BLUE, w("pairs-3"))]):
        y = 42 + row * 78
        b += ion_circle(60, y, sym, fill, 22, 22) + ion_circle(190, y, sym, fill, 22, 22)
        b += f'  <ellipse cx="125" cy="{y}" rx="26" ry="{12 + pairs * 6}" fill="#fef3c7" stroke="{E_STROKE}" stroke-width="1.5" stroke-dasharray="4 3"/>\n'
        for k in range(pairs):
            yy = y + (k - (pairs - 1) / 2) * 13
            b += dot(117, yy, r=4.5) + dot(133, yy, r=4.5)
        b += text(300, y + 10, sym + ("=" if pairs == 2 else "≡") + sym, TEXT, 30, 700)
        b += text(370, y + 8, label, ORANGE_T, 22, 700, "start")
    svg("multiple-bond.svg", 490, 160, b)

    # Polar or nonpolar: the pair sits in the middle or slides to the stronger atom
    b = ""
    for row, (l, r_, fl, fr, px, label, fill) in enumerate([("Cl", "Cl", GREEN, GREEN, 150, w("nonpolar"), MUTED),
                                                          ("H", "Cl", BLUE, GREEN, 186, w("polar"), NO)]):
        y = 32 + row * 76
        b += f'  <line x1="70" y1="{y}" x2="230" y2="{y}" stroke="{RING}" stroke-width="2" opacity="0.4"/>\n'
        b += ion_circle(70, y, l, fl, 24, 20) + ion_circle(230, y, r_, fr, 24, 20)
        b += e(px - 7, y) + e(px + 7, y)
        if row == 1:
            b += text(70, y + 50, "δ+", NO, 22, 700) + text(230, y + 50, "δ−", CYAN_T, 22, 700)
        b += text(300, y + 8, label, fill, 24, 700, "start")
    svg("polar.svg", 440, 166, b)

    # Molecules: strong bond inside, only weak forces between the molecules
    b = ""
    mol = [(70, 50), (190, 100), (300, 46)]
    for x, y in mol:
        b += f'  <line x1="{x - 22}" y1="{y}" x2="{x + 22}" y2="{y}" stroke="{TEXT}" stroke-width="6"/>\n'
        b += ion_circle(x - 24, y, "", CYAN, 16) + ion_circle(x + 24, y, "", CYAN, 16)
    for (x1, y1), (x2, y2) in [(mol[0], mol[1]), (mol[1], mol[2])]:
        ax, ay, bx, by = x1 + 24, y1, x2 - 24, y2
        dist = math.hypot(bx - ax, by - ay)
        ux, uy = (bx - ax) / dist, (by - ay) / dist
        b += (f'  <line x1="{ax + ux * 20:.1f}" y1="{ay + uy * 20:.1f}" x2="{bx - ux * 20:.1f}" y2="{by - uy * 20:.1f}" '
              f'stroke="{MUTED}" stroke-width="2.5" stroke-dasharray="3 5"/>\n')
    b += text(70, 98, w("strong"), TEXT, 22, 700)
    b += text(255, 146, w("weak"), MUTED, 22, 700)
    svg("molecules.svg", 360, 156, b)


# ---------- Metallic bond ----------
GAS = [(-0.5, -0.45), (0.45, -0.5), (-0.4, 0.5), (0.5, 0.4), (0.05, -0.05)]


def metal_lattice(x0, y0, cols, rows, d=40, shift=None, arrows=False):
    """Atom cores (+) in a grid, electrons spread freely between them. shift: {row: dx} moves rows."""
    shift = shift or {}
    s = ""
    for r_ in range(rows):
        for c in range(cols):
            x, y = x0 + c * d + shift.get(r_, 0), y0 + r_ * d
            s += ion_circle(x, y, "+", METAL, 13, 18)
    k = 0
    for r_ in range(rows - 1):
        for c in range(cols - 1):
            gx = x0 + (c + 0.5) * d + (shift.get(r_, 0) + shift.get(r_ + 1, 0)) / 2
            gy = y0 + (r_ + 0.5) * d
            ox, oy = GAS[k % len(GAS)]
            k += 1
            s += e(gx + ox * 10, gy + oy * 10, 4.5)
            if arrows:
                s += arrow(gx + ox * 10 + 7, gy + oy * 10, gx + ox * 10 + 20, gy + oy * 10, color=ORANGE_T, width=2, marker="o")
    return s


def metallic():
    b = metal_lattice(80, 22, 6, 3, d=44)
    b += text(190, 152, w("gas"), METAL_T, 22, 700)
    svg("electron-gas.svg", 380, 162, b)

    # Properties: electrons flow (conducts); layers slide, the gas holds them (malleable)
    b = metal_lattice(26, 26, 4, 3, d=40, arrows=True)
    b += text(86, 150, w("conducts"), ORANGE_T, 24, 700)
    b += metal_lattice(236, 26, 4, 3, d=40, shift={0: 20})
    b += arrow(250, 4, 290, 4, color=MUTED, width=2.5)
    b += text(296, 150, w("malleable"), METAL_T, 24, 700)
    svg("metal-properties.svg", 400, 160, b)


# ---------- Which bond? ----------
def which_bond():
    # By the elements: metal + nonmetal give/take, nonmetals share, metals put into one pot
    b = ""
    rows = [((METAL, "M"), (CYAN, "N"), "give-take"), ((CYAN, "N"), (CYAN, "N"), "divide"), ((METAL, "M"), (METAL, "M"), "pot")]
    for i, ((f1, s1), (f2, s2), key) in enumerate(rows):
        y = 26 + i * 50
        b += ion_circle(40, y, s1, f1, 20, 20) + ion_circle(140, y, s2, f2, 20, 20)
        if key == "give-take":
            b += e(70, y) + arrow(80, y, 108, y, color=ORANGE_T, marker="o", width=2)
        elif key == "divide":
            b += e(84, y) + e(96, y)
        else:
            b += e(72, y - 8, 4.5) + e(90, y + 6, 4.5) + e(108, y - 6, 4.5)
        b += text(190, y + 8, w(key), TEXT, 22, 700, "start")
    svg("by-elements.svg", 420, 152, b)

    # By the ΔEN: the pair slides further and further until it moves across completely
    b = ""
    # three sections of equal width (not to scale), above each an example: the pair moves to the right
    parts = [(METALLOID, w("nonpolar"), "Cl", "Cl", 0, GREEN), (E_FILL, w("polar"), "H", "Cl", 10, BLUE), (ROSE, w("ions"), "Na⁺", "Cl⁻", 22, ROSE)]
    for i, (fill, label, l, r_, push, fl) in enumerate(parts):
        x = 20 + i * 150
        cx = x + 75
        b += f'  <rect x="{x}" y="92" width="150" height="16" fill="{fill}"/>\n'
        if i < 2:
            b += f'  <line x1="{cx - 40}" y1="46" x2="{cx + 40}" y2="46" stroke="{RING}" stroke-width="2" opacity="0.45"/>\n'
        b += text(cx, 138, label, TEXT, 22, 700)
        b += ion_circle(cx - 42, 46, l, fl, 18, 14 if len(l) > 1 else 16)
        b += ion_circle(cx + 42, 46, r_, GREEN, 18, 14)
        b += e(cx - 5 + push, 46, 4.5) + e(cx + 5 + push, 46, 4.5)
    for i, v in enumerate(("number-0-4", "number-1-7")):
        b += text(170 + i * 150, 86, w(v), MUTED, 18)
    svg("en-difference.svg", 490, 150, b)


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


if __name__ == "__main__":
    D.run("chemistry", (basics, ionic, covalent, metallic, which_bond, flashcards))
