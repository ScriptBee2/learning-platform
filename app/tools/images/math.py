# Draws the images of the math punch cards (short back: image → key fact → example):
# assets/images/math/*.svg, texts math.image.<image>.<n> in i18n/<language>.json.
# Call: python3 tools/images/math.py   (rules and tools: tools/images/draw.py)
#
# Picture language of the order of operations: building bricks. The calculation stands as a picture in one row
# (number, operator, bricks), right of the = the result as a stack. Numbers, operators and brackets are normal
# characters in one size (SIZE), not drawn and not enlarged. Only bricks, fraction bars and arrows are drawn.
import draw as D
from draw import text, TEXT, MUTED, OK, ORANGE_T

# Colours from the page palette (css/theme.css): brick = palette colour lightened, frame = dark step (--…-text)
BRICKS = {"red": ("#fcbcbc", "#f87171", "#991b1b"),           # (face, studs, frame): --red, --red-text
          "yellow": ("#fde2a0", "#fbbf24", "#854d0e"),        # --yellow, --yellow-text
          "blue": ("#bfdbfe", "#60a5fa", "#1d4ed8"),          # --blue, --blue-text
          "purple": ("#e9d5ff", "#c084fc", "#7e22ce"),        # --purple, --purple-text (fourth colour for fractions)
          "orange": ("#fed7aa", "#fb923c", "#9a3412")}        # --orange, --orange-text (second base b, same exponent)
GREY = "#94a3b8"                                              # empty place
FORBIDDEN = "#b91c1c"                                         # „not possible“ (image palette: NO)
# Sign bricks: minus red, plus blue (not green: in the images green means „right“)
FRAME = 2.5
MID = 75                                                      # middle of the calculation row
GAP = 16                                                      # same gap between all parts (ink to ink)
SIZE, WEIGHT = 42, 800                                        # font for numbers and operators


def brick(x, colour, sign=None):
    """Building brick, 64 wide, body 34 high, centred on MID; left at x. sign: "+" or "-" on the brick."""
    face, stud, frame = BRICKS[colour]
    y = MID - 17
    on = ""
    if sign:
        cx, cy = x + 32, MID + 1
        on = f'  <g stroke="{frame}" stroke-width="5" stroke-linecap="round"><line x1="{cx - 11}" y1="{cy}" x2="{cx + 11}" y2="{cy}"/>'
        on += (f'<line x1="{cx}" y1="{cy - 11}" x2="{cx}" y2="{cy + 11}"/>' if sign == "+" else "") + "</g>\n"
    return (f'  <rect x="{x + 11}" y="{y - 8}" width="14" height="10" rx="2" fill="{stud}" stroke="{frame}" stroke-width="{FRAME}"/>\n'
            f'  <rect x="{x + 39}" y="{y - 8}" width="14" height="10" rx="2" fill="{stud}" stroke="{frame}" stroke-width="{FRAME}"/>\n'
            f'  <rect x="{x}" y="{y}" width="64" height="34" rx="5" fill="{face}" stroke="{frame}" stroke-width="{FRAME}"/>\n' + on)


def stack(x, colours):
    """Tower of bricks (colours from top to bottom), each 28 high, centred on MID."""
    h = 28
    y = MID - len(colours) * h / 2
    s = ""
    top_stud, top_frame = BRICKS[colours[0]][1], BRICKS[colours[0]][2]
    for nx in (x + 11, x + 39):
        s += f'  <rect x="{nx}" y="{y - 8}" width="14" height="10" rx="2" fill="{top_stud}" stroke="{top_frame}" stroke-width="{FRAME}"/>\n'
    for i, colour in enumerate(colours):
        face, _, frame = BRICKS[colour]
        s += f'  <rect x="{x}" y="{y + i * h}" width="64" height="{h}" rx="4" fill="{face}" stroke="{frame}" stroke-width="{FRAME}"/>\n'
    return s


# Parts of the calculation row: (width, draw(x_left)). Width = ink, so the gap GAP is the same everywhere.
def p_char(t, size=SIZE):
    """Number, operator or bracket as a character, centred on MID (numbers by the height of capitals,
    signs by their ink, see D.baseline)."""
    l, r, _, _ = D.ink(t, size, WEIGHT)
    return (l + r, lambda x: text(x + l, D.baseline(MID, t, size, WEIGHT), t, TEXT, size, WEIGHT))


p_number = p_char
P_TIMES, P_PLUS, P_EQUALS = p_char("·"), p_char("+"), p_char("=")
P_OPEN, P_CLOSE = p_char("("), p_char(")")


def p_brick(colour, sign=None):
    return (64, lambda x: brick(x, colour, sign))


MINUS, PLUS = p_brick("red", "-"), p_brick("blue", "+")


def p_divided():
    """Division sign per language (German „:“, English „÷“) from i18n/ (math.image.word.divided). Width and
    baseline by the wider ÷, so the layout does not depend on the language; both sit on the calculation axis."""
    l, r, _, _ = D.ink("÷", SIZE, WEIGHT)
    return (l + r, lambda x: text(x + (l + r) / 2, D.baseline(MID, "÷", SIZE, WEIGHT),   # MID only when drawing
                                  D.word("math.image.word.divided"), TEXT, SIZE, WEIGHT))


def p_impossible():
    """Empty place (small dashed brick) in a no-entry sign: no result. 78 wide."""
    def draw(x):
        cx = x + 39
        s = f'  <g fill="none" stroke="{GREY}" stroke-width="2.5">'
        s += f'<rect x="{cx - 14}" y="{MID - 18}" width="10" height="8" rx="2" stroke-dasharray="3 3"/><rect x="{cx + 4}" y="{MID - 18}" width="10" height="8" rx="2" stroke-dasharray="3 3"/>'
        s += f'<rect x="{cx - 22}" y="{MID - 11}" width="44" height="24" rx="4" stroke-dasharray="4 4"/></g>\n'
        s += f'  <circle cx="{cx}" cy="{MID}" r="36" fill="none" stroke="{FORBIDDEN}" stroke-width="6"/>\n'
        s += f'  <line x1="{cx - 25}" y1="{MID + 25}" x2="{cx + 25}" y2="{MID - 25}" stroke="{FORBIDDEN}" stroke-width="6" stroke-linecap="round"/>\n'
        return s
    return (78, draw)


def p_stack(colours):
    return (64, lambda x: stack(x, colours))


def _place(parts, width):
    total = sum(w for w, _ in parts) + GAP * (len(parts) - 1)
    x = (width - total) / 2
    b = ""
    for w, draw in parts:
        b += draw(x)
        x += w + GAP
    return b


def row(name, parts, width=600, height=150, attr=""):
    """Places the parts side by side with the same gap GAP, the whole row centred in the image."""
    global MID
    MID = height // 2
    total = sum(w for w, _ in parts) + GAP * (len(parts) - 1)
    width = max(width, round(total) + 2 * 24)                # long rows: a wider image instead of cut off
    D.svg(name, width, height, _place(parts, width), attr=attr)


