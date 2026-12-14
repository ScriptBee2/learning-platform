# Zeichnet die Bilder der Mathe-Lochkarten (kurze Rückseite: Bild → Merksatz → Beispiel):
# assets/bilder/mathe/*.svg, Texte mathe.bild.<bild>.<n> in i18n/<sprache>.json.
# Aufruf: python3 tools/bilder/mathe.py   (Regeln und Werkzeuge: tools/bilder/zeichnen.py)
#
# Bildsprache Rechenreihenfolge: Klemmbausteine. Die Rechnung steht als Bild in einer Zeile (Zahl, Rechenzeichen,
# Steine), rechts vom = das Ergebnis als Stapel. Zahlen, Rechenzeichen und Klammern sind normale Schriftzeichen in
# einer Größe (GROESSE), nicht gezeichnet und nicht künstlich vergrößert. Gezeichnet sind nur Steine, Bruchstriche und
# Pfeile.
import zeichnen as Z
from zeichnen import text, TEXT

# Farben aus der Palette der Seite (css/theme.css): Stein = Palettenfarbe aufgehellt, Rahmen = dunkle Stufe (--…-text)
STEINE = {"rot": ("#fcbcbc", "#f87171", "#991b1b"),          # (Fläche, Noppen, Rahmen): --red, --red-text
          "gelb": ("#fde2a0", "#fbbf24", "#854d0e"),         # --yellow, --yellow-text
          "blau": ("#bfdbfe", "#60a5fa", "#1d4ed8"),         # --blue, --blue-text
          "lila": ("#e9d5ff", "#c084fc", "#7e22ce")}         # --purple, --purple-text (vierte Farbe bei Brüchen)
GRAU = "#94a3b8"                                              # leerer Platz
VERBOT = "#b91c1c"                                            # „geht nicht“ (Bilder-Palette: NO)
# Vorzeichen-Steine: Minus rot, Plus blau (nicht grün: Grün heißt in den Bildern „richtig“)
RAND = 2.5
MITTE = 75                                                    # Mitte der Rechenzeile
LUECKE = 16                                                   # gleicher Abstand zwischen allen Teilen (Tinte zu Tinte)
GROESSE, GEWICHT = 42, 800                                    # Schrift für Zahlen und Rechenzeichen


def stein(x, farbe, zeichen=None):
    """Klemmbaustein, 64 breit, Körper 34 hoch, mittig auf MITTE; links bei x. zeichen: "+" oder "-" auf dem Stein."""
    flaeche, noppe, rand = STEINE[farbe]
    y = MITTE - 17
    auf = ""
    if zeichen:
        cx, cy = x + 32, MITTE + 1
        auf = f'  <g stroke="{rand}" stroke-width="5" stroke-linecap="round"><line x1="{cx - 11}" y1="{cy}" x2="{cx + 11}" y2="{cy}"/>'
        auf += (f'<line x1="{cx}" y1="{cy - 11}" x2="{cx}" y2="{cy + 11}"/>' if zeichen == "+" else "") + "</g>\n"
    return (f'  <rect x="{x + 11}" y="{y - 8}" width="14" height="10" rx="2" fill="{noppe}" stroke="{rand}" stroke-width="{RAND}"/>\n'
            f'  <rect x="{x + 39}" y="{y - 8}" width="14" height="10" rx="2" fill="{noppe}" stroke="{rand}" stroke-width="{RAND}"/>\n'
            f'  <rect x="{x}" y="{y}" width="64" height="34" rx="5" fill="{flaeche}" stroke="{rand}" stroke-width="{RAND}"/>\n' + auf)


def stapel(x, farben):
    """Turm aus Steinen (Farben von oben nach unten), je 28 hoch, mittig auf MITTE."""
    h = 28
    y = MITTE - len(farben) * h / 2
    s = ""
    oben_noppe, oben_rand = STEINE[farben[0]][1], STEINE[farben[0]][2]
    for nx in (x + 11, x + 39):
        s += f'  <rect x="{nx}" y="{y - 8}" width="14" height="10" rx="2" fill="{oben_noppe}" stroke="{oben_rand}" stroke-width="{RAND}"/>\n'
    for i, farbe in enumerate(farben):
        flaeche, _, rand = STEINE[farbe]
        s += f'  <rect x="{x}" y="{y + i * h}" width="64" height="{h}" rx="4" fill="{flaeche}" stroke="{rand}" stroke-width="{RAND}"/>\n'
    return s


# Teile der Rechenzeile: (Breite, zeichne(x_links)). Breite = Tinte, so ist der Abstand LUECKE überall gleich.
def t_zeichen(t, groesse=GROESSE):
    """Zahl, Rechenzeichen oder Klammer als Schriftzeichen, mittig auf MITTE (Zahlen nach Großbuchstabenhöhe,
    Zeichen nach ihrer Tinte, siehe Z.grundlinie)."""
    l, r, _, _ = Z.tinte(t, groesse, GEWICHT)
    return (l + r, lambda x: text(x + l, Z.grundlinie(MITTE, t, groesse, GEWICHT), t, TEXT, groesse, GEWICHT))


