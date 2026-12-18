# Quiz

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md), [lernfenster.md](lernfenster.md).
Beschreibt: `css/engine/quiz.css`.
**Inhalte:** `data/content/<fach>/<stufe>/<thema>/quiz.json`, Texte unter `<fach>.<thema>.quiz.…`. Oberfläche: `quiz.…`. Aufbau der Datei: `docs/architektur.md`, „Inhalte“.

## Quiz (`css/engine/quiz.css`, `js/engine/quiz.js`)

**PC**
```
┌──────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ──────────────────────────────────── │
│               5⁶ / 5²                │
│             Was tust du?             │
│ ┌──────────────────────────────────┐ │
│ │ Exponenten subtrahieren        ✓ │ │  ← richtig
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ Exponenten addieren            ✗ │ │  ← gewählt, falsch
│ └──────────────────────────────────┘ │
│                                      │
│             ( Weiter → )             │
└──────────────────────────────────────┘
```
**Handy**
```
┌────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ────────────────────────── │
│          √(16/81)          │
│ Was tust du?               │
│ ┌────────────────────────┐ │
│ │ (A) Durch 2 teilen   ✗ │ │  ← gewählt, falsch
│ └────────────────────────┘ │
│ ┌────────────────────────┐ │
│ │ (B) Wurzel ziehen    ✓ │ │  ← richtig
│ └────────────────────────┘ │
│                            │
│                       (›)  │
└────────────────────────────┘
```
```
div.paper.qz-stage
  span.paper__band
  span.paper__linie
  div.paper__inhalt                      Spalte, füllt den Rest
    div.qz-term                          Text mittig
    p.qz-q                               Text mittig (Handy: links)
    div.qz-opts                          Spalte
      button.wahl.qz-opt  (je Antwort)   Zeile
        span.qz-opt__buchstabe           nur Handy: A, B, C, D · Zeile, mittig
        span.qz-opt__text                füllt den Rest
        svg.qz-opt__mark                 nur nach dem Auflösen und nur an `--ok` (✓) und `--no` (✗); vorher fehlt es ganz, hält keinen Platz frei
    div.qz-foot                          Zeile, unten angeschlagen (PC: mittig); hält den Platz des Knopfs frei
      button.qz-next.lern-rund[hidden]   bis zur falschen Antwort [hidden] · Handy: rechts außen
        span.qz-next__text               nur PC: „Weiter →“ (letzte Frage: „Ergebnis“)
        span.lern-rund__ico              nur Handy
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.qz-term` | `--term-groesse` | font-size | 1.8em | wie PC |
| `.qz-term` | `--term-farbe` | color | `--text-strong` | wie PC |
| `.qz-q` | `--frage-groesse` | font-size (Gewicht 600) | `--fs-xl` | wie PC |
| `.qz-q` | `--frage-zeile` | line-height | 1.4 | 1.35 |
| `.qz-q` | `--frage-farbe` | color | `--text-strong` | wie PC |
| `.qz-q` | `--frage-text` | text-align | center | left |
| `.qz-opt` | `--antwort-groesse` | font-size (Gewicht 600) | `--fs-md` | wie PC |
| `.qz-opt` | `--antwort-farbe` | color | `--text` | wie PC |
| `.qz-opt__buchstabe` | `--buchstabe` | width und height, Kreis | – | 30px |
| `.qz-opt__buchstabe` | `--buchstabe-flaeche` | background | – | Akzent 18 % |
| `.qz-opt__buchstabe` | `--buchstabe-schrift` | color, font-size `--fs-sm` (Gewicht 800) | – | `--accent-text` |
| `.qz-opt--ok` | `--wahl-rand` | | 2px solid `--success` | wie PC |
| `.qz-opt--ok` | `--wahl-rand-farbe` | | `--success` | wie PC |
| `.qz-opt--ok` | `--wahl-flaeche` | | `--success` 10 % | wie PC |
| `.qz-opt--ok .qz-opt__mark` | `--mark-farbe` | color | `--success-text` | wie PC |
| `.qz-opt--ok .qz-opt__buchstabe` | `--buchstabe-flaeche` | | – | `--success` |
| `.qz-opt--ok .qz-opt__buchstabe` | `--buchstabe-schrift` | | – | `--success-text` |
| `.qz-opt--no` | `--wahl-rand` | | 2px solid `--neutral` 55 % | wie PC |
| `.qz-opt--no` | `--wahl-rand-farbe` | | `--neutral` 55 % | wie PC |
| `.qz-opt--no` | `--antwort-farbe` | | `--text-muted` | wie PC |
| `.qz-opt--no .qz-opt__mark` | `--mark-farbe` | | `--danger-text` | wie PC |
| `.qz-opt.qz-opt--dim` | `--wahl-deckkraft` | (nach der Antwort: nicht gewählt, nicht richtig; steht in der CSS nach `.qz-opt:disabled`, damit es gewinnt) | 0.45 | wie PC |
| `.qz-foot` | `--foot-hoehe` | min-height (Platz für `.qz-next`) | `--bedienhoehe` | wie PC |
| `.qz-opt__mark` | `--mark-farbe` | color | currentColor | wie PC |
| `.qz-opt__mark` | `--mark-groesse` | width und height des SVG ✓/✗ (Strich, `currentColor`) | 20px | wie PC |
| `.qz-next` | `--next-flaeche` | background | `--accent` | – (Handy: `.lern-rund`) |
| `.qz-next` | `--next-schrift` | color (Gewicht 700) | `--on-accent` | – (Handy: `.lern-rund`) |
| `.qz-next` | `--next-breite` | width | auto | – (Handy: `.lern-rund`) |
| `.qz-next` | `--next-radius` | border-radius | `--r-pill` | – (Handy: `.lern-rund`) |
| `.qz-next` | `--next-rand` | border | none | – (Handy: `.lern-rund`) |
| `.qz-next` | `--next-hoehe` | min-height (seitlich Rand Knopf) | `--bedienhoehe` | – (Handy: `.lern-rund`) |
| `.qz-next` | `--next-groesse` | font-size | `--fs-md` | wie PC (am Handy ist der Text ausgeblendet, nur das Symbol steht da) |

`button.qz-next.lern-rund` trägt beide Klassen: die Regel von `.qz-next` liest immer die `--next-…`-Variablen, am Handy setzt der Handy-Teil jede davon als Verweis auf die Variable von `.lern-rund` (`--next-flaeche: var(--rund-flaeche)`, `--next-hoehe: var(--rund-groesse)` …) (dazu `rand-knopf` auf `rand-runder-knopf` und `qz-next-aussen: auto`).

`.qz-opt__mark` ist das SVG selbst. ✓ und ✗: `viewBox 0 0 24 24`, Strich 2.2, runde Enden, `currentColor`: ✓ `M5 12.5l4.5 4.5L19 7.5`, ✗ `M7 7l10 10M17 7L7 17`.

**Verhalten**
- 10 Fragen je Runde; dieselbe Frage oder derselbe Term kommt in einer Runde nicht zweimal.
- Nach dem Antippen sind alle Antworten gesperrt. Gewählte und richtige Antwort bleiben voll sichtbar, alle anderen bekommen `.qz-opt--dim`.
- **Kein Rückmeldungs-Satz, keine Erklärung.**
- Nach einer richtigen Antwort geht es von selbst weiter (PC 0,9 s, Handy 1,3 s). Nach einer falschen verliert `.qz-next` sein `hidden`. `.qz-foot` hält den Platz frei, damit nichts springt.