def rows(name, lines, width=600, spacing=80, top=48):
    """Several calculation rows one below the other (built alike, so they line up exactly), a thin line
    between them."""
    global MID
    b = ""
    for i, parts in enumerate(lines):
        MID = top + i * spacing
        if i:
            y = MID - spacing / 2
            b += f'  <line x1="60" y1="{y}" x2="{width - 60}" y2="{y}" stroke="#e2ddd2" stroke-width="2"/>\n'
        b += _place(parts, width)
    D.svg(name, width, top * 2 + spacing * (len(lines) - 1), b)


def multiply_before_add():
    # 2 · red + yellow: the times belongs only to the red brick, so two red and one yellow.
    row("multiply-before-add.svg", [p_number("2"), P_TIMES, p_brick("red"), P_PLUS, p_brick("yellow"), P_EQUALS,
                                    p_stack(["red", "red", "yellow"])])


def brackets_first():
    # 2 · (red + yellow): the bracket holds red and yellow together, so the pair comes twice.
    row("brackets-first.svg", [p_number("2"), P_TIMES, P_OPEN, p_brick("red"), P_PLUS, p_brick("yellow"), P_CLOSE, P_EQUALS,
                               p_stack(["red", "yellow", "red", "yellow"])])


def signs():
    # Minus times minus gives plus, minus times plus gives minus: same signs → plus, different → minus.
    rows("signs.svg", [[MINUS, P_TIMES, MINUS, P_EQUALS, PLUS],
                       [MINUS, P_TIMES, PLUS, P_EQUALS, MINUS]])


def division_by_zero():
    # Tower divided by 0 = nothing: there is no result.
    row("division-by-zero.svg", [p_stack(["red", "yellow", "red"]), p_divided(), p_number("0"), P_EQUALS, p_impossible()])


def tower_up(x, bottom, colour, n=1):
    """Bricks one above the other, lower edge at bottom (for numerator and denominator of a fraction). colour: one
    colour (n bricks) or a list of colours (from top to bottom)."""
    global MID
    colours = colour if isinstance(colour, list) else [colour] * n
    old, MID = MID, bottom - len(colours) * 14               # stack() puts the tower centred on MID
    s = stack(x, colours)
    MID = old
    return s


def p_fraction(numerator, denominator):
    """Fraction of bricks as part of a calculation row, fraction bar on MID; numerator/denominator: lists of colours."""
    def draw(x):
        s = f'  <line x1="{x}" y1="{MID}" x2="{x + 84}" y2="{MID}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
        return s + tower_up(x + 10, MID - 12, numerator) + tower_up(x + 10, MID + 22 + len(denominator) * 28, denominator)
    return (84, draw)


def fraction(cx, bar, numerator, denominator):
    """Fraction of bricks: numerator as a tower above the bar, denominator below. numerator/denominator = (colour, count)."""
    s = f'  <line x1="{cx - 42}" y1="{bar}" x2="{cx + 42}" y2="{bar}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
    s += tower_up(cx - 32, bar - 12, *numerator)
    s += tower_up(cx - 32, bar + 22 + denominator[1] * 28, *denominator)
    return s


def arc_arrow(x1, x2, y, height):
    """Arc from x1 to x2 (height > 0: bulging upwards), arrowhead at x2."""
    v = 1 if height > 0 else -1
    return (f'  <path d="M{x1} {y} Q{(x1 + x2) / 2} {y - 2 * height} {x2} {y}" fill="none" stroke="{TEXT}" stroke-width="3.5" stroke-linecap="round"/>\n'
            f'  <path d="M{x2 - 14} {y - v * 4} L{x2} {y} L{x2 - 4} {y - v * 14}" fill="none" stroke="{TEXT}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>\n')


def times_number(cx, mid, t, size=30):
    """„· 2“ as the label of an arrow (characters), centred on (cx, mid)."""
    pl, pr, _, _ = D.ink("·", size, WEIGHT)
    l, r, _, _ = D.ink(t, size, WEIGHT)
    gap = 6
    x = cx - (pl + pr + gap + l + r) / 2
    return (text(x + pl, D.baseline(mid, "·", size, WEIGHT), "·", TEXT, size, WEIGHT)
            + text(x + pl + pr + gap + l, D.baseline(mid, t, size, WEIGHT), t, TEXT, size, WEIGHT))


def scale_up():
    # Fraction of bricks: red (numerator) over yellow (denominator). Scaling up by 2 as in the school book: arc arrow
    # above at the numerator, below at the denominator, both · 2. On the right twice as many bricks, but the same
    # ratio of red to yellow.
    bar, gap = 135, 56
    left = 300 - (84 + gap + 32 + gap + 84) / 2 + 42
    right = left + 84 + 2 * gap + 32
    b = fraction(left, bar, ("red", 1), ("yellow", 1)) + fraction(right, bar, ("red", 2), ("yellow", 2))
    b += D.symbol(300, bar, "=", TEXT, SIZE, WEIGHT)
    b += arc_arrow(left + 42, right - 42, bar - 62, 32) + times_number(300, bar - 116, "2")
    b += arc_arrow(left + 42, right - 42, bar + 72, -32) + times_number(300, bar + 126, "2")
    # Higher than the other images (arrows above and below): full width instead of a fixed height, otherwise
    # bricks and font would be much smaller than on the other cards
    D.svg("scale-up.svg", 600, 280, b, attr='data-width="full"')


def p_product(numerator, denominator):
    """One fraction, above and below a product of two bricks each (brick · brick), one continuous fraction bar."""
    pl, pr, _, _ = D.ink("·", SIZE, WEIGHT)
    inner = 64 + GAP + pl + pr + GAP                         # brick, gap, dot, gap
    width = 10 + inner + 64 + 10
    def draw(x):
        s = f'  <line x1="{x}" y1="{MID}" x2="{x + width}" y2="{MID}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
        for colours, bottom, mid in ((numerator, MID - 12, MID - 26), (denominator, MID + 50, MID + 36)):
            for i, colour in enumerate(colours):
                s += tower_up(x + 10 + i * inner, bottom, [colour])
            s += text(x + 10 + 64 + GAP + pl, D.baseline(mid, "·", SIZE, WEIGHT), "·", TEXT, SIZE, WEIGHT)
        return s
    return (width, draw)


def multiply():
    # Four colours, so nothing looks like a common denominator: numerator times numerator (red · blue), denominator
    # times denominator (yellow · purple).
    row("multiply.svg", [p_fraction(["red"], ["yellow"]), P_TIMES, p_fraction(["blue"], ["purple"]), P_EQUALS,
                         p_product(["red", "blue"], ["yellow", "purple"])], height=136)


def divide():
    # Divided by blue/purple means times purple/blue: the second fraction stands upside down (reciprocal).
    row("divide.svg", [p_fraction(["red"], ["yellow"]), p_divided(), p_fraction(["blue"], ["purple"]), P_EQUALS,
                       p_product(["red", "purple"], ["yellow", "blue"])], height=136)


