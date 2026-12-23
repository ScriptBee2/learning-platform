# Quiz

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [learning-window.md](learning-window.md).
Beschreibt: `css/engine/quiz.css`.
**Werte:** `css/values/quiz.css`.
**Inhalte:** `data/content/<subject>/<level>/<topic>/quiz.json`, Texte unter `<subject>.<topic>.quiz.…`. Oberfläche: `quiz.…`. Aufbau der Datei: [data.md](data.md#quiz).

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
  span.paper__line
  div.paper__content                      Spalte, füllt den Rest
    div.qz-term                          Text mittig
    p.qz-q                               Text mittig (Handy: links)
    div.qz-opts                          Spalte
      button.choice.qz-opt  (je Antwort)   Zeile
        span.qz-opt__letter           nur Handy: A, B, C, D · Zeile, mittig
        span.qz-opt__text                füllt den Rest
        svg.qz-opt__mark                 nur nach dem Auflösen und nur an `.qz-opt--ok` (✓) und `.qz-opt--no` (✗); vorher fehlt es ganz, hält keinen Platz frei
    div.qz-foot                          Zeile, unten angeschlagen (PC: mittig); hält den Platz des Knopfs frei
      button.qz-next.learn-round[hidden]   bis zur falschen Antwort [hidden] · Handy: rechts außen
        span.qz-next__text               nur PC: „Weiter →“ (letzte Frage: „Ergebnis“)
        span.learn-round__ico              nur Handy
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.qz-term` | `--term-size` | font-size | 1.8em | wie PC |
| `.qz-term` | `--term-color` | color | `--text-strong` | wie PC |
| `.qz-q` | `--question-size` | font-size (Gewicht 600) | `--fs-xl` | wie PC |
| `.qz-q` | `--question-row` | line-height | 1.4 | 1.35 |
| `.qz-q` | `--question-color` | color | `--text-strong` | wie PC |
| `.qz-q` | `--question-text` | text-align | center | left |
| `.qz-opt` | `--answer-size` | font-size (Gewicht 600) | `--fs-md` | wie PC |
| `.qz-opt` | `--answer-color` | color | `--text` | wie PC |
| `.qz-opt__letter` | `--letter` | width und height, Kreis | – | 30px |
| `.qz-opt__letter` | `--letter-fill` | background | – | Akzent 18 % |
| `.qz-opt__letter` | `--letter-font` | color (Größe `--fs-sm` und Gewicht 800 stehen fest in der Regel) | – | `--accent-text` |
| `.qz-opt--ok` | `--choice-border` | | 2px solid `--success` | wie PC |
| `.qz-opt--ok` | `--choice-border-color` | | `--success` | wie PC |
| `.qz-opt--ok` | `--choice-fill` | | `--success` 10 % | wie PC |
| `.qz-opt--ok .qz-opt__mark` | `--mark-color` | color | `--success-text` | wie PC |
| `.qz-opt--ok .qz-opt__letter` | `--letter-fill` | | – | `--success` |
| `.qz-opt--ok .qz-opt__letter` | `--letter-font` | | – | `--success-text` |
| `.qz-opt--no` | `--choice-border` | | 2px solid `--neutral` 55 % | wie PC |
| `.qz-opt--no` | `--choice-border-color` | | `--neutral` 55 % | wie PC |
| `.qz-opt--no` | `--answer-color` | | `--text-muted` | wie PC |
| `.qz-opt--no .qz-opt__mark` | `--mark-color` | | `--danger-text` | wie PC |
| `.qz-opt.qz-opt--dim` | `--choice-opacity` | (nach der Antwort: nicht gewählt, nicht richtig; steht in der CSS nach `.qz-opt:disabled`, damit es gewinnt) | 0.45 | wie PC |
| `.qz-foot` | `--foot-height` | min-height (Platz für `.qz-next`) | `--control-height` | wie PC |
| `.qz-opt__mark` | `--mark-color` | color | currentColor | wie PC |
| `.qz-opt__mark` | `--mark-size` | width und height des SVG ✓/✗ (Strich, `currentColor`) | 20px | wie PC |
| `.qz-next` | `--next-fill` | background | `--accent` | `--round-fill` (von `.learn-round`) |
| `.qz-next` | `--next-font` | color (Gewicht 700) | `--on-accent` | `--round-font` (von `.learn-round`) |
| `.qz-next` | `--next-width` | width | auto | `--round-size` (von `.learn-round`) |
| `.qz-next` | `--next-radius` | border-radius | `--r-pill` | `--round-radius` (von `.learn-round`) |
| `.qz-next` | `--next-border` | border | none | `--round-border` (von `.learn-round`) |
| `.qz-next` | `--next-height` | min-height (seitlich Rand Knopf) | `--control-height` | `--round-size` (von `.learn-round`) |
| `.qz-next` | `--next-size` | font-size | `--fs-md` | wie PC (am Handy ist der Text ausgeblendet, nur das Symbol steht da) |

`button.qz-next.learn-round` trägt beide Klassen: die Regel von `.qz-next` liest immer die `--next-…`-Variablen, am Handy setzt der Handy-Teil jede davon als Verweis auf die Variable von `.learn-round` (`--next-fill: var(--round-fill)`, `--next-height: var(--round-size)` …) (dazu `pad-button` auf `pad-round-button` und `qz-next-outer: auto`).

`.qz-opt__mark` ist das SVG selbst. ✓ und ✗: `viewBox 0 0 24 24`, Strich 2.2, runde Enden, `currentColor`: ✓ `M5 12.5l4.5 4.5L19 7.5`, ✗ `M7 7l10 10M17 7L7 17`.

**Verhalten**
- Bis zu 10 Fragen je Runde (`ROUND`); Wiederholungs-Schutz siehe [Richtige Antwort und Reihenfolge](#richtige-antwort-und-reihenfolge-a-fixed).
- Nach dem Antippen sind alle Antworten gesperrt. Gewählte und richtige Antwort bleiben voll sichtbar, alle anderen bekommen `.qz-opt--dim`.
- **Kein Rückmeldungs-Satz, keine Erklärung.**
- Nach einer richtigen Antwort geht es von selbst weiter (PC 0,9 s, Handy 1,3 s). Nach einer falschen verliert `.qz-next` sein `hidden`. `.qz-foot` hält den Platz frei, damit nichts springt.

## Richtige Antwort und Reihenfolge (`a`, `fixed`)

- Die richtige Antwort ist `options[a]`; ohne `a` die erste (`options[0]`). Angezeigt werden die Antworten gemischt; mit `fixed: true` bleibt die Reihenfolge der Daten (z. B. Ionen-, Atom-, Metallbindung immer in dieser Reihenfolge; Ja vor Nein). `fixed` ohne `a`: feste Reihenfolge, die erste ist richtig. `a` ohne `fixed`: gemischt, richtig bleibt die Antwort, die in den Daten an Stelle `a` steht.
- Die richtige Antwort erkennt der Code nur am Knopf (`data-right`), nicht an der Stelle auf dem Schirm.
- Wiederholungs-Schutz einer Runde: Dieselbe Kombination aus Frage und erster Antwort der Daten (`question` + `options[0]`) oder derselbe Term kommt nicht zweimal.

## Weitere Werte

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.qz-opt__mark` | `--mark-stroke` | stroke-width | 2.2 | wie PC |