t_zahl = t_zeichen
T_MAL, T_PLUS, T_GLEICH = t_zeichen("·"), t_zeichen("+"), t_zeichen("=")
T_AUF, T_ZU = t_zeichen("("), t_zeichen(")")


def t_stein(farbe, zeichen=None):
    return (64, lambda x: stein(x, farbe, zeichen))


MINUS, PLUS = t_stein("rot", "-"), t_stein("blau", "+")


def t_geteilt():
    """Geteilt-Zeichen je Sprache (Deutsch „:“, Englisch „÷“) aus i18n/ (mathe.bild.wort.geteilt). Breite und
    Grundlinie nach dem breiteren ÷, damit die Lage nicht von der Sprache abhängt; beide sitzen auf der Rechenachse."""
    l, r, _, _ = Z.tinte("÷", GROESSE, GEWICHT)
    return (l + r, lambda x: text(x + (l + r) / 2, Z.grundlinie(MITTE, "÷", GROESSE, GEWICHT),   # MITTE erst beim Zeichnen
                                  Z.wort("mathe.bild.wort.geteilt"), TEXT, GROESSE, GEWICHT))


def t_unmoeglich():
    """Leerer Platz (kleiner gestrichelter Stein) in einem Verbotszeichen: kein Ergebnis. 78 breit."""
    def zeichne(x):
        cx = x + 39
        s = f'  <g fill="none" stroke="{GRAU}" stroke-width="2.5">'
        s += f'<rect x="{cx - 14}" y="{MITTE - 18}" width="10" height="8" rx="2" stroke-dasharray="3 3"/><rect x="{cx + 4}" y="{MITTE - 18}" width="10" height="8" rx="2" stroke-dasharray="3 3"/>'
        s += f'<rect x="{cx - 22}" y="{MITTE - 11}" width="44" height="24" rx="4" stroke-dasharray="4 4"/></g>\n'
        s += f'  <circle cx="{cx}" cy="{MITTE}" r="36" fill="none" stroke="{VERBOT}" stroke-width="6"/>\n'
        s += f'  <line x1="{cx - 25}" y1="{MITTE + 25}" x2="{cx + 25}" y2="{MITTE - 25}" stroke="{VERBOT}" stroke-width="6" stroke-linecap="round"/>\n'
        return s
    return (78, zeichne)


def t_stapel(farben):
    return (64, lambda x: stapel(x, farben))


def _setzen(teile, breite):
    gesamt = sum(w for w, _ in teile) + LUECKE * (len(teile) - 1)
    x = (breite - gesamt) / 2
    b = ""
    for w, zeichne in teile:
        b += zeichne(x)
        x += w + LUECKE
    return b


def zeile(name, teile, breite=600, hoehe=150, attr=""):
    """Setzt die Teile mit gleichem Abstand LUECKE nebeneinander, die ganze Zeile mittig im Bild."""
    global MITTE
    MITTE = hoehe // 2
    gesamt = sum(w for w, _ in teile) + LUECKE * (len(teile) - 1)
    breite = max(breite, round(gesamt) + 2 * 24)              # lange Zeilen: Bild breiter statt abgeschnitten
    Z.svg(name, breite, hoehe, _setzen(teile, breite), attr=attr)


def zeilen(name, reihen, breite=600, abstand=80, oben=48):
    """Mehrere Rechenzeilen untereinander (gleich gebaut, damit sie genau untereinander stehen), dazwischen eine
    dünne Linie."""
    global MITTE
    b = ""
    for i, teile in enumerate(reihen):
        MITTE = oben + i * abstand
        if i:
            y = MITTE - abstand / 2
            b += f'  <line x1="60" y1="{y}" x2="{breite - 60}" y2="{y}" stroke="#e2ddd2" stroke-width="2"/>\n'
        b += _setzen(teile, breite)
    Z.svg(name, breite, oben * 2 + abstand * (len(reihen) - 1), b)


def punkt_vor_strich():
    # 2 · rot + gelb: das Mal gehört nur zum roten Stein, also zwei rote und ein gelber.
    zeile("punkt-vor-strich.svg", [t_zahl("2"), T_MAL, t_stein("rot"), T_PLUS, t_stein("gelb"), T_GLEICH,
                                   t_stapel(["rot", "rot", "gelb"])])


def klammern_zuerst():
    # 2 · (rot + gelb): die Klammer hält rot und gelb zusammen, also kommt das Paar zweimal.
    zeile("klammern-zuerst.svg", [t_zahl("2"), T_MAL, T_AUF, t_stein("rot"), T_PLUS, t_stein("gelb"), T_ZU, T_GLEICH,
                                  t_stapel(["rot", "gelb", "rot", "gelb"])])