def add():
    # a/c + b/c = (a + b)/c: red and blue are the numerators, yellow the common denominator. Above red and blue come
    # together, below the yellow brick stays.
    row("add.svg", [p_fraction(["red"], ["yellow"]), P_PLUS, p_fraction(["blue"], ["yellow"]), P_EQUALS,
                    p_fraction(["red", "blue"], ["yellow"])], height=164)   # 164: room for the studs of the tower of two


# Powers: bricks side by side with · means multiplying (one above the other would mean adding). Calculations with
# many factors need smaller bricks (SMALL) so the row fits. Crossed out (faint, red line) means cancelled.
SMALL = (48, 26)
EXP = 28                                                      # font size of the exponent


def block_brick(x, colour, w, h, gone=False):
    """Brick of any size, centred on MID. gone: cancelled (faint and crossed out)."""
    face, stud, frame = BRICKS[colour]
    y, nw = MID - h / 2, round(w * 0.22)
    s = "".join(f'  <rect x="{x + w * (2 * k + 1) / 4 - nw / 2}" y="{y - 7}" width="{nw}" height="9" rx="2" fill="{stud}" stroke="{frame}" stroke-width="{FRAME}"/>\n' for k in range(2))
    s += f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{face}" stroke="{frame}" stroke-width="{FRAME}"/>\n'
    if gone:
        s = (f'  <g opacity="0.45">\n{s}  </g>\n'
             f'  <line x1="{x - 4}" y1="{MID + h / 2 + 6}" x2="{x + w + 4}" y2="{MID - h / 2 - 10}" stroke="{FORBIDDEN}" stroke-width="4" stroke-linecap="round"/>\n')
    return s


def p_small(colour, gone=False):
    return (SMALL[0], lambda x: block_brick(x, colour, *SMALL, gone))


def p_power(colour, n, n_colour=TEXT):
    """Small brick with an exponent at the top right (ink of the number starts 3 after the brick, top above it)."""
    l, r, a, _ = D.ink(n, EXP, WEIGHT)
    w, h = SMALL
    def draw(x):
        return block_brick(x, colour, w, h) + text(x + w + 3 + l, MID - h / 2 - 10 + a, n, n_colour, EXP, WEIGHT)
    return (w + 3 + l + r, draw)


def factors(colours, gone=0):
    """Brick · brick · …; the first gone bricks are cancelled."""
    parts = []
    for i, colour in enumerate(colours):
        parts += ([P_TIMES] if i else []) + [p_small(colour, i < gone)]
    return parts


def p_factor_fraction(top, bottom, depth=34):
    """Fraction with rows of factors above and below (parts as in a row), fraction bar on MID. depth: middle of the
    lower row below the bar (more when an exponent stands below)."""
    width_top = sum(w for w, _ in top) + GAP * (len(top) - 1)
    width_bottom = sum(w for w, _ in bottom) + GAP * (len(bottom) - 1)
    width = max(width_top, width_bottom) + 20
    def line(parts, x, mid):
        global MID
        old, MID = MID, mid
        s = ""
        for w, draw in parts:
            s += draw(x)
            x += w + GAP
        MID = old
        return s
    def draw(x):
        s = f'  <line x1="{x}" y1="{MID}" x2="{x + width}" y2="{MID}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
        return (s + line(top, x + (width - width_top) / 2, MID - 30)
                + line(bottom, x + (width - width_bottom) / 2, MID + depth))
    return (width, draw)


def power():
    # red to the 3 = red · red · red: the exponent says how many bricks are multiplied.
    row("power.svg", [p_power("red", "3"), P_EQUALS] + factors(["red"] * 3), height=110)


def power_product():
    # red² · red³ = (red · red) · (red · red · red): 2 bricks and 3 bricks are 5 bricks (without „= red⁵“, too small).
    row("power-product.svg", [p_power("red", "2"), P_TIMES, p_power("red", "3"), P_EQUALS, P_OPEN] + factors(["red"] * 2)
        + [P_CLOSE, P_TIMES, P_OPEN] + factors(["red"] * 3) + [P_CLOSE], height=110)


def power_quotient():
    # 5 bricks over 2 bricks: two pairs cancel, 3 bricks are left.
    row("power-quotient.svg", [p_factor_fraction(factors(["red"] * 5, gone=2), factors(["red"] * 2, gone=2)), P_EQUALS]
        + factors(["red"] * 3), height=150)


def exponent_zero():
    # 3 bricks over 3 bricks: everything cancels, 1 is left.
    row("exponent-zero.svg", [p_factor_fraction(factors(["red"] * 3, gone=3), factors(["red"] * 3, gone=3)), P_EQUALS,
                              p_number("1")], height=150)


def p_exponent(n):
    """Exponent alone (e.g. after a bracket), at the same height as with p_power."""
    l, r, a, _ = D.ink(n, EXP, WEIGHT)
    return (l + r, lambda x: text(x + l, MID - SMALL[1] / 2 - 10 + a, n, TEXT, EXP, WEIGHT))


def power_power():
    # (red²)³ = (red · red) · (red · red) · (red · red): three times 2 bricks, so 6 bricks.
    right = []
    for i in range(3):
        right += ([P_TIMES] if i else []) + [P_OPEN] + factors(["red"] * 2) + [P_CLOSE]
    row("power-power.svg", [P_OPEN, p_power("red", "2"), P_CLOSE, p_exponent("3"), P_EQUALS] + right, height=110)


def same_exponent():
    # red³ · orange³ = (red · orange) · (red · orange) · (red · orange): one red and one orange brick make a pair
    # (base a red, base b orange, as in the explanation power-same-exponent).
    right = []
    for i in range(3):
        right += ([P_TIMES] if i else []) + [P_OPEN] + factors(["red", "orange"]) + [P_CLOSE]
    row("same-exponent.svg", [p_power("red", "3"), P_TIMES, p_power("orange", "3"), P_EQUALS] + right, height=110)


def negative_exponent():
    # red to the −2 = 1 / red² = 1 / (red · red): the minus sends the bricks into the denominator.
    row("negative-exponent.svg", [p_power("red", "−2"), P_EQUALS, p_factor_fraction([p_number("1")], [p_power("red", "2")], depth=44),
                                  P_EQUALS, p_factor_fraction([p_number("1")], factors(["red"] * 2), depth=44)], height=160)


# Roots: square bricks (SQUARE), joined into blocks without gaps. Here bricks are counts: 2 × 2 block = 4
# (a square), 2 bricks in a row = 2 (its side). The root looks for the side of the square.
SQUARE = 40


