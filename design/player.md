# Erklär-Player

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md), [schritte.md](schritte.md).
Beschreibt: `css/engine/explainer.css`.
**Inhalte:** Schritte und Titel in `data/explain/<id>.json`, Texte unter `<fach>.erklaerung.<id>.…`; die Bühne (was gezeichnet wird und wie es sich bewegt) ist Code in `js/explain/<id>.js`. Welche Erklärung zu welchem Modul gehört: `data/catalog.json` (`explain`). Aufbau: `docs/architektur.md`, „Sprachen“.

- **Player:** `js/engine/explainer.js` + `css/engine/explainer.css` (Dialog, Navigation, Erzähler, Deep-Links). Er legt `#explOverlay` selbst an. Welche Erklärungen eine Seite lädt, steht im Katalog (`explain: [...]`). Geöffnet wird er über `.sfs-knopf`, `.sfs-zeile` oder `data-explain`.
- **Dialog** `.dialog.expl-dialog.accent-<x>`: 900 px (mit `breit: true` 1180 px, Klasse `expl-dialog--breit`, zurzeit die vier aus Chemie).

**PC**
```
┌───────────────────────────────────────────────────────────────┐
│ Addieren und Subtrahieren  Erst gleiche Nenner …          [×] │
│ ┌─────────────────────────────────┐ ┌───────────────────────┐ │
│ │                                 │ │ (Fig) SCHRITT 1 VON 5 │ │
│ │                                 │ │       Die Idee        │ │
│ │            Bühne                │ │ ┌───────────────────┐ │ │
│ │            (SVG)                │ │ │ 1 Bei gleichem …  │ │ │
│ │                                 │ │ └───────────────────┘ │ │
│ │                                 │ │ ┌───────────────────┐ │ │
│ │                                 │ │ │ ! Merkkasten      │ │ │
│ │                                 │ │ └───────────────────┘ │ │
│ │                                 │ │ ───────────────────── │ │
│ │                                 │ │ [←Zurück][↻][Weiter→] │ │
│ └─────────────────────────────────┘ └───────────────────────┘ │
└───────────────────────────────────────────────────────────────┘
```
**Handy** (Hochformat bis 860 px und alles bis 560 px)
```
┌──────────────────────────────┐
│ Erweitern und Kürzen     [×] │
│ ┌──────────────────────────┐ │
│ │      Bühne (SVG)         │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ (Fig) SCHRITT 1 VON 3    │ │
│ │       Die Idee           │ │
│ │ ┌──────────────────────┐ │ │
│ │ │ 1 Zähler und Nenner …│ │ │
│ │ └──────────────────────┘ │ │
│ │ ──────────────────────── │ │
│ │ [← Zurück] [↻] [Weiter→] │ │   ← ohne Punkte (Textkarte < 400 px)
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
```
div.dialog.expl-dialog                   Spalte
  header.expl-dialog__head               Zeile    ← Titelzeile
    div.expl-dialog__titel               Zeile mit Umbruch, Grundlinie, füllt den Rest
      h2.expl-dialog__title
      span.muted  (Untertitel)           fällt weg im schmalen Player (eigene Grenze, auch 601–860 px Hochformat)
    button.close                         rechts außen
  div.expl                               Raster (Spalten Bühne 1.35 Teile | Textkarte 1 Teil, mindestens 300 px; eine Zeile `minmax(0, 1fr)`; Bühne und Textkarte `min-height: 0`)
                                         breit: `flex: 1 1 auto` (der Dialog hat keine feste Höhe; die höhere Spalte gibt sie vor, Bühne oder Textkarte, höchstens bis `--fenster-hoehe`) · schmal: füllt den Rest
                                         Player schmal: Raster (eine Spalte; Zeilen auto 1fr: Bühne oben, Textkarte darunter)
    div.expl-stage                       Zeile, mittig
      svg                                volle Breite; Höhe aus dem Seitenverhältnis seiner `viewBox` (meist 600 × 340)
    div.expl-card                        Textkarte: Aufbau und Werte in [Schritte](schritte.md)