def vorzeichen():
    # Minus mal Minus gibt Plus, Minus mal Plus gibt Minus: gleiche Vorzeichen → Plus, verschiedene → Minus.
    zeilen("vorzeichen.svg", [[MINUS, T_MAL, MINUS, T_GLEICH, PLUS],
                              [MINUS, T_MAL, PLUS, T_GLEICH, MINUS]])


def division_durch_0():
    # Turm geteilt durch 0 = nichts: es gibt kein Ergebnis.
    zeile("division-durch-0.svg", [t_stapel(["rot", "gelb", "rot"]), t_geteilt(), t_zahl("0"), T_GLEICH, t_unmoeglich()])


def turm_ab(x, unten, farbe, n=1):
    """Steine übereinander, Unterkante bei unten (für Zähler und Nenner eines Bruchs). farbe: eine Farbe (n Steine)
    oder eine Liste von Farben (von oben nach unten)."""
    global MITTE
    farben = farbe if isinstance(farbe, list) else [farbe] * n
    alt, MITTE = MITTE, unten - len(farben) * 14             # stapel() setzt den Turm mittig auf MITTE
    s = stapel(x, farben)
    MITTE = alt
    return s


def t_bruch(zaehler, nenner):
    """Bruch aus Steinen als Teil einer Rechenzeile, Bruchstrich auf MITTE; zaehler/nenner: Listen von Farben."""
    def zeichne(x):
        s = f'  <line x1="{x}" y1="{MITTE}" x2="{x + 84}" y2="{MITTE}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
        return s + turm_ab(x + 10, MITTE - 12, zaehler) + turm_ab(x + 10, MITTE + 22 + len(nenner) * 28, nenner)
    return (84, zeichne)


def bruch(cx, strich, zaehler, nenner):
    """Bruch aus Steinen: Zähler als Turm über dem Bruchstrich, Nenner darunter. zaehler/nenner = (Farbe, Anzahl)."""
    s = f'  <line x1="{cx - 42}" y1="{strich}" x2="{cx + 42}" y2="{strich}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
    s += turm_ab(cx - 32, strich - 12, *zaehler)
    s += turm_ab(cx - 32, strich + 22 + nenner[1] * 28, *nenner)
    return s


def bogenpfeil(x1, x2, y, hoehe):
    """Bogen von x1 nach x2 (hoehe > 0: nach oben gewölbt), Pfeilspitze bei x2."""
    v = 1 if hoehe > 0 else -1
    return (f'  <path d="M{x1} {y} Q{(x1 + x2) / 2} {y - 2 * hoehe} {x2} {y}" fill="none" stroke="{TEXT}" stroke-width="3.5" stroke-linecap="round"/>\n'
            f'  <path d="M{x2 - 14} {y - v * 4} L{x2} {y} L{x2 - 4} {y - v * 14}" fill="none" stroke="{TEXT}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>\n')


def mal_zahl(cx, mitte, t, groesse=30):
    """„· 2“ als Beschriftung eines Pfeils (Schriftzeichen), mittig auf (cx, mitte)."""
    pl, pr, _, _ = Z.tinte("·", groesse, GEWICHT)
    l, r, _, _ = Z.tinte(t, groesse, GEWICHT)
    abstand = 6
    x = cx - (pl + pr + abstand + l + r) / 2
    return (text(x + pl, Z.grundlinie(mitte, "·", groesse, GEWICHT), "·", TEXT, groesse, GEWICHT)
            + text(x + pl + pr + abstand + l, Z.grundlinie(mitte, t, groesse, GEWICHT), t, TEXT, groesse, GEWICHT))


def erweitern():
    # Bruch aus Steinen: rot (Zähler) auf gelb (Nenner). Erweitern mit 2 wie im Schulheft: Bogenpfeil oben am Zähler,
    # unten am Nenner, beide · 2. Rechts doppelt so viele Steine, aber dasselbe Verhältnis Rot zu Gelb.
    strich, luecke = 135, 56
    links = 300 - (84 + luecke + 32 + luecke + 84) / 2 + 42
    rechts = links + 84 + 2 * luecke + 32
    b = bruch(links, strich, ("rot", 1), ("gelb", 1)) + bruch(rechts, strich, ("rot", 2), ("gelb", 2))
    b += Z.zeichen(300, strich, "=", TEXT, GROESSE, GEWICHT)
    b += bogenpfeil(links + 42, rechts - 42, strich - 62, 32) + mal_zahl(300, strich - 116, "2")
    b += bogenpfeil(links + 42, rechts - 42, strich + 72, -32) + mal_zahl(300, strich + 126, "2")
    # Höher als die anderen Bilder (Pfeile oben und unten): volle Breite statt fester Höhe, sonst wären Steine und
    # Schrift viel kleiner als auf den anderen Karten
    Z.svg("erweitern.svg", 600, 270, b, attr='data-breite="voll"')


