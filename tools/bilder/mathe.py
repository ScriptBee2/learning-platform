# Zeichnet die Bilder der Mathe-Lochkarten (kurze Rückseite: Bild → Merksatz → Beispiel):
# assets/bilder/mathe/*.svg, Texte mathe.bild.<bild>.<n> in i18n/<sprache>.json.
# Aufruf: python3 tools/bilder/mathe.py   (Regeln und Werkzeuge: tools/bilder/zeichnen.py)
#
# Bildsprache Rechenreihenfolge: Klemmbausteine. Die Rechnung steht als Bild in einer Zeile (Zahl, Rechenzeichen,
# Steine), rechts vom = das Ergebnis als Stapel. Rechenzeichen sind gezeichnet (kein Text), nur Zahlen sind Text.
import zeichnen as Z
from zeichnen import text, TEXT

# Farben aus der Palette der Seite (css/theme.css): Stein = Palettenfarbe aufgehellt, Rahmen = dunkle Stufe (--…-text)
STEINE = {"rot": ("#fcbcbc", "#f87171", "#991b1b"),          # (Fläche, Noppen, Rahmen): --red, --red-text
          "gelb": ("#fde2a0", "#fbbf24", "#854d0e")}         # --yellow, --yellow-text
RAND = 2.5
MITTE = 75                                                    # Mitte der Rechenzeile
LUECKE = 16                                                   # gleicher Abstand zwischen allen Teilen


def stein(x, farbe):
    """Klemmbaustein, 64 breit, Körper 34 hoch, mittig auf MITTE; links bei x."""
    flaeche, noppe, rand = STEINE[farbe]
    y = MITTE - 17
    return (f'  <rect x="{x + 11}" y="{y - 8}" width="14" height="10" rx="2" fill="{noppe}" stroke="{rand}" stroke-width="{RAND}"/>\n'
            f'  <rect x="{x + 39}" y="{y - 8}" width="14" height="10" rx="2" fill="{noppe}" stroke="{rand}" stroke-width="{RAND}"/>\n'
            f'  <rect x="{x}" y="{y}" width="64" height="34" rx="5" fill="{flaeche}" stroke="{rand}" stroke-width="{RAND}"/>\n')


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


# Teile der Rechenzeile: (Breite, zeichne(x_links))
def t_zahl(t, groesse=50, gewicht=800):
    l, r, a, d = Z.tinte(t, groesse, gewicht)
    return (l + r, lambda x: text(x + l, MITTE + a / 2, t, TEXT, groesse, gewicht))


T_MAL = (11, lambda x: f'  <circle cx="{x + 5.5}" cy="{MITTE}" r="5.5" fill="{TEXT}"/>\n')
T_PLUS = (28, lambda x: f'  <g stroke="{TEXT}" stroke-width="5" stroke-linecap="round"><line x1="{x + 14}" y1="{MITTE - 12}" x2="{x + 14}" y2="{MITTE + 12}"/><line x1="{x + 2}" y1="{MITTE}" x2="{x + 26}" y2="{MITTE}"/></g>\n')
T_GLEICH = (32, lambda x: f'  <g stroke="{TEXT}" stroke-width="5" stroke-linecap="round"><line x1="{x + 2}" y1="{MITTE - 8}" x2="{x + 30}" y2="{MITTE - 8}"/><line x1="{x + 2}" y1="{MITTE + 8}" x2="{x + 30}" y2="{MITTE + 8}"/></g>\n')
# Klammer: wölbt sich in der Mitte 9 nach außen. Als Breite zählt die Mitte bis zu den Enden halb, damit der Abstand
# zum Stein so wirkt wie die anderen Abstände.
T_AUF = (8, lambda x: f'  <path d="M {x + 11} {MITTE - 40} Q {x - 7} {MITTE} {x + 11} {MITTE + 40}" fill="none" stroke="{TEXT}" stroke-width="6" stroke-linecap="round"/>\n')
T_ZU = (8, lambda x: f'  <path d="M {x - 3} {MITTE - 40} Q {x + 15} {MITTE} {x - 3} {MITTE + 40}" fill="none" stroke="{TEXT}" stroke-width="6" stroke-linecap="round"/>\n')


def t_stein(farbe):
    return (64, lambda x: stein(x, farbe))


def t_stapel(farben):
    return (64, lambda x: stapel(x, farben))


def zeile(name, teile, breite=600, hoehe=150):
    """Setzt die Teile mit gleichem Abstand LUECKE nebeneinander, die ganze Zeile mittig im Bild."""
    gesamt = sum(w for w, _ in teile) + LUECKE * (len(teile) - 1)
    x = (breite - gesamt) / 2
    b = ""
    for w, zeichne in teile:
        b += zeichne(x)
        x += w + LUECKE
    Z.svg(name, breite, hoehe, b)


def punkt_vor_strich():
    # 2 · rot + gelb: das Mal gehört nur zum roten Stein, also zwei rote und ein gelber.
    zeile("punkt-vor-strich.svg", [t_zahl("2"), T_MAL, t_stein("rot"), T_PLUS, t_stein("gelb"), T_GLEICH,
                                   t_stapel(["rot", "rot", "gelb"])])


def klammern_zuerst():
    # 2 · (rot + gelb): die Klammer hält rot und gelb zusammen, also kommt das Paar zweimal.
    zeile("klammern-zuerst.svg", [t_zahl("2"), T_MAL, T_AUF, t_stein("rot"), T_PLUS, t_stein("gelb"), T_ZU, T_GLEICH,
                                  t_stapel(["rot", "gelb", "rot", "gelb"])])


if __name__ == "__main__":
    Z.ausfuehren("mathe", [punkt_vor_strich, klammern_zuerst])
