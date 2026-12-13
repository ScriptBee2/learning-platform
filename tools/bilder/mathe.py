# Zeichnet die Bilder der Mathe-Lochkarten (kurze Rückseite: Bild → Merksatz → Beispiele → Fehler):
# assets/bilder/mathe/*.svg und die Texte mathe.<bild>.<n> in data/bilder/<sprache>.json.
# Aufruf: python3 tools/bilder/mathe.py   (Regeln und Werkzeuge: tools/bilder/zeichnen.py)
import zeichnen as Z
from zeichnen import text, zeichen, TEXT, ROSE, BLUE, BLUE_HELL, OK, ORANGE_T


def apfel(cx, cy, r=15):
    return (f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{ROSE}"/>\n'
            f'  <path d="M{cx} {cy - r + 2} Q{cx + 2} {cy - r - 6} {cx + 7} {cy - r - 8}" fill="none" stroke="{OK}" stroke-width="2.5" stroke-linecap="round"/>\n')


def milch(x, y, w=20, h=40):
    """Milchtüte mit Giebel, oben links bei (x, y)."""
    g = 8
    return f'  <path d="M{x} {y + g} L{x + w / 2} {y} L{x + w} {y + g} V{y + h} H{x} Z" fill="{BLUE}"/>\n'


def viererpack(x, y):
    """Vier Milchtüten in einer Packung; 116 × 62."""
    s = f'  <rect x="{x}" y="{y}" width="116" height="62" rx="10" fill="{BLUE_HELL}" stroke="{BLUE}" stroke-width="2"/>\n'
    for k in range(4):
        s += milch(x + 11 + k * 25, y + 12)
    return s


def punkt_vor_strich():
    # a + b · c: a Äpfel plus b Packungen mit je c Milchtüten. Die Packungen gehören zusammen (unsichtbare Klammer
    # um b · c) und werden zuerst gezählt. Beschriftung nur mit den Buchstaben der Vorderseite, keine Zahlen.
    y = 62
    b = apfel(34, y) + apfel(72, y)
    b += zeichen(108, y, "+", TEXT, 30)
    b += f'  <rect x="128" y="22" width="262" height="82" rx="14" fill="none" stroke="{ORANGE_T}" stroke-width="2.5" stroke-dasharray="7 5"/>\n'
    b += viererpack(138, 31) + viererpack(264, 31)
    b += text(53, 138, "a", TEXT, 30, 500, kursiv=True)
    b += text(259, 138, "b · c", ORANGE_T, 30, 500, kursiv=True)
    Z.svg("punkt-vor-strich.svg", 400, 146, b)


if __name__ == "__main__":
    Z.ausfuehren("mathe", [punkt_vor_strich])