def t_produkt(zaehler, nenner):
    """Ein Bruch, oben und unten je ein Produkt aus zwei Steinen (Stein · Stein), ein durchgezogener Bruchstrich."""
    pl, pr, _, _ = Z.tinte("·", GROESSE, GEWICHT)
    innen = 64 + LUECKE + pl + pr + LUECKE                   # Stein, Abstand, Malpunkt, Abstand
    breite = 10 + innen + 64 + 10
    def zeichne(x):
        s = f'  <line x1="{x}" y1="{MITTE}" x2="{x + breite}" y2="{MITTE}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
        for farben, unten, mitte in ((zaehler, MITTE - 12, MITTE - 26), (nenner, MITTE + 50, MITTE + 36)):
            for i, farbe in enumerate(farben):
                s += turm_ab(x + 10 + i * innen, unten, [farbe])
            s += text(x + 10 + 64 + LUECKE + pl, Z.grundlinie(mitte, "·", GROESSE, GEWICHT), "·", TEXT, GROESSE, GEWICHT)
        return s
    return (breite, zeichne)


def multiplizieren():
    # Vier Farben, damit nichts nach gemeinsamem Nenner aussieht: Zähler mal Zähler (rot · blau), Nenner mal Nenner
    # (gelb · lila).
    zeile("multiplizieren.svg", [t_bruch(["rot"], ["gelb"]), T_MAL, t_bruch(["blau"], ["lila"]), T_GLEICH,
                                 t_produkt(["rot", "blau"], ["gelb", "lila"])], hoehe=136)


def dividieren():
    # Geteilt durch blau/lila heißt mal lila/blau: der zweite Bruch steht kopf (Kehrwert).
    zeile("dividieren.svg", [t_bruch(["rot"], ["gelb"]), t_geteilt(), t_bruch(["blau"], ["lila"]), T_GLEICH,
                             t_produkt(["rot", "lila"], ["gelb", "blau"])], hoehe=136)


def addieren():
    # a/c + b/c = (a + b)/c: rot und blau sind die Zähler, gelb der gemeinsame Nenner. Oben kommen rot und blau
    # zusammen, unten bleibt der gelbe Stein.
    zeile("addieren.svg", [t_bruch(["rot"], ["gelb"]), T_PLUS, t_bruch(["blau"], ["gelb"]), T_GLEICH,
                           t_bruch(["rot", "blau"], ["gelb"])], hoehe=164)   # 164: Platz für die Noppen des Zweierturms


# Potenzen: Steine nebeneinander mit · heißt malnehmen (übereinander hieße addieren). Rechnungen mit vielen Faktoren
# brauchen kleinere Steine (KLEIN), damit die Zeile passt. Durchgestrichen (blass, roter Strich) heißt gekürzt.
KLEIN = (48, 26)
HOCH = 28                                                     # Schriftgröße der Hochzahl


def baustein(x, farbe, w, h, weg=False):
    """Stein beliebiger Größe, mittig auf MITTE. weg: gekürzt (blass und durchgestrichen)."""
    flaeche, noppe, rand = STEINE[farbe]
    y, nw = MITTE - h / 2, round(w * 0.22)
    s = "".join(f'  <rect x="{x + w * (2 * k + 1) / 4 - nw / 2}" y="{y - 7}" width="{nw}" height="9" rx="2" fill="{noppe}" stroke="{rand}" stroke-width="{RAND}"/>\n' for k in range(2))
    s += f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{flaeche}" stroke="{rand}" stroke-width="{RAND}"/>\n'
    if weg:
        s = (f'  <g opacity="0.45">\n{s}  </g>\n'
             f'  <line x1="{x - 4}" y1="{MITTE + h / 2 + 6}" x2="{x + w + 4}" y2="{MITTE - h / 2 - 10}" stroke="{VERBOT}" stroke-width="4" stroke-linecap="round"/>\n')
    return s


def t_klein(farbe, weg=False):
    return (KLEIN[0], lambda x: baustein(x, farbe, *KLEIN, weg))


def t_hoch(farbe, n, n_farbe=TEXT):
    """Kleiner Stein mit Hochzahl rechts oben (Tinte der Zahl beginnt 3 nach dem Stein, Oberkante über dem Stein)."""
    l, r, a, _ = Z.tinte(n, HOCH, GEWICHT)
    w, h = KLEIN
    def zeichne(x):
        return baustein(x, farbe, w, h) + text(x + w + 3 + l, MITTE - h / 2 - 10 + a, n, n_farbe, HOCH, GEWICHT)
    return (w + 3 + l + r, zeichne)


def faktoren(farben, weg=0):
    """Stein · Stein · …; die ersten weg Steine sind gekürzt."""
    teile = []
    for i, farbe in enumerate(farben):
        teile += ([T_MAL] if i else []) + [t_klein(farbe, i < weg)]
    return teile


