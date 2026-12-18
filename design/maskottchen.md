# Maskottchen

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: `css/base.css` (Größen, Ebene), `lib/hamster/`, `lib/nacho/`.
**Inhalte:** Tipps aus `data/content/<fach>/<stufe>/<thema>/tipps.json` (Startseite: `data/content/start/tipps.json`), Texte unter `<fach>.<thema>.tipp.…` bzw. `start.tipps.…`; Ergebnis und Begrüßung: `mascot.…`, `welcome.…`. Aufbau der Datei: `docs/architektur.md`, „Inhalte“.

Fertige Bausteine, alle mit derselben Schnittstelle: Hamster (`lib/hamster/`), Katze Nacho (`lib/nacho/`), Fisch (`lib/fisch/`), Schildkröte (`lib/schildkroete/`). Jede Figur hat ihre eigene Begrüßung (`mascot.greeting.<typ>`). Welche Figur erscheint und wie sie heißt, steht im Profil (`maskottchen.typ`, `name`); `js/core/mascot.js` lädt sie. Die Module werden nicht hier geändert; ihre Farben stehen im Modul. Generierte Bilder dienen nur als Vorlage, nie als Grafik.

**Größen und Ebene** (`css/base.css`): `--mascot-size` 150 px (Ergebnis), `--mascot-tip-size` 120 px (Tipp-Maskottchen am PC), `--mascot-z` = `--z-float`, Stimmungs-Schrift `--mascot-label-color` (= `--text`). Wer eine Größe ändern will, setzt `--mascot-size` am Container.

- **Tipp-Maskottchen** auf jeder Lernseite (Typ `tipps` im Katalog, eigene Seiten rufen `session.mascot.showTips(…)`) und auf der Startseite (`js/page/start.js`; auf allen Seiten letztes Kind des `body`; die Startseite hält keinen Platz dafür frei); nicht auf der Fachseite:
  - PC: fest **unten links** (8 px vom Rand, auf der Unterkante), 120 px. Fisch und Schildkröte schauen nach rechts.
  - Handy: fest **unten rechts** (6 px vom Rand), direkt über der Leiste (`--mascot-tip-unten` = Höhe der Leiste), 76 px; auf der Startseite 96 px.
  - 4–7 kurze Tipps zum Thema, Du-Form, je höchstens zwei Sätze; die Begrüßung kommt einmal pro Sitzung.
  - Auf dem Handy macht es Pause während einer Quiz- oder Übungsrunde, eines Spiels und bei offener Leiste im Periodensystem. Am PC liegen Dialoge darüber.
- **Aufbau** (fertiger Baustein, `lib/hamster/hamster.css`): `div.hamster-tip` (fest, Breite und Höhe = Figurgröße) > `button.hamster-tip__hamster` (füllt die Fläche) + `div.hamster-tip__bubble` (liegt über). Lage der Blase, gemessen an der Figurgröße G: PC links 0.86 · G, unten 0.45 · G (rechts neben der Figur, etwas erhöht); Handy (bis 600 px, `css/base.css`): Figur unten rechts, Blase rechts 4 px, unten 0.98 · G (über der Figur), höchstens 100vw − 32 px, Radius 16 rundum, Zipfel unten rechts (26 px vom rechten Rand).
- **Tipp-Blase** (fertiger Baustein aus dem Modul, Nacho und Hamster gleich; eigene Größen und Abstände): Fläche `#fffdf7`, Radius 16 16 16 6, Schatten weich, höchstens 300 px, Rand 12 px oben, 16 px seitlich. Spalte: Eyebrow mit dem Namen („DON NACHO:“, 0.72rem 800, Großbuchstaben, amber `#d97706`), darunter (3 px) der Tipp (0.95rem), darunter der Knopf „Noch ein Tipp“ (gelbe Pille `#fbbf24`, Schrift `#0f172a` 0.82rem 700). × oben rechts (1.3rem, grau). PC: rechts neben der Figur, Zipfel links unten. Handy: über der Figur, rechtsbündig, breit, Zipfel unten rechts. Die Blase darf kurz etwas überdecken.
- **Ergebnis** nach jedem Quiz und jeder Übungsrunde: `session.mascot.showResult(container, punkte, gesamt)`. Unter der Figur die Stimmung (1.15rem 800): unter 50 % „Weiter üben!“, ab 50 % „Schon gut!“, ab 80 % „Super gemacht!“, 100 % „Perfekt!!!“ mit Konfetti.
- **Erzähler** im Erklär-Player, im Lösungsweg und auf dem Startschirm der Spiele: Figur ohne Blase in einem Behälter der Seite, Größe aus deren Tabellen (`--erzaehler`, `.spiel-mascot`).
- Figuren im Spiel selbst (Sprecher mit Blase `createSpeaker`, Spielfigur `createRunner`) gehören zum Spiel und stehen nicht hier.
- Scroll-Seiten haben unten Platz für die Figur (`platz-unten`, [Themenseite](themenseite.md)), damit sie nichts dauerhaft verdeckt.

## Wo welche Figur was tut

Alle Aufrufe über `session.mascot` (`js/core/mascot.js`); die Figur kommt aus dem Profil.

| Ort | Aufruf | Bewegungen und Stimmungen |
|---|---|---|
| Lernseite und Startseite, unten | `showTips(tipps)` | ruhig, lugt hervor; beim Antippen hüpft sie hoch und zeigt die Blase; Begrüßung einmal pro Sitzung (alles im Modul) |
| Ergebnis von Quiz und Übung | `showResult(behälter, punkte, gesamt)` | Stimmung nach Punkten: `sad` unter 50 %, `ok` ab 50 %, `great` ab 80 %, `perfect` bei 100 % mit Konfetti; Text darunter `mascot.result.<stimmung>` |
| Erklär-Player, Textkarte | `createNarrator(behälter)` | `talk` bei jedem Schrittwechsel, nach 2,6 s `calm` (ruhig, schaut sich um); `cheer` (Freudensprung), wenn die Szene es auslöst (`D.cheer()`), `calm` ebenso (`D.calm()`) |
| Lösungsweg der Übung | `createNarrator(behälter)` beim Öffnen des Lösungswegs | `talk` bei jedem Schrittwechsel, nach 2,6 s `calm`; kein `cheer` |
| Startschirm eines Spiels | `createNarrator(behälter)` | nur `calm` |

Beim Schließen wird jede Figur mit `destroy()` entfernt.