def square_block(x, cols, lines, colour="red", q=None, gone=None):
    """Block of square bricks, centred on MID; studs only on the top line. q: edge length.
    colour: name or function (line, col) -> name, for colourful blocks (binomial formulas).
    gone: function (line, col) -> True = taken away (faint, line in the frame colour of the brick)."""
    gone = gone or (lambda r, c: False)
    faint = lambda r, c: ' opacity="0.4"' if gone(r, c) else ""
    edge = q or SQUARE
    f = colour if callable(colour) else (lambda r, c: colour)
    y0 = MID - lines * edge / 2
    s = ""
    for c in range(cols):
        _, stud, frame = BRICKS[f(0, c)]
        for k in (0.27, 0.73):                                # studs grow with the edge length (at 40: 12 × 9)
            nw, nh = (round(v) if abs(v - round(v)) < 1e-9 else round(v, 1) for v in (0.3 * edge, 0.225 * edge))
            s += f'  <rect x="{x + c * edge + edge * k - nw / 2}" y="{y0 - 7 * edge / 40}" width="{nw}" height="{nh}" rx="2" fill="{stud}" stroke="{frame}" stroke-width="{FRAME}"{faint(0, c)}/>\n'
    for r in range(lines):
        for c in range(cols):
            face, _, frame = BRICKS[f(r, c)]
            s += f'  <rect x="{x + c * edge}" y="{y0 + r * edge}" width="{edge}" height="{edge}" rx="4" fill="{face}" stroke="{frame}" stroke-width="{FRAME}"{faint(r, c)}/>\n'
            if gone(r, c):
                x1, y1 = x + c * edge, y0 + r * edge
                s += f'  <line x1="{x1 + 6}" y1="{y1 + edge - 6}" x2="{x1 + edge - 6}" y2="{y1 + 6}" stroke="{frame}" stroke-width="4" stroke-linecap="round"/>\n'
    return s


def p_block(cols, lines, colour="red", q=None, gone=None):
    return (cols * (q or SQUARE), lambda x: square_block(x, cols, lines, colour, q, gone))


def p_block_power(cols, lines, n):
    """Block with an exponent at the top right (like p_power)."""
    l, r, a, _ = D.ink(n, EXP, WEIGHT)
    w = cols * SQUARE
    return (w + 3 + l + r, lambda x: square_block(x, cols, lines)
            + text(x + w + 3 + l, MID - lines * SQUARE / 2 - 10 + a, n, TEXT, EXP, WEIGHT))


def p_root(cols, lines, colour="red"):
    """Root sign around a block."""
    return p_root_over([p_block(cols, lines, colour)], lines * SQUARE)


def p_root_over(parts, h, up=None, down=None, index=None, index_colour=TEXT):
    """Root sign (drawn, because it has to stretch over its content; line as thin as the font) over parts of a
    row (gap GAP); h: height of the content (centred on MID). If the content is not centred: up/down = how far it
    reaches above/below MID. index: root exponent (small, left above the hook)."""
    inner = sum(w for w, _ in parts) + GAP * (len(parts) - 1)
    hook = 34
    up = h / 2 if up is None else up
    down = h / 2 if down is None else down
    def draw(x):
        top, bottom = MID - up - 18, MID + down + 4
        s = ""
        if index:
            l, r, a, _ = D.ink(index, EXP, WEIGHT)
            s += text(x + 14 - (l + r) / 2 + l, MID - 10, index, index_colour, EXP, WEIGHT)
        s += (f'  <path d="M {x} {MID + 4} L {x + 10} {MID - 2} L {x + 22} {bottom} L {x + hook} {top} '
              f'L {x + hook + 8 + inner + 8} {top}" fill="none" stroke="{TEXT}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>\n')
        xx = x + hook + 8
        for w, z in parts:
            s += z(xx)
            xx += w + GAP
        return s
    return (hook + 8 + inner + 8, draw)


def root():
    # √(2 × 2 block) = 2 bricks ⇔ (2 bricks)² = 2 × 2 block: the root is the side of the square.
    row("root.svg", [p_root(2, 2), P_EQUALS, p_block(2, 1), p_char("⇔"), p_block_power(2, 1, "2"), P_EQUALS,
                     p_block(2, 2)], height=130)


def root_times():
    # √(red 2×2) · √(yellow 2×2) = √(red 2×2 · yellow 2×2): multiplying two roots means one root of the product.
    row("root-times.svg", [p_root(2, 2), P_TIMES, p_root(2, 2, "yellow"), P_EQUALS,
                           p_root_over([p_block(2, 2), P_TIMES, p_block(2, 2, "yellow")], 2 * SQUARE)], height=130)


def p_shifted(part, dy):
    """Draw a part dy below MID (dy < 0: above)."""
    w, z = part
    def draw(x):
        global MID
        old, MID = MID, MID + dy
        s = z(x)
        MID = old
        return s
    return (w, draw)


def p_stack_fraction(top, bottom, up, down):
    """Fraction of two parts: top with its middle at MID - up, bottom at MID + down, fraction bar on MID."""
    width = max(top[0], bottom[0]) + 20
    def draw(x):
        return (f'  <line x1="{x}" y1="{MID}" x2="{x + width}" y2="{MID}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
                + p_shifted(top, -up)[1](x + (width - top[0]) / 2) + p_shifted(bottom, down)[1](x + (width - bottom[0]) / 2))
    return (width, draw)


def root_divided():
    # √red / √yellow = √(red / yellow): like „multiply“, only as a fraction. More room below the bar, because the
    # root line of the lower root lies above the block.
    q = SQUARE
    left = p_stack_fraction(p_root(2, 2), p_root(2, 2, "yellow"), q + 14, q + 18 + 22)
    right = p_root_over([p_stack_fraction(p_block(2, 2), p_block(2, 2, "yellow"), q + 12, q + 20)], 0,
                        up=2 * q + 12, down=2 * q + 20)
    # High like „scale up“: full card width, otherwise bricks and font would be much smaller than on the other cards
    row("root-divided.svg", [left, P_EQUALS, right], width=520, height=300, attr='data-width="full"')


def p_exponent_at(n, top):
    """Exponent, top of the ink top above MID."""
    l, r, a, _ = D.ink(n, EXP, WEIGHT)
    return (l + r, lambda x: text(x + l, MID - top + a, n, TEXT, EXP, WEIGHT))


def root_power():
    # (√▦)² = √▦ · √▦ = √(▦ · ▦): to the 2 means times itself, then the rule of multiplying.
    row("root-power.svg", [P_OPEN, p_root(2, 2), P_CLOSE, p_exponent_at("2", 34), P_EQUALS,
                           p_root(2, 2), P_TIMES, p_root(2, 2), P_EQUALS,
                           p_root_over([p_block(2, 2), P_TIMES, p_block(2, 2)], 2 * SQUARE)], height=130)


def root_root():
    # √(√16) = ⁴√16: twice the square root is the 4th root. 16 bricks as a 4 × 4 block (smaller bricks).
    q = 26
    inner = p_root_over([p_block(4, 4, q=q)], 4 * q)
    row("root-root.svg", [p_root_over([inner], 0, up=2 * q + 18, down=2 * q + 4), P_EQUALS,
                          p_root_over([p_block(4, 4, q=q)], 4 * q, index="4")], height=200)