def t_faktorbruch(oben, unten, tiefe=34):
    """Bruch mit Faktoren-Reihen oben und unten (Teile wie in einer Zeile), Bruchstrich auf MITTE. tiefe: Mitte der
    unteren Reihe unter dem Strich (mehr, wenn unten eine Hochzahl steht)."""
    breite_o = sum(w for w, _ in oben) + LUECKE * (len(oben) - 1)
    breite_u = sum(w for w, _ in unten) + LUECKE * (len(unten) - 1)
    breite = max(breite_o, breite_u) + 20
    def reihe(teile, x, mitte):
        global MITTE
        alt, MITTE = MITTE, mitte
        s = ""
        for w, zeichne in teile:
            s += zeichne(x)
            x += w + LUECKE
        MITTE = alt
        return s
    def zeichne(x):
        s = f'  <line x1="{x}" y1="{MITTE}" x2="{x + breite}" y2="{MITTE}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
        return (s + reihe(oben, x + (breite - breite_o) / 2, MITTE - 30)
                + reihe(unten, x + (breite - breite_u) / 2, MITTE + tiefe))
    return (breite, zeichne)


def potenz():
    # rot hoch 3 = rot · rot · rot: die Hochzahl sagt, wie viele Steine malgenommen werden.
    zeile("potenz.svg", [t_hoch("rot", "3"), T_GLEICH] + faktoren(["rot"] * 3), hoehe=110)


def potenz_produkt():
    # rot² · rot³ = (rot · rot) · (rot · rot · rot): 2 Steine und 3 Steine sind 5 Steine (ohne „= rot⁵“, sonst zu klein).
    zeile("potenz-produkt.svg", [t_hoch("rot", "2"), T_MAL, t_hoch("rot", "3"), T_GLEICH, T_AUF] + faktoren(["rot"] * 2)
          + [T_ZU, T_MAL, T_AUF] + faktoren(["rot"] * 3) + [T_ZU], hoehe=110)


def potenz_quotient():
    # 5 Steine durch 2 Steine: zwei Paare kürzen sich, 3 Steine bleiben.
    zeile("potenz-quotient.svg", [t_faktorbruch(faktoren(["rot"] * 5, weg=2), faktoren(["rot"] * 2, weg=2)), T_GLEICH]
          + faktoren(["rot"] * 3), hoehe=150)


def exponent_0():
    # 3 Steine durch 3 Steine: alles kürzt sich, es bleibt 1.
    zeile("exponent-0.svg", [t_faktorbruch(faktoren(["rot"] * 3, weg=3), faktoren(["rot"] * 3, weg=3)), T_GLEICH,
                             t_zahl("1")], hoehe=150)


def t_hochzahl(n):
    """Hochzahl allein (z. B. nach einer Klammer), auf derselben Höhe wie bei t_hoch."""
    l, r, a, _ = Z.tinte(n, HOCH, GEWICHT)
    return (l + r, lambda x: text(x + l, MITTE - KLEIN[1] / 2 - 10 + a, n, TEXT, HOCH, GEWICHT))


def potenz_potenz():
    # (rot²)³ = (rot · rot) · (rot · rot) · (rot · rot): dreimal je 2 Steine, also 6 Steine.
    rechts = []
    for i in range(3):
        rechts += ([T_MAL] if i else []) + [T_AUF] + faktoren(["rot"] * 2) + [T_ZU]
    zeile("potenz-potenz.svg", [T_AUF, t_hoch("rot", "2"), T_ZU, t_hochzahl("3"), T_GLEICH] + rechts, hoehe=110)


def gleicher_exponent():
    # rot³ · blau³ = (rot · blau) · (rot · blau) · (rot · blau): je ein roter und ein blauer Stein bilden ein Paar.
    rechts = []
    for i in range(3):
        rechts += ([T_MAL] if i else []) + [T_AUF] + faktoren(["rot", "blau"]) + [T_ZU]
    zeile("gleicher-exponent.svg", [t_hoch("rot", "3"), T_MAL, t_hoch("blau", "3"), T_GLEICH] + rechts, hoehe=110)


def negativer_exponent():
    # rot hoch −2 = 1 / rot² = 1 / (rot · rot): das Minus schickt die Steine in den Nenner.
    zeile("negativer-exponent.svg", [t_hoch("rot", "−2"), T_GLEICH, t_faktorbruch([t_zahl("1")], [t_hoch("rot", "2")], tiefe=44),
                                     T_GLEICH, t_faktorbruch([t_zahl("1")], faktoren(["rot"] * 2), tiefe=44)], hoehe=160)


# Wurzeln: quadratische Steine (QUADRAT), ohne Lücke zu Blöcken gefügt. Hier sind Steine Anzahlen: 2 × 2-Block = 4
# (ein Quadrat), 2 Steine in einer Reihe = 2 (seine Seite). Die Wurzel sucht die Seite des Quadrats.
QUADRAT = 40


