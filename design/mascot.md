# Maskottchen

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: Größen und Ebene der Figuren (`css/values/mascot.css`), Lage am Handy (`css/base.css`), `lib/hamster/`, `lib/nacho/`.
**Werte:** `css/values/mascot.css`.
**Inhalte:** Tipps aus `data/content/<subject>/<level>/<topic>/tips.json` (Startseite: `data/content/start/tips.json`), Texte unter `<subject>.<topic>.tip.…` bzw. `start.tips.…`; Ergebnis und Begrüßung: `mascot.…`, `welcome.…`. Aufbau der Datei: [data.md](data.md#tipps).

Fertige Bausteine, alle mit derselben Schnittstelle: Hamster (`lib/hamster/`), Katze Nacho (`lib/nacho/`), Fisch (`lib/fish/`), Schildkröte (`lib/turtle/`). Jede Figur hat ihre eigene Begrüßung (`mascot.greeting.<type>`). Welche Figur erscheint und wie sie heißt, steht im Profil (`mascot.type`, `name`); `js/core/mascot.js` lädt sie. **Ohne Namen im Profil** heißt die Figur wie ihre Art (`mascot.name.<type>`; de: „Hamster“, „Nacho“, „Fisch“, „Schildkröte“; en: „Hamster“, „Nacho“, „Fish“, „Turtle“); dieser Name steht dann überall, wo `{name}` vorkommt (Begrüßung, `mascot.open`, `mascot.tipTitle`). Es gibt keine zweite Fassung der Texte ohne Namen. **Titel an die Figur:** Bei Begrüßung und Tipp bekommt die Figur als Titel nur den Namen, ohne Doppelpunkt (`mascot.tipTitle` = „{name}“); den Trenner zum Text setzt das Modul selbst (sichtbar und für Vorleseprogramme). Die Module werden nicht hier geändert; ihre Farben stehen im Modul. Generierte Bilder dienen nur als Vorlage, nie als Grafik.

**Größen und Ebene** (`css/values/mascot.css`, an `:root`):

| Variable | Wert | wofür |
|---|---|---|
| `--mascot-size` | 150px | Figur im Ergebnis |
| `--mascot-tip-size` | 120px; Handy 76px, Startseite am Handy (`.page--start`) 96px | Tipp-Maskottchen |
| `--mascot-z` | `--z-float` | Ebene |
| `--mascot-label-color` | `--text` | Stimmungs-Schrift |

Wer eine Größe ändern will, setzt `--mascot-size` am Container. Die Module lesen eigene Variablen; diese werden **an den Elementen der Figur** auf die allgemeinen gelegt (`.hamster-wrap, .hamster-stage, .hamster-tip { --hamster-size: var(--mascot-size); … }`, ebenso für die anderen Figuren), nie am `body` oder `:root`. Nur so kommt ein `--mascot-size` an, das weiter unten (Erzähler, Spiel, Willkommensseite) gesetzt wird.

| Variable des Moduls (Hamster) | gelegt auf |
|---|---|
| `--hamster-size` | `--mascot-size` |
| `--hamster-tip-size` | `--mascot-tip-size` |
| `--hamster-z` | `--mascot-z` |
| `--hamster-label-color` | `--mascot-label-color` |

- **Tipp-Maskottchen** auf jeder Lernseite (Typ `tips` im Katalog) und auf der Startseite mit Profil (`js/pages/start.js`; nicht auf der Willkommensseite ohne `id`; auf allen Seiten letztes Kind des `body`; die Startseite hält keinen Platz dafür frei); nicht auf der Fachseite:
  - PC: fest **unten links** (8 px vom Rand, auf der Unterkante), 120 px. Fisch und Schildkröte schauen nach rechts.
  - Handy: fest **unten rechts** (6 px vom Rand), direkt über der Leiste (`--mascot-tip-bottom` = Höhe der Leiste), 76 px; auf der Startseite 96 px.
  - 4–7 kurze Tipps zum Thema, Du-Form, je höchstens zwei Sätze; die Begrüßung kommt einmal pro Sitzung.
  - Auf dem Handy macht es Pause während einer Quiz- oder Übungsrunde, eines Spiels und bei offener Leiste im Periodensystem. Am PC liegen Dialoge darüber.
- **Aufbau** (fertiger Baustein, `lib/hamster/hamster.css`): `div.hamster-tip` (fest, Breite und Höhe = Figurgröße) > `button.hamster-tip__hamster` (füllt die Fläche) + `div.hamster-tip__bubble` (liegt über). Lage der Blase, gemessen an der Figurgröße G: PC links 0.86 · G, unten 0.45 · G (rechts neben der Figur, etwas erhöht); Handy (bis 600 px, `css/base.css`): Figur unten rechts, Blase rechts 4 px, unten 0.98 · G (über der Figur), höchstens 100vw − 32 px, Radius 16 rundum, Zipfel unten rechts (26 px vom rechten Rand).
- **Tipp-Blase** (fertiger Baustein aus dem Modul, Nacho und Hamster gleich; eigene Größen und Abstände): Fläche `#fffdf7`, Radius 16 16 16 6, Schatten weich, höchstens 300 px, Rand 12 px oben, 16 px seitlich. Spalte: Eyebrow mit dem Namen („DON NACHO:“, 0.72rem 800, Großbuchstaben, amber `#d97706`), darunter (3 px) der Tipp (0.95rem), darunter der Knopf „Noch ein Tipp“ (gelbe Pille `#fbbf24`, Schrift `#0f172a` 0.82rem 700). × oben rechts (1.3rem, grau). PC: rechts neben der Figur, Zipfel links unten. Handy: über der Figur, rechtsbündig, breit, Zipfel unten rechts. Die Blase darf kurz etwas überdecken.
- **Ergebnis** nach jedem Quiz und jeder Übungsrunde: `session.mascot.showResult(container, punkte, gesamt)`. Unter der Figur die Stimmung (1.15rem 800): unter 50 % „Weiter üben!“, ab 50 % „Schon gut!“, ab 80 % „Super gemacht!“, 100 % „Perfekt!!!“ mit Konfetti.
- **Erzähler** im Erklär-Player, im Lösungsweg und auf dem Startschirm der Spiele: Figur ohne Blase in einem Behälter der Seite, Größe aus deren Tabellen (`--narrator`, `.game-mascot`).
- Figuren im Spiel selbst (Sprecher mit Blase `createSpeaker`, Spielfigur `createRunner`) gehören zum Spiel und stehen nicht hier.
- Scroll-Seiten haben unten Platz für die Figur (`space-bottom`, [Themenseite](topic-page.md)), damit sie nichts dauerhaft verdeckt.

## Wo welche Figur was tut

Alle Aufrufe über `session.mascot` (`js/core/mascot.js`); die Figur kommt aus dem Profil.

| Ort | Aufruf | Bewegungen und Stimmungen |
|---|---|---|
| Lernseite und Startseite, unten | `showTips(tipps)` | ruhig, lugt hervor; beim Antippen hüpft sie hoch und zeigt die Blase; Begrüßung einmal pro Sitzung (alles im Modul) |
| Ergebnis von Quiz und Übung | `showResult(behälter, punkte, gesamt)` | Stimmung nach Punkten: `sad` unter 50 %, `ok` ab 50 %, `great` ab 80 %, `perfect` bei 100 % mit Konfetti; Text darunter `mascot.result.<mood>` |
| Erklär-Player, Textkarte | `createNarrator(behälter)` | `talk` bei jedem Schrittwechsel, nach 2,6 s `calm` (ruhig, schaut sich um: Schleife aus `idleCalm` und `idleLook`; bricht einen laufenden Sprechen-Timer ab); `cheer` (Freudensprung: Clip `tipHop`, einmal), wenn die Szene es auslöst (`D.cheer()`), `calm` ebenso (`D.calm()`) |
| Lösungsweg der Übung | `createNarrator(behälter)` beim Öffnen des Lösungswegs | `talk` bei jedem Schrittwechsel, nach 2,6 s `calm`; kein `cheer` |
| Startschirm eines Spiels | `createNarrator(behälter)` | nur `calm` |
| Willkommensseite (ohne `id`), auf der Blattkante | alle vier Figuren, je `loadFigure(typ)` und `create(behälter, { clip: "idleCalm" })` | nur ruhig, kein Hüpfen |

Beim Schließen wird jede Figur mit `destroy()` entfernt.

## Werte der Tipp-Figur am Handy

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `:root` | `--mascot-tip-right` | right der Tipp-Figur | – | 6px |
| `:root` | `--mascot-bubble-right` | right der Blase | – | 4px |
| `body` | `--mascot-bubble-bottom` | bottom der Blase (an `body`, damit die Figurgröße der Startseite ankommt) | – | calc(0.98 * var(--mascot-tip-size)) |
| `:root` | `--mascot-bubble-width` | max-width der Blase | – | calc(100vw - 32px) |
| `:root` | `--mascot-bubble-radius` | border-radius der Blase | – | `--r-lg` |
| `:root` | `--mascot-tail-right` | right des Zipfels | – | 26px |
| `:root` | `--mascot-tail-size` | border-width des Zipfels (unten 0) | – | 10px |
| `:root` | `--mascot-tail-bottom` | bottom des Zipfels | – | calc(-1 * var(--mascot-tail-size)) |