def p_fraction_exponent(z, n, z_colour=TEXT, n_colour=TEXT, size=24):
    """Small fraction as an exponent, bar at the height of the brick's top edge (SMALL)."""
    lz, rz, az, _ = D.ink(z, size, WEIGHT)
    ln, rn, an, _ = D.ink(n, size, WEIGHT)
    b = max(lz + rz, ln + rn) + 6
    def draw(x):
        y = MID - SMALL[1] / 2 - 6
        return (text(x + (b - lz - rz) / 2 + lz, y - 5, z, z_colour, size, WEIGHT)
                + f'  <line x1="{x}" y1="{y}" x2="{x + b}" y2="{y}" stroke="{TEXT}" stroke-width="2.5" stroke-linecap="round"/>\n'
                + text(x + (b - ln - rn) / 2 + ln, y + 5 + an, n, n_colour, size, WEIGHT))
    return (b, draw)


def p_brick_fraction_exponent(colour, z, n, z_colour=TEXT, n_colour=TEXT):
    w, zb = p_fraction_exponent(z, n, z_colour, n_colour)
    return (SMALL[0] + 5 + w, lambda x: block_brick(x, colour, *SMALL) + zb(x + SMALL[0] + 5))


def root_as_power():
    # Left √▬ = ▬^½, right ³√(▬²) = ▬^(2/3): the exponent (red) goes into the numerator, the root exponent (blue)
    # into the denominator. Here the brick is the base (flat, as with powers), not a count.
    red, blue = BRICKS["red"][2], BRICKS["blue"][2]
    divider = (2, lambda x: f'  <line x1="{x + 1}" y1="{MID - 50}" x2="{x + 1}" y2="{MID + 50}" stroke="#e2ddd2" stroke-width="2"/>\n')
    row("root-as-power.svg", [p_root_over([p_small("red")], SMALL[1]), P_EQUALS, p_brick_fraction_exponent("red", "1", "2"),
                              (8, lambda x: ""), divider, (8, lambda x: ""),
                              p_root_over([p_power("red", "2", red)], SMALL[1], index="3", index_colour=blue), P_EQUALS,
                              p_brick_fraction_exponent("red", "2", "3", red, blue)], height=120)


# Binomial formulas: the same square bricks as an area. a = red row, b = yellow brick; in the square
# a² = red square, ab = blue strips, b² = yellow corner.
def binomial_colours(n):
    return lambda r, c: "red" if r < n and c < n else ("yellow" if r >= n and c >= n else "blue")


def binomial_1():
    # (▬▬ + ▪)² = 3 × 3 block: red square a², two blue strips ab, yellow corner b².
    row("binomial-1.svg", [P_OPEN, p_block(2, 1), P_PLUS, p_block(1, 1, "yellow"), P_CLOSE, p_exponent_at("2", 34), P_EQUALS,
                           p_block(3, 3, binomial_colours(2))], height=150)


def binomial_2():
    # (▬▬▬ − ▪)² = 3 × 3 block, blue strips and yellow corner taken away: the red square (a − b)² is left.
    row("binomial-2.svg", [P_OPEN, p_block(3, 1), p_char("−"), p_block(1, 1, "yellow"), P_CLOSE, p_exponent_at("2", 34),
                           P_EQUALS, p_block(3, 3, binomial_colours(2), gone=lambda r, c: r == 2 or c == 2)], height=150)


def binomial_3():
    # (▬▬▬ + ▪) · (▬▬▬ − ▪) = 3 × 3 block without the yellow corner b². Colours as in step by step: left red
    # (a − b) · a, top right blue b · (a − b); there the blue piece is moved to make the rectangle (a + b) · (a − b).
    corner = lambda r, c: r == 2 and c == 2
    colour = lambda r, c: "yellow" if corner(r, c) else ("blue" if c == 2 else "red")
    row("binomial-3.svg", [P_OPEN, p_block(3, 1), P_PLUS, p_block(1, 1, "yellow"), P_CLOSE, P_TIMES, P_OPEN, p_block(3, 1),
                           p_char("−"), p_block(1, 1, "yellow"), P_CLOSE, P_EQUALS, p_block(3, 3, colour, gone=corner)], height=150)


def binomial_reverse():
    # Backwards: red square + two blue strips + yellow corner = colourful 3 × 3 block = (▬▬ + ▪)², the 1st formula.
    row("binomial-reverse.svg", [p_block(2, 2), P_PLUS, p_block(1, 2, "blue"), P_PLUS, p_block(2, 1, "blue"), P_PLUS,
                                 p_block(1, 1, "yellow"), P_EQUALS, p_block(3, 3, binomial_colours(2)), P_EQUALS,
                                 P_OPEN, p_block(2, 1), P_PLUS, p_block(1, 1, "yellow"), P_CLOSE, p_exponent_at("2", 34)],
        height=150)


# Linear functions: coordinate system with a grid of whole units (UNIT, the same in every image, so the cards look
# alike). Line f always blue, a second line g purple, the slope triangle orange (step), n green, the point that is
# asked for (zero, point of intersection) green where n is not colored (the same piece keeps its color in every step). Points written as on the cards: (2 | 0), in every
# language. All images 480 wide with data-width="full" (a coordinate system is too small at the card height).
UNIT = 36
LINE_F, LINE_G = "#1d4ed8", "#7e22ce"                         # --blue-text, --purple-text
GRID = "#e2e8f0"                                              # image palette: EMPTY
TICK, LABEL = 20, 24                                          # font sizes: axis numbers, labels


def num(v):
    """Number as on the cards: minus sign − instead of the hyphen."""
    return str(v).replace("-", "−")