def quadratblock(x, spalten, reihen, farbe="rot", q=None, weg=None):
    """Block aus quadratischen Steinen, mittig auf MITTE; Noppen nur auf der obersten Reihe. q: Kantenlänge.
    farbe: Name oder Funktion (reihe, spalte) -> Name, für bunte Blöcke (binomische Formeln).
    weg: Funktion (reihe, spalte) -> True = weggenommen (blass, Strich in der Rahmenfarbe des Steins)."""
    weg = weg or (lambda r, c: False)
    blass = lambda r, c: ' opacity="0.4"' if weg(r, c) else ""
    QUADRAT = q or globals()["QUADRAT"]
    f = farbe if callable(farbe) else (lambda r, c: farbe)
    y0 = MITTE - reihen * QUADRAT / 2
    s = ""
    for c in range(spalten):
        _, noppe, rand = STEINE[f(0, c)]
        for k in (0.27, 0.73):                                # Noppen wachsen mit der Kantenlänge (bei 40: 12 × 9)
            nw, nh = (round(v) if abs(v - round(v)) < 1e-9 else round(v, 1) for v in (0.3 * QUADRAT, 0.225 * QUADRAT))
            s += f'  <rect x="{x + c * QUADRAT + QUADRAT * k - nw / 2}" y="{y0 - 7 * QUADRAT / 40}" width="{nw}" height="{nh}" rx="2" fill="{noppe}" stroke="{rand}" stroke-width="{RAND}"{blass(0, c)}/>\n'
    for r in range(reihen):
        for c in range(spalten):
            flaeche, _, rand = STEINE[f(r, c)]
            s += f'  <rect x="{x + c * QUADRAT}" y="{y0 + r * QUADRAT}" width="{QUADRAT}" height="{QUADRAT}" rx="4" fill="{flaeche}" stroke="{rand}" stroke-width="{RAND}"{blass(r, c)}/>\n'
            if weg(r, c):
                x1, y1 = x + c * QUADRAT, y0 + r * QUADRAT
                s += f'  <line x1="{x1 + 6}" y1="{y1 + QUADRAT - 6}" x2="{x1 + QUADRAT - 6}" y2="{y1 + 6}" stroke="{rand}" stroke-width="4" stroke-linecap="round"/>\n'
    return s


def t_block(spalten, reihen, farbe="rot", q=None, weg=None):
    return (spalten * (q or QUADRAT), lambda x: quadratblock(x, spalten, reihen, farbe, q, weg))


def t_block_hoch(spalten, reihen, n):
    """Block mit Hochzahl rechts oben (wie t_hoch)."""
    l, r, a, _ = Z.tinte(n, HOCH, GEWICHT)
    w = spalten * QUADRAT
    return (w + 3 + l + r, lambda x: quadratblock(x, spalten, reihen)
            + text(x + w + 3 + l, MITTE - reihen * QUADRAT / 2 - 10 + a, n, TEXT, HOCH, GEWICHT))


def t_wurzel(spalten, reihen, farbe="rot"):
    """Wurzelzeichen um einen Block."""
    return t_wurzel_ueber([t_block(spalten, reihen, farbe)], reihen * QUADRAT)


def t_wurzel_ueber(teile, h, auf=None, ab=None, index=None, index_farbe=TEXT):
    """Wurzelzeichen (gezeichnet, weil es sich über den Inhalt strecken muss; Strich so dünn wie die Schrift) über
    Teilen einer Zeile (Abstand LUECKE); h: Höhe des Inhalts (mittig auf MITTE). Ist der Inhalt nicht mittig: auf/ab =
    wie weit er über/unter MITTE reicht. index: Wurzelexponent (klein links über dem Haken)."""
    innen = sum(w for w, _ in teile) + LUECKE * (len(teile) - 1)
    haken = 34
    auf = h / 2 if auf is None else auf
    ab = h / 2 if ab is None else ab
    def zeichne(x):
        oben, unten = MITTE - auf - 18, MITTE + ab + 4
        s = ""
        if index:
            l, r, a, _ = Z.tinte(index, HOCH, GEWICHT)
            s += text(x + 14 - (l + r) / 2 + l, MITTE - 10, index, index_farbe, HOCH, GEWICHT)
        s += (f'  <path d="M {x} {MITTE + 4} L {x + 10} {MITTE - 2} L {x + 22} {unten} L {x + haken} {oben} '
             f'L {x + haken + 8 + innen + 8} {oben}" fill="none" stroke="{TEXT}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>\n')
        xx = x + haken + 8
        for w, z in teile:
            s += z(xx)
            xx += w + LUECKE
        return s
    return (haken + 8 + innen + 8, zeichne)


def wurzel():
    # √(2 × 2-Block) = 2 Steine ⇔ (2 Steine)² = 2 × 2-Block: die Wurzel ist die Seite des Quadrats.
    zeile("wurzel.svg", [t_wurzel(2, 2), T_GLEICH, t_block(2, 1), t_zeichen("⇔"), t_block_hoch(2, 1, "2"), T_GLEICH,
                         t_block(2, 2)], hoehe=130)