```
Im Player heißen die Spalten „breit“ und „schmal“: Er schaltet nach seinen eigenen Grenzen um, nicht bei 600 px.

| Klasse | Variable | wirkt auf | breit | schmal (eigene Grenzen des Players, unten) |
|---|---|---|---|---|
| `.expl-dialog__title` | `--player-titel` | font-size (Gewicht 800) | `--fs-2xl` | wie breit |
| `.expl-dialog__head .muted` | `--player-unter` | font-size | `--fs-sm` | – |
| `.expl-dialog__head .muted` | `--player-unter-farbe` | color | `--text-muted` | – |
| `.expl` | `--spalten` | grid-template-columns | 1.35fr minmax(300px, 1fr) (bis 1100 px: 1fr minmax(300px, 1fr)) | 1fr |
| `.expl-stage` | `--buehne-flaeche` | background | `--surface-sunken` | wie breit |
| `.expl-stage` | `--buehne-rand` | border | 1px solid `--border` | wie breit |
| `.expl-stage` | `--buehne-radius` | border-radius | `--r-lg` | wie breit |
| `.expl-stage` | `--buehne-hoehe` | max-height des SVG | none | 34dvh; Hochformat-Bühne (`.expl-stage--hoch`) 44dvh; niedriges Handy mit Hochformat-Bühne 38dvh |
| `.expl-dialog` | `--mark` | Farbe für `<b>` im Erklärtext (Variable der Bühnen-Farben) | #a14a07 | wie breit |
| `.expl-dialog` | `--dialog-hoehe` | height | auto | 100dvh − 2 × Rand Overlay |

Bühne und Textkarte sind gleich hoch. Ist die Textkarte höher als die Bühne, wird der Player so hoch wie die Textkarte; erst wenn er an `--fenster-hoehe` stößt, scrollt `.expl-steps`. Ist die Textkarte schmaler als 400 px, fallen nur die Punkte weg und die Knöpfe werden seitlich schmaler; die Beschriftung bleibt.

- **Grenzen** (eigene, nur im Player):
  - `(max-width: 1100px)`: Spalten `1fr minmax(300px, 1fr)` (gleich breit, die Textspalte mindestens 300 px).
  - `(max-width: 860px) and (orientation: portrait), (max-width: 560px)`: eine Spalte (Bühne oben, höchstens 34 % der Bildschirmhöhe, Hochformat-Bühne 44 %), Dialog volle Breite und Bildschirmhöhe minus Overlay-Rand, Rand: Dialog (Handy), Untertitel aus.
  - `(max-width: 600px) and (max-height: 760px)`: Hochformat-Bühne 38 %.
  - `@container (max-width: 400px)` auf der Textkarte, nur im Player (`.expl-dialog .expl-nav`, nicht im Lösungsweg): Punkte aus, Knöpfe seitlich schmaler, Beschriftung bleibt.
- **Eine Erklärung = eine Datei** `js/explain/<id>.js`: `register(id, { accent, next, werkzeug, breit, prepare, scenes: [{ run }] })`. Texte in `i18n/<sprache>.json` unter `<fach>.erklaerung.<id>.…`; `data/explain/<id>.json` verweist nur darauf, im Code nur `D.t("key")`. `werkzeug` erweitert den Werkzeugkasten (z. B. `chemieWerkzeug` aus `js/chemie/zeichnen.js`).
- **Szene:** im Code `{ run: async function (D) { … } }`, in der Textdatei `{ title, text }`. `text` ist kurzes HTML (2–4 Absätze, Merkhilfe als `<p class="hint">`). Schritte als Kärtchen: `<ol class="schritte schritte--karten"><li>…</li></ol>`, Merkhilfe als `<p class="hint">` (Aufbau und Aussehen: [Schritte](schritte.md)). Fett ohne Farbe mit `<strong>`; Wörter in der Farbe einer Rechnung mit `<b class="st-…">`.
- `run` zeichnet in das SVG (`viewBox 0 0 600 340`) mit dem Werkzeugkasten `D`: `el`, `txt`, `tween`, `wait`, `fadeIn`, `makeAtom`/`buildAtom`/`showAll`/`markOuter`, `miniTable` (`mark(fn, "row"|"col"|"on"|"hot"|"dim")`), `sparkle`, `cheer`/`calm`, `t`. Alle Animationen über `D.tween`/`D.wait`, damit der Player sie beim Blättern abbrechen kann.
- **Handy-Fassung im Hochformat:** jede Erklärung hat `handy: { viewBox: "0 0 260 270", scenes }` (gleich viele Szenen). Auf dem Handy (bis 600 px, `HANDY` aus `js/core/handy.js`, nicht die eigene Grenze des Players) setzt der Player diese viewBox und `expl-stage--hoch`. Die Szenen werden einmal geschrieben (`szenen(M)`), Lage und Größe kommen aus einem **Maßblatt** je Bühne (`PC`, `HANDY`). Schrift nie verkleinern, sondern umstellen (untereinander statt nebeneinander, Beschriftung unter das Bild, lange Sätze zweizeilig); Zeichnungen dürfen kleiner werden. Größen nur für die Handy-Bühne stehen in `explainer.css` unter `.expl-stage.expl-stage--hoch …`. Der PC bleibt pixelgleich.
- **Beschriftungen auf der PC-Bühne** (`.note`, `.count`, `.formula-tag`, `.col-head`, Uhr/Strecke): schwarz und 20 px. Ausgenommen: farbige Beschriftungen mit Bedeutung, Flächentexte `.area-text`, `breit`-Erklärungen und die Handy-Bühne.
- **Brüche** (`js/explain/bruch-rechnung.js`): Rechnungen als Zeilen aus `br(zähler, nenner)`, ausgerichtet am ersten „=“. Ab Zeile 2 ist alles grau (`.aus`), nur das Wichtige farbig: grün Zähler, lila Nenner/Hauptnenner, blau Erweitern/Kürzen, gelb Kehrwert bzw. „irgendein“ Wert, rot Klammer (Farben `--st-…` im Player). Nie lila und blau im selben Bruch.
- **Keine Farben im Zeichencode.** Füllungen und Linien kommen aus Klassen in `explainer.css` (`.frame`, `.guide`, `.area-a2`, …), Farben als Variablen oben im `.expl-dialog`-Block. Atome färbt `makeAtom(x, y, { tone })` (Stoffgruppe oder `green`/`rose`/`purple`/`blue` → Klasse `tone-…`). `text-anchor` setzen die Klassen; andere Ausrichtung über `.text-start`/`.text-end`. Zur Laufzeit berechnete Schriftgrößen: `--fs` bei `.num-step`/`.num-result`, sonst das Attribut `font-size`.
- Lernweg auf der Periodensystem-Seite: Stoffgruppen → Periodensystem lesen → Lewis-Schreibweise → Oktettregel.