class Coord:
    """Coordinate system from xs[0] to xs[1] and ys[0] to ys[1] (whole numbers), centred in an image 480 wide."""
    def __init__(self, xs, ys, width=480, pad=34):
        self.xs, self.ys = xs, ys
        self.w, self.h = width, (ys[1] - ys[0]) * UNIT + 2 * pad
        self.ox = (width - (xs[1] - xs[0]) * UNIT) / 2 - xs[0] * UNIT
        self.oy = pad + ys[1] * UNIT

    def px(self, x):
        return self.ox + x * UNIT

    def py(self, y):
        return self.oy - y * UNIT

    def frame(self):
        """Grid, axes with arrows, names x and y, numbers at every unit except 0 (no room beside −1)."""
        (x0, x1), (y0, y1) = self.xs, self.ys
        s = ""
        for x in range(x0, x1 + 1):
            s += f'  <line x1="{self.px(x):.1f}" y1="{self.py(y0):.1f}" x2="{self.px(x):.1f}" y2="{self.py(y1):.1f}" stroke="{GRID}" stroke-width="1.5"/>\n'
        for y in range(y0, y1 + 1):
            s += f'  <line x1="{self.px(x0):.1f}" y1="{self.py(y):.1f}" x2="{self.px(x1):.1f}" y2="{self.py(y):.1f}" stroke="{GRID}" stroke-width="1.5"/>\n'
        ax0, ax1 = self.px(x0) - 10, self.px(x1) + 18             # axes reach a bit beyond the grid, arrow at the end
        ay0, ay1 = self.py(y0) + 10, self.py(y1) - 18
        oy, ox = self.py(0), self.px(0)
        s += f'  <g stroke="{TEXT}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">'
        s += f'<line x1="{ax0:.1f}" y1="{oy:.1f}" x2="{ax1:.1f}" y2="{oy:.1f}"/><path d="M{ax1 - 10:.1f} {oy - 6:.1f} L{ax1:.1f} {oy:.1f} L{ax1 - 10:.1f} {oy + 6:.1f}"/>'
        s += f'<line x1="{ox:.1f}" y1="{ay0:.1f}" x2="{ox:.1f}" y2="{ay1:.1f}"/><path d="M{ox - 6:.1f} {ay1 + 10:.1f} L{ox:.1f} {ay1:.1f} L{ox + 6:.1f} {ay1 + 10:.1f}"/></g>\n'
        s += text(ax1, oy - 12, "x", TEXT, LABEL, 700, "end", italic=True)              # names beside the arrows,
        s += text(ox + 12, ay1 + 14, "y", TEXT, LABEL, 700, "start", italic=True)       # away from the numbers
        for x in range(x0, x1 + 1):
            if x:
                s += text(self.px(x), oy + 24, num(x), MUTED, TICK, 600)
        for y in range(y0, y1 + 1):
            if y:
                s += text(ox - 10, D.baseline(self.py(y), "1", TICK, 600), num(y), MUTED, TICK, 600, "end")
        return s

    def line(self, m, n, colour):
        """Graph of y = m·x + n, cut off at the edge of the grid."""
        (x0, x1), (y0, y1) = self.xs, self.ys
        ends = []
        for x in (x0, x1):
            y = m * x + n
            if y0 <= y <= y1:
                ends.append((x, y))
        if m:
            for y in (y0, y1):
                x = (y - n) / m
                if x0 < x < x1:
                    ends.append((x, y))
        ends.sort()
        (a, fa), (b, fb) = ends[0], ends[-1]
        return f'  <line x1="{self.px(a):.1f}" y1="{self.py(fa):.1f}" x2="{self.px(b):.1f}" y2="{self.py(fb):.1f}" stroke="{colour}" stroke-width="4" stroke-linecap="round"/>\n'

    def point(self, x, y, colour):
        return f'  <circle cx="{self.px(x):.1f}" cy="{self.py(y):.1f}" r="7" fill="{colour}" stroke="#ffffff" stroke-width="2.5"/>\n'

    def triangle(self, x, m, n, run=1):
        """Slope triangle on y = m·x + n: from x run units to the right, then up (or down) to the line again."""
        a, b = (self.px(x), self.py(m * x + n)), (self.px(x + run), self.py(m * x + n))
        c = (self.px(x + run), self.py(m * (x + run) + n))
        return (f'  <path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f} L{c[0]:.1f} {c[1]:.1f}" fill="none" stroke="{ORANGE_T}" '
                f'stroke-width="3.5" stroke-dasharray="9 6" stroke-linecap="round" stroke-linejoin="round"/>\n')

    def label(self, x, y, t, colour, anchor=None, dx=0, dy=0):
        """Label at the point (x | y) of the grid, moved by dx, dy (pixels), vertically centred."""
        return text(self.px(x) + dx, D.baseline(self.py(y) + dy, "1", LABEL, 700), t, colour, LABEL, 700, anchor)

    def svg(self, name, body, attr='data-width="full"'):
        D.svg(name, self.w, self.h, self.frame() + body, attr=attr)


# Linear functions punch cards: every card has a drawing, all in one size (7 × 7 units, 400 wide,
# data-width="plane": shown smaller than a full-width image, design/cards.md). Numbers from an example of the card.
PLANE = dict(width=400)
PLANE_ATTR = 'data-width="plane"'


def plane(xs, ys):
    return Coord(xs, ys, **PLANE)


def dashed(k, pts, colour=ORANGE_T):
    """Dashed way through the grid points pts (reading a value off an axis)."""
    d = " L".join(f"{k.px(x):.1f} {k.py(y):.1f}" for x, y in pts)
    return f'  <path d="M{d}" fill="none" stroke="{colour}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>\n'


def linear_m_n():
    # f(x) = 2x + 1: the line starts at n = 1 on the y-axis; 1 to the right, m = 2 up (slope triangle).
    k = plane((-3, 4), (-1, 6))
    b = k.triangle(0, 2, 1) + k.line(2, 1, LINE_F) + k.point(0, 1, OK)
    b += k.label(0, 1, "n = 1", OK, "end", dx=-38)                   # left of the numbers of the y-axis
    b += k.label(0.5, 1, "1", ORANGE_T, dy=20)
    b += k.label(1, 2, "m = 2", ORANGE_T, "start", dx=14)
    b += k.label(2.5, 6, "f", LINE_F, "start", dx=12, dy=4)
    k.svg("linear-m-n.svg", b, PLANE_ATTR)


def linear_draw_graph():
    # f(x) = −x + 3: start at n = 3, 1 to the right, 1 down, second point (1 | 2).
    k = plane((-2, 5), (-1, 6))
    b = k.triangle(0, -1, 3) + k.line(-1, 3, LINE_F) + k.point(0, 3, OK) + k.point(1, 2, TEXT)
    b += k.label(0, 3, "n = 3", OK, "end", dx=-38)
    b += k.label(0.5, 3, "1", ORANGE_T, dy=-18) + k.label(1, 2.5, "1", ORANGE_T, "start", dx=12)
    b += k.label(-2, 5, "f", LINE_F, "end", dx=-8)
    k.svg("linear-draw-graph.svg", b, PLANE_ATTR)


def linear_special_cases():
    # f(x) = 2x through the origin, g(x) = 3 level, h(x) = 0 on the x-axis.
    k = plane((-3, 4), (-2, 5))
    b = k.line(2, 0, LINE_F) + k.line(0, 3, LINE_G)
    b += f'  <line x1="{k.px(-3):.1f}" y1="{k.py(0):.1f}" x2="{k.px(4):.1f}" y2="{k.py(0):.1f}" stroke="{OK}" stroke-width="5" stroke-linecap="round" opacity=".8"/>\n'
    b += k.point(0, 0, TEXT)
    b += k.label(2.5, 5, "f", LINE_F, "start", dx=12, dy=4) + k.label(-3, 3, "g", LINE_G, "start", dx=4, dy=-18)
    b += k.label(-3, 0, "h", OK, "start", dx=4, dy=-18)
    k.svg("linear-special-cases.svg", b, PLANE_ATTR)