def wurzel_mal():
    # √(rot 2×2) · √(gelb 2×2) = √(rot 2×2 · gelb 2×2): zwei Wurzeln malnehmen heißt eine Wurzel aus dem Produkt.
    zeile("wurzel-mal.svg", [t_wurzel(2, 2), T_MAL, t_wurzel(2, 2, "gelb"), T_GLEICH,
                             t_wurzel_ueber([t_block(2, 2), T_MAL, t_block(2, 2, "gelb")], 2 * QUADRAT)], hoehe=130)



def t_mitte(teil, dy):
    """Teil um dy unter MITTE versetzt zeichnen (dy < 0: darüber)."""
    w, z = teil
    def zeichne(x):
        global MITTE
        alt, MITTE = MITTE, MITTE + dy
        s = z(x)
        MITTE = alt
        return s
    return (w, zeichne)


def t_stapelbruch(oben, unten, auf, ab):
    """Bruch aus zwei Teilen: oben mit Mitte auf hoehe MITTE - auf, unten auf MITTE + ab, Bruchstrich auf MITTE."""
    breite = max(oben[0], unten[0]) + 20
    def zeichne(x):
        return (f'  <line x1="{x}" y1="{MITTE}" x2="{x + breite}" y2="{MITTE}" stroke="{TEXT}" stroke-width="5" stroke-linecap="round"/>\n'
                + t_mitte(oben, -auf)[1](x + (breite - oben[0]) / 2) + t_mitte(unten, ab)[1](x + (breite - unten[0]) / 2))
    return (breite, zeichne)


def wurzel_geteilt():
    # √rot / √gelb = √(rot / gelb): wie „Multiplizieren“, nur als Bruch. Unter dem Strich mehr Platz, weil der
    # Wurzelstrich der unteren Wurzel über dem Block liegt.
    q = QUADRAT
    links = t_stapelbruch(t_wurzel(2, 2), t_wurzel(2, 2, "gelb"), q + 14, q + 18 + 22)
    rechts = t_wurzel_ueber([t_stapelbruch(t_block(2, 2), t_block(2, 2, "gelb"), q + 12, q + 20)], 0,
                            auf=2 * q + 12, ab=2 * q + 20)
    # Hoch wie „Erweitern“: volle Kartenbreite, sonst wären Steine und Schrift viel kleiner als auf den anderen Karten
    zeile("wurzel-geteilt.svg", [links, T_GLEICH, rechts], breite=520, hoehe=300, attr='data-breite="voll"')


def t_hochzahl_auf(n, oben):
    """Hochzahl, Oberkante der Tinte oben über MITTE."""
    l, r, a, _ = Z.tinte(n, HOCH, GEWICHT)
    return (l + r, lambda x: text(x + l, MITTE - oben + a, n, TEXT, HOCH, GEWICHT))


def wurzel_potenz():
    # (√▦)² = √▦ · √▦ = √(▦ · ▦): hoch 2 heißt mal sich selbst, dann die Regel vom Multiplizieren.
    zeile("wurzel-potenz.svg", [T_AUF, t_wurzel(2, 2), T_ZU, t_hochzahl_auf("2", 34), T_GLEICH,
                                t_wurzel(2, 2), T_MAL, t_wurzel(2, 2), T_GLEICH,
                                t_wurzel_ueber([t_block(2, 2), T_MAL, t_block(2, 2)], 2 * QUADRAT)], hoehe=130)


def wurzel_wurzel():
    # √(√16) = ⁴√16: zweimal die Quadratwurzel ist die 4. Wurzel. 16 Steine als 4 × 4-Block (kleinere Steine).
    q = 26
    innen = t_wurzel_ueber([t_block(4, 4, q=q)], 4 * q)
    zeile("wurzel-wurzel.svg", [t_wurzel_ueber([innen], 0, auf=2 * q + 18, ab=2 * q + 4), T_GLEICH,
                                t_wurzel_ueber([t_block(4, 4, q=q)], 4 * q, index="4")], hoehe=200)


def t_hochbruch(z, n, z_farbe=TEXT, n_farbe=TEXT, groesse=24):
    """Kleiner Bruch als Hochzahl, Strich auf Höhe der Steinoberkante (KLEIN)."""
    lz, rz, az, _ = Z.tinte(z, groesse, GEWICHT)
    ln, rn, an, _ = Z.tinte(n, groesse, GEWICHT)
    b = max(lz + rz, ln + rn) + 6
    def zeichne(x):
        y = MITTE - KLEIN[1] / 2 - 6
        return (text(x + (b - lz - rz) / 2 + lz, y - 5, z, z_farbe, groesse, GEWICHT)
                + f'  <line x1="{x}" y1="{y}" x2="{x + b}" y2="{y}" stroke="{TEXT}" stroke-width="2.5" stroke-linecap="round"/>\n'
                + text(x + (b - ln - rn) / 2 + ln, y + 5 + an, n, n_farbe, groesse, GEWICHT))
    return (b, zeichne)