def linear_slope():
    # Gradient from two points of f(x) = 2x + 1: P₁(1 | 3), P₂(3 | 7); 2 across, 4 up.
    k = plane((-2, 5), (0, 7))
    b = k.triangle(1, 2, 1, run=2) + k.line(2, 1, LINE_F) + k.point(1, 3, TEXT) + k.point(3, 7, TEXT)
    b += k.label(1, 3, "P₁", TEXT, "end", dx=-6, dy=-20) + k.label(3, 7, "P₂", TEXT, "end", dx=-14)
    b += k.label(2, 3, "2", ORANGE_T, dy=20) + k.label(3, 5, "4", ORANGE_T, "start", dx=12)
    k.svg("linear-slope.svg", b, PLANE_ATTR)


def linear_monotonic():
    # f(x) = 2x + 1 rises (m > 0), g(x) = −x + 3 falls (m < 0).
    k = plane((-3, 4), (-1, 6))
    b = k.line(2, 1, LINE_F) + k.line(-1, 3, LINE_G)
    b += k.label(2.5, 6, "m > 0", LINE_F, "start", dx=10, dy=4) + k.label(-3, 3, "m < 0", LINE_G, "start", dx=2)
    k.svg("linear-monotonic.svg", b, PLANE_ATTR)


def linear_point_and_gradient():
    # m = 2 through P(1 | 3): the triangle at P, the line, then n = 1 on the y-axis.
    k = plane((-3, 4), (-1, 6))
    b = k.triangle(1, 2, 1) + k.line(2, 1, LINE_F) + k.point(1, 3, TEXT) + k.point(0, 1, OK)
    b += k.label(1, 3, "P", TEXT, "end", dx=-12) + k.label(2, 4, "2", ORANGE_T, "start", dx=12)
    b += k.label(0, 1, "n = 1", OK, "end", dx=-38)
    k.svg("linear-point-and-gradient.svg", b, PLANE_ATTR)


def linear_two_points():
    # through P₁(1 | 3) and P₂(3 | 7): f(x) = 2x + 1, n = 1.
    k = plane((-2, 5), (0, 7))
    b = k.line(2, 1, LINE_F) + k.point(1, 3, TEXT) + k.point(3, 7, TEXT) + k.point(0, 1, OK)
    b += k.label(1, 3, "P₁", TEXT, "start", dx=12, dy=8) + k.label(3, 7, "P₂", TEXT, "start", dx=12)
    b += k.label(0, 1, "n = 1", OK, "end", dx=-38)
    k.svg("linear-two-points.svg", b, PLANE_ATTR)


def linear_parallel_through_point():
    # g parallel to f(x) = 2x + 1 through P(2 | 1): g(x) = 2x − 3.
    k = plane((-2, 5), (-3, 4))
    b = k.line(2, 1, LINE_F) + k.line(2, -3, LINE_G) + k.point(2, 1, TEXT)
    b += k.label(2, 1, "P", TEXT, "start", dx=12, dy=8)
    b += k.label(1.5, 4, "f", LINE_F, "start", dx=10, dy=4) + k.label(3.5, 4, "g", LINE_G, "start", dx=10, dy=4)
    k.svg("linear-parallel-through-point.svg", b, PLANE_ATTR)


def linear_point_test():
    # f(x) = 2x + 1: P(3 | 7) lies on the line, Q(−1 | 2) does not.
    k = plane((-2, 5), (0, 7))
    b = k.line(2, 1, LINE_F) + k.point(3, 7, OK) + k.point(-1, 2, FORBIDDEN)
    b += k.label(3, 7, "P", OK, "start", dx=12) + k.label(-1, 2, "Q", FORBIDDEN, "end", dx=-12)
    b += k.label(2.5, 6, "f", LINE_F, "end", dx=-12)
    k.svg("linear-point-test.svg", b, PLANE_ATTR)


def linear_function_value():
    # f(x) = 2x + 1 at x = −2: from the x-axis to the line, across to the y-axis: f(−2) = −3.
    k = plane((-4, 3), (-5, 2))
    b = dashed(k, [(-2, 0), (-2, -3), (0, -3)]) + k.line(2, 1, LINE_F) + k.point(-2, -3, TEXT)
    b += k.label(-2, -3, "(−2 | −3)", TEXT, "end", dx=-12) + k.label(0.5, 2, "f", LINE_F, "start", dx=10, dy=4)
    k.svg("linear-function-value.svg", b, PLANE_ATTR)


def linear_x_for_y():
    # f(x) = −x + 3 and y = 5: from the y-axis to the line, down to the x-axis: x = −2.
    k = plane((-3, 4), (-1, 6))
    b = dashed(k, [(0, 5), (-2, 5), (-2, 0)]) + k.line(-1, 3, LINE_F) + k.point(-2, 5, TEXT)
    b += k.label(-2, 5, "(−2 | 5)", TEXT, "end", dx=-10, dy=22) + k.label(-3, 6, "f", LINE_F, "start", dx=12, dy=4)
    k.svg("linear-x-for-y.svg", b, PLANE_ATTR)


def linear_zero():
    # f(x) = 2x − 4: crosses the x-axis at the zero (2 | 0), the y-axis at (0 | −4).
    k = plane((-2, 5), (-5, 2))
    b = k.line(2, -4, LINE_F) + k.point(2, 0, OK) + k.point(0, -4, TEXT)   # the zero is asked for: n stays black
    b += k.label(2, 0, "(2 | 0)", OK, "start", dx=14, dy=-18)
    b += k.label(0, -4, "(0 | −4)", TEXT, "start", dx=14)
    b += k.label(3, 2, "f", LINE_F, "start", dx=12, dy=4)
    k.svg("linear-zero.svg", b, PLANE_ATTR)


def linear_calculate_zero():
    # f(x) = −3x + 6: zero (2 | 0).
    k = plane((-2, 5), (-1, 6))
    b = k.line(-3, 6, LINE_F) + k.point(2, 0, OK)
    b += k.label(2, 0, "(2 | 0)", OK, "start", dx=14, dy=-18) + k.label(0.5, 4.5, "f", LINE_F, "start", dx=10)
    k.svg("linear-calculate-zero.svg", b, PLANE_ATTR)


def linear_y_intercept():
    # f(x) = −x + 3 crosses the y-axis at (0 | 3).
    k = plane((-2, 5), (-1, 6))
    b = k.line(-1, 3, LINE_F) + k.point(0, 3, OK)
    b += k.label(0, 3, "(0 | 3)", OK, "start", dx=14, dy=-14) + k.label(-2, 5, "f", LINE_F, "end", dx=-8)
    k.svg("linear-y-intercept.svg", b, PLANE_ATTR)


def linear_parallel():
    # f(x) = 2x + 1 and g(x) = 2x − 3: the same triangle (1 across, 2 up) on both lines.
    k = plane((-2, 5), (-3, 4))
    b = k.triangle(0, 2, 1) + k.triangle(2, 2, -3) + k.line(2, 1, LINE_F) + k.line(2, -3, LINE_G)
    b += k.label(1, 2, "2", ORANGE_T, "start", dx=12) + k.label(3, 2, "2", ORANGE_T, "start", dx=12)
    b += k.label(1.5, 4, "f", LINE_F, "start", dx=10, dy=4) + k.label(3.5, 4, "g", LINE_G, "start", dx=10, dy=4)
    k.svg("linear-parallel.svg", b, PLANE_ATTR)