def t_stein_hochbruch(farbe, z, n, z_farbe=TEXT, n_farbe=TEXT):
    w, zb = t_hochbruch(z, n, z_farbe, n_farbe)
    return (KLEIN[0] + 5 + w, lambda x: baustein(x, farbe, *KLEIN) + zb(x + KLEIN[0] + 5))


def wurzel_als_potenz():
    # Links √▬ = ▬^½, rechts ³√(▬²) = ▬^(2/3): der Exponent (rot) geht in den Zähler, der Wurzelexponent (blau) in
    # den Nenner. Hier ist der Stein die Basis (flach, wie bei Potenzen), keine Anzahl.
    rot, blau = STEINE["rot"][2], STEINE["blau"][2]
    trenner = (2, lambda x: f'  <line x1="{x + 1}" y1="{MITTE - 50}" x2="{x + 1}" y2="{MITTE + 50}" stroke="#e2ddd2" stroke-width="2"/>\n')
    zeile("wurzel-als-potenz.svg", [t_wurzel_ueber([t_klein("rot")], KLEIN[1]), T_GLEICH, t_stein_hochbruch("rot", "1", "2"),
                                    (8, lambda x: ""), trenner, (8, lambda x: ""),
                                    t_wurzel_ueber([t_hoch("rot", "2", rot)], KLEIN[1], index="3", index_farbe=blau), T_GLEICH,
                                    t_stein_hochbruch("rot", "2", "3", rot, blau)], hoehe=120)



# Binomische Formeln: dieselben quadratischen Steine als Fläche. a = rote Reihe, b = gelber Stein; im Quadrat
# a² = rotes Quadrat, ab = blaue Streifen, b² = gelbe Ecke.
def binom_farben(n):
    return lambda r, c: "rot" if r < n and c < n else ("gelb" if r >= n and c >= n else "blau")


def binom_1():
    # (▬▬ + ▪)² = 3 × 3-Block: rotes Quadrat a², zwei blaue Streifen ab, gelbe Ecke b².
    zeile("binom-1.svg", [T_AUF, t_block(2, 1), T_PLUS, t_block(1, 1, "gelb"), T_ZU, t_hochzahl_auf("2", 34), T_GLEICH,
                          t_block(3, 3, binom_farben(2))], hoehe=150)



def binom_2():
    # (▬▬▬ − ▪)² = 3 × 3-Block, blaue Streifen und gelbe Ecke weggenommen: übrig bleibt das rote Quadrat (a − b)².
    zeile("binom-2.svg", [T_AUF, t_block(3, 1), t_zeichen("−"), t_block(1, 1, "gelb"), T_ZU, t_hochzahl_auf("2", 34),
                          T_GLEICH, t_block(3, 3, binom_farben(2), weg=lambda r, c: r == 2 or c == 2)], hoehe=150)



def binom_3():
    # (▬▬▬ + ▪) · (▬▬▬ − ▪) = 3 × 3-Block ohne die gelbe Ecke b². Farben wie in Schritt für Schritt: links rot
    # (a − b) · a, rechts oben blau b · (a − b); das blaue Stück wird dort umgelegt zum Rechteck (a + b) · (a − b).
    ecke = lambda r, c: r == 2 and c == 2
    farbe = lambda r, c: "gelb" if ecke(r, c) else ("blau" if c == 2 else "rot")
    zeile("binom-3.svg", [T_AUF, t_block(3, 1), T_PLUS, t_block(1, 1, "gelb"), T_ZU, T_MAL, T_AUF, t_block(3, 1),
                          t_zeichen("−"), t_block(1, 1, "gelb"), T_ZU, T_GLEICH, t_block(3, 3, farbe, weg=ecke)], hoehe=150)


def binom_umkehrung():
    # Rückwärts: rotes Quadrat + zwei blaue Streifen + gelbe Ecke = bunter 3 × 3-Block = (▬▬ + ▪)², die 1. Formel.
    zeile("binom-umkehrung.svg", [t_block(2, 2), T_PLUS, t_block(1, 2, "blau"), T_PLUS, t_block(2, 1, "blau"), T_PLUS,
                                  t_block(1, 1, "gelb"), T_GLEICH, t_block(3, 3, binom_farben(2)), T_GLEICH,
                                  T_AUF, t_block(2, 1), T_PLUS, t_block(1, 1, "gelb"), T_ZU, t_hochzahl_auf("2", 34)],
          hoehe=150)


if __name__ == "__main__":
    Z.ausfuehren("mathe", [punkt_vor_strich, klammern_zuerst, vorzeichen, division_durch_0, erweitern, addieren,
                            multiplizieren, dividieren, potenz, potenz_produkt, potenz_quotient, exponent_0,
                            potenz_potenz, gleicher_exponent,
                            negativer_exponent, wurzel,
                            wurzel_mal, wurzel_geteilt, wurzel_potenz, wurzel_wurzel, wurzel_als_potenz,
                            binom_1, binom_2, binom_3, binom_umkehrung])