def linear_intersection(name="linear-intersection.svg", read_off=False):
    # f(x) = 2x + 1 and g(x) = −x + 4 cross at S(1 | 3); read_off: dashed ways from S to both axes.
    k = plane((-2, 5), (-1, 6))
    b = dashed(k, [(1, 0), (1, 3), (0, 3)], OK) if read_off else ""
    b += k.line(2, 1, LINE_F) + k.line(-1, 4, LINE_G) + k.point(1, 3, OK)
    b += k.label(1, 3, "S(1 | 3)", OK, "start", dx=16, dy=-6)
    b += k.label(2.5, 6, "f", LINE_F, "start", dx=10, dy=4) + k.label(-2, 6, "g", LINE_G, "end", dx=-12, dy=4)
    k.svg(name, b, PLANE_ATTR)


def linear_calculate_intersection():
    linear_intersection("linear-calculate-intersection.svg", read_off=True)


def linear_no_intersection():
    # f(x) = 2x + 1 and g(x) = 2x − 3: parallel, no point in common.
    k = plane((-2, 5), (-3, 4))
    b = k.line(2, 1, LINE_F) + k.line(2, -3, LINE_G)
    b += k.label(1.5, 4, "f", LINE_F, "start", dx=10, dy=4) + k.label(3.5, 4, "g", LINE_G, "start", dx=10, dy=4)
    k.svg("linear-no-intersection.svg", b, PLANE_ATTR)


# Mock test „mixed-test“ (data/content/math/sec-2/mock-test/mock-test.json): pictures of the drawing and reading
# tasks, in the picture language of the linear-* cards. Name: mock-mixed-test-<task>-<part>-<what>.svg.
def mock_task_2c():
    # f(x) = ½x − 3: start at n = −3, gradient ½ (2 across, 1 up), the line; check: the zero 6 of part b
    k = Coord((-2, 8), (-4, 2))
    start = k.point(0, -3, OK) + k.label(0, -3, "n = −3", OK, "end", dx=-38)
    slope = k.triangle(0, 0.5, -3, run=2) + k.label(1, -3, "2", ORANGE_T, dy=20) + k.label(2, -2.5, "1", ORANGE_T, "start", dx=12)
    k.svg("mock-mixed-test-2-c-start.svg", start)
    k.svg("mock-mixed-test-2-c-slope.svg", slope + start + k.point(2, -2, TEXT))
    line = k.line(0.5, -3, LINE_F) + k.label(7.5, 0.75, "f", LINE_F, "end", dx=-4, dy=-24)
    zero = k.point(6, 0, TEXT) + k.label(6, 0, "(6 | 0)", TEXT, "end", dx=-12, dy=-20)   # n is green here: the point stays black
    k.svg("mock-mixed-test-2-c-graph.svg", slope + line + start + k.point(2, -2, TEXT) + zero)


def mock_task_3(part, name, m, n, xs, ys, run, end, colour, rise_dy=0):
    # reading m and n off a given line: the bare graph (task), then n, then the slope triangle from n
    k = Coord(xs, ys)
    line = k.line(m, n, colour) + k.label(*end, name, colour, "start" if end[0] > 0 else "end", dx=10 if end[0] > 0 else -10, dy=4)
    start = k.point(0, n, OK) + k.label(0, n, f"n = {num(n)}", OK, "end", dx=-38)
    rise = m * run
    up = rise > 0                                                     # across label below the triangle if it goes up
    marks = (k.label(run / 2, n, num(run), ORANGE_T, dy=20 if up else -18)
             + k.label(run, n + rise / 2, num(int(rise)), ORANGE_T, "start", dx=12, dy=rise_dy) + k.point(run, n + rise, TEXT))
    k.svg(f"mock-mixed-test-3-{part}-task.svg", line)
    k.svg(f"mock-mixed-test-3-{part}-start.svg", line + start)
    k.svg(f"mock-mixed-test-3-{part}-slope.svg", k.triangle(0, m, n, run=run) + line + start + marks)


def mock_task_3a():
    mock_task_3("a", "f", -2, 3, (-2, 4), (-3, 5), 1, (-1, 5), LINE_F)


def mock_task_3b():
    mock_task_3("b", "g", 1.5, -2, (-2, 4), (-4, 4), 2, (4, 4), LINE_G, rise_dy=26)  # „3“ away from the x-axis numbers


def mock_task_6b():
    # f(x) = ½x + 1 and g(x) = −x + 4 drawn one after the other, they cross at S(2 | 2)
    k = Coord((-1, 5), (-1, 5))
    f = k.line(0.5, 1, LINE_F) + k.label(5, 3.5, "f", LINE_F, "start", dx=10)
    g = k.line(-1, 4, LINE_G) + k.label(-1, 5, "g", LINE_G, "end", dx=-10, dy=4)
    # first the triangle, then the line over it, then points and labels (as in linear_m_n)
    f_tri = k.triangle(0, 0.5, 1, run=2)
    f_marks = (k.label(1, 1, "2", ORANGE_T, dy=20) + k.label(2, 1.5, "1", ORANGE_T, "start", dx=12)
               + k.point(0, 1, OK) + k.label(0, 1, "n = 1", OK, "end", dx=-38) + k.point(2, 2, TEXT))
    g_tri = k.triangle(0, -1, 4)
    g_marks = (k.label(0.5, 4, "1", ORANGE_T, dy=-18) + k.label(1, 3.5, "−1", ORANGE_T, "start", dx=12)
               + k.point(0, 4, OK) + k.label(0, 4, "n = 4", OK, "end", dx=-38) + k.point(1, 3, TEXT))
    k.svg("mock-mixed-test-6-b-f.svg", f_tri + f + f_marks)
    k.svg("mock-mixed-test-6-b-g.svg", f + g_tri + g + g_marks)
    k.svg("mock-mixed-test-6-b-graph.svg", f + g + k.point(2, 2, TEXT) + k.label(2, 2, "S(2 | 2)", TEXT, "start", dx=16, dy=8))   # n is green here: S stays black


if __name__ == "__main__":
    D.run("math", [multiply_before_add, brackets_first, signs, division_by_zero, scale_up, add,
                   multiply, divide, power, power_product, power_quotient, exponent_zero,
                   power_power, same_exponent,
                   negative_exponent, root,
                   root_times, root_divided, root_power, root_root, root_as_power,
                   binomial_1, binomial_2, binomial_3, binomial_reverse,
                   linear_m_n, linear_draw_graph, linear_special_cases, linear_slope, linear_monotonic,
                   linear_point_and_gradient, linear_two_points, linear_parallel_through_point, linear_point_test,
                   linear_function_value, linear_x_for_y, linear_zero, linear_calculate_zero, linear_y_intercept,
                   linear_parallel, linear_intersection, linear_calculate_intersection, linear_no_intersection,
                   mock_task_2c, mock_task_3a, mock_task_3b, mock_task_6b])
