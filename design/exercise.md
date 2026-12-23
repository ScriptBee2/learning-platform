# Übung und Lösungsweg

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [learning-window.md](learning-window.md), [steps.md](steps.md), [mascot.md](mascot.md).
Beschreibt: `css/engine/exercises.css`.
**Werte:** `css/values/exercise.css`.
**Inhalte:** `data/content/<subject>/<level>/<topic>/exercises.json`, Texte unter `<subject>.<topic>.exercise.…`. Oberfläche: `exercises.…`. Aufbau der Datei: [data.md](data.md#übungen).

**Runde:** 8 Aufgaben je Runde (gibt es weniger, alle), zufällig aus der gewählten Stufe und dem gewählten Thema.

## Übung (`css/engine/exercises.css`, `js/engine/exercises.js`)

Farbe nach Stufe ([Akzentfarbe](../DESIGN.md#akzentfarbe)); die Klasse `accent-<x>` sitzt am `div.dialog.learn-window.exercise`, alles darin färbt mit (Titel, Pille, Punkte, Band, Knöpfe). **Kein Eingabefeld:** Das Kind rechnet auf Papier und vergleicht.

**Aufgabe, Handy** (in der Ansicht, zwischen Handy-Kopf und Leiste)
```
┌──────────────────────────────┐
│ ✎ Übungen (Einfach)          │  ← Lern-Titel mit Pille
│ ──────────────────────────── │
│ ●•••••••             Beenden │
│ ┌──────────────────────────┐ │
│ │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│ │  ← Band, darunter rote Linie
│ │ BERECHNE                 │ │  ← ohne Lead
│ │       (−12) : (−3)       │ │
│ │                          │ │
│ │ (   Ergebnis zeigen    ) │ │  ← Hauptknopf volle Breite, unten angeschlagen
│ │ 💡 Tipp        Weiter →  │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

**Aufgabe, PC** (Tipp und Ergebnis offen)
```
┌──────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ──────────────────────────────────── │
│        Alle Themen · Einfach         │
│ KÜRZE VOLLSTÄNDIG                    │
│               12/18                  │
│ ┃ Welche Zahl teilt beide?           │  ← Tipp-Kasten (gelb), nur der Tipp-Text
│                                      │
│ ┃              2/3                   │  ← Ergebnis-Kasten (grün)
│                                      │
│ (        Lösungsweg zeigen         ) │
│ 💡 Tipp                     Weiter → │
└──────────────────────────────────────┘
```
```
div.paper.exercise-stage
  span.paper__band
  span.paper__line
  div.paper__content                      Spalte, füllt den Rest
    p.exercise-lead                           nur PC, Text mittig: „Alle Themen · Einfach“
    p.eyebrow.exercise-type                   „BERECHNE“
    p.exercise-prompt                         Text mittig
    p.exercise-tip__body                     nur wenn offen
    div.exercise-tip__body.exercise-tip__body--result   nur wenn offen · Zeile, mittig
    div.exercise-actions                      Spalte, unten angeschlagen
      button.btn.btn--primary.btn--block.exercise-main   „Ergebnis zeigen“, dann „Lösungsweg zeigen“
      div.exercise-actions__row               Zeile, verteilt
        button.exercise-link.exercise-link--tip    „💡 Tipp“
        button.exercise-link.exercise-link--next   „Weiter →“, am Ende „Fertig ✓“
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.exercise-lead` | `--lead-size` | font-size | `--fs-sm` | – |
| `.exercise-lead` | `--lead-color` | color | `--text-muted` | – |
| `.exercise-type` | `--eyebrow-font` | | `--accent-text` | wie PC |
| `.exercise-prompt` | `--task-size` | font-size (Gewicht 700) | `--fs-2xl` | `--fs-xl` |
| `.exercise-prompt` | `--task-color` | color | `--text-strong` | wie PC |
| `.exercise-tip__body` | `--box-fill` | background | `--yellow` 10 % | wie PC |
| `.exercise-tip__body` | `--box-line` | border-left | 3px solid `--yellow` | wie PC |
| `.exercise-tip__body` | `--box-radius` | border-radius | 0 `--r-sm` `--r-sm` 0 | `--r-sm` |
| `.exercise-tip__body` | `--box-size` | font-size | `--fs-sm` | `--fs-md` |
| `.exercise-tip__body` | `--box-font` | color | `--text` | wie PC |
| `.exercise-tip__body` | `--prose-row` | | `--lh-relaxed` | wie PC |
| `.exercise-tip__body--result` | `--box-fill` | | `--green` 10 % | wie PC |
| `.exercise-tip__body--result` | `--box-line` | | 3px solid `--green` | wie PC |
| `.exercise-tip__body--result` | `--box-size` | | `--fs-lg` | 1.3rem |
| `.exercise-tip__body--result` | `--box-font` | | `--text-strong` | wie PC |
| `.exercise-main` | `--btn-fill` | | Akzent 30 % | `--accent` |
| `.exercise-main` | `--btn-font` | | `--accent-text` | `--on-accent` |
| `.exercise-main` | `--btn-radius` | | `--r-pill` | wie PC |
| `.exercise-main` | `--btn-border` | | 1px solid Akzent-Rand | none |

## Text-Aufgaben (Sprachen)

**Text-Aufgaben (`questionHtml`, `resultHtml`; Sprachen).** Hat eine Aufgabe `questionHtml`, steht dieses HTML (mit `<b>`, `<br>`) unverändert in `p.exercise-prompt` statt der Formel aus `question`; ebenso `resultHtml` in `div.exercise-tip__body--result` statt der Formel aus `result`. Kein KaTeX. Mit `resultHtml` zeigt der Hauptknopf zuerst „Ergebnis zeigen“. Die Erinnerung im Lösungsweg (`div.exercise-step-prompt`) zeigt ebenfalls `questionHtml`.
Enthält die Aufgabe ein `<b>`, ist der Grundtext dünn und nur das Markierte fett; am Handy steht sie dann links statt mittig.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.exercise-prompt` | `--task-weight` | font-weight | `--weight-bold` | wie PC |
| `.exercise-prompt:has(b)` | `--task-weight` | font-weight (Grundtext) | `--weight-text` | wie PC |
| `.exercise-prompt b` | `--task-mark-weight` | font-weight | `--weight-bold` | wie PC |
| `.exercise-prompt` | `--exercise-prompt-text` | text-align | center | wie PC |
| `.exercise-prompt:has(b)` | `--exercise-prompt-text` | text-align | – (Ruhewert an `.exercise-prompt`: center) | left |
| `.exercise-prompt` | `--task-row` | line-height | 1.35 | 1.6 |

## Lösungsweg

**PC** (ersetzt das Blatt der Aufgabe)
```
┌──────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ──────────────────────────────────── │
│ (Figur) SCHRITT 1 VON 2              │
│         Formel wählen                │
│ ┃          (a+b)²                    │  ← Erinnerung an die Aufgabe
│ Das ist die erste binomische Formel. │
│   (a+b)² = a² + 2ab + b²             │
│ ──────────────────────────────────── │
│ [←]            ● ○              [→]  │
└──────────────────────────────────────┘
```
**Handy** (die Aufgabe steht oben im ersten Blatt; nur der Schritt im zweiten Blatt scrollt)
```
┌────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ────────────────────────── │
│        (−12) : (−3)        │
│ ┃ Tipp (falls offen)       │
│ ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ │
│ (Fig) SCHRITT 1 VON 2      │
│       Vorzeichen finden    │
│ Minus geteilt durch Minus  │
│ ergibt Plus.               │
│   (−12):(−3) = +(12:3)     │
│                            │
│ (‹)        ● ○         (›) │
└────────────────────────────┘
```
```
div.learn-window__content                 Spalte, füllt den Rest
  div.paper.exercise-stage                    im Lösungsweg nur Handy (in der Aufgabe immer da); Höhe aus dem Inhalt
    span.paper__band
    span.paper__line
    div.paper__content                    Spalte
      p.exercise-prompt                       Text mittig (`.exercise.is-solution` blendet am Handy `.exercise-type`, `.exercise-actions` und `.exercise-tip__body--result` aus, Schema `<block>-display`)
      p.exercise-tip__body                   nur wenn er offen war
  div.paper.exercise-solution                  füllt den Rest und schrumpft (`flex: 1 1 0; min-height: 0`, Ausnahme von „scrollt“: nur `.expl-steps` scrollt) (Handy: direkt unter dem ersten Blatt, ohne Abstand)
    span.paper__band                     nur PC
    span.paper__line                    nur PC
    div.paper__content                    Spalte, füllt den Rest
      div.expl-card                      Spalte, füllt den Rest und schrumpft (`flex: 1 1 0; min-height: 0`)
        div.expl-card__head              Zeile
          div.expl-narrator              Figur
          div                            Spalte
            span.eyebrow.expl-card__step „SCHRITT 1 VON 2“
            h3.expl-card__title
        div.exercise-step-prompt              nur PC: die Aufgabe als Erinnerung, Text mittig
        div.expl-steps                   füllt den Rest, scrollt; enthält wie im Player alle Schritte (PC: übereinander in einer Zelle wie im Player · Handy: Spalte, nur `section.on` sichtbar, die übrigen `display: none`)
          section.on  (der jetzige Schritt)   Spalte, füllt den Rest
            div.exercise-step-explain         der Satz
            div.exercise-calculation             Spalte
              div.exercise-step-formula.exercise-step-before   Zeile mit Umbruch (links), eingerückt wie die neue Zeile: die Zeile vom Schritt davor
                span.exercise-term  (je Glied)
              div.exercise-step-formula       Zeile mit Umbruch (links), eingerückt (Einrückung von Rechenzeilen): die neue Zeile
                span.exercise-term  (je Glied)
        div.expl-nav                     Zeile, verteilt, unten angeschlagen
          button.btn                     Zeile, mittig · Handy: rund
            span.btn__text               nur PC: „←“
            span.learn-round__ico          nur Handy
          div.expl-dots                  Zeile
          button.btn.btn--primary        Zeile, mittig · Handy: rund
            span.btn__text               nur PC: „→“, letzter Schritt „Fertig ✓“ (.is-done)
            span.learn-round__ico          nur Handy
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.exercise.is-solution .exercise-prompt` | `--task-size` | | – | `--fs-lg` |
| `.exercise.is-solution .exercise-stage` | `--sheet-radius` | | – | 3px 3px 0 0 |
| `.exercise.is-solution .exercise-stage` | `--sheet-shadow` | | – | none |
| `.exercise.is-solution .exercise-solution` | `--sheet-radius` | | – | 0 0 3px 3px |
| `.exercise-solution .expl-narrator` | `--narrator` | width und height des Rahmens und der Figur darin (`.expl-narrator .mascot-narrator`, immer gleich groß) | 64px | 40px |
| `.exercise-solution .expl-narrator` | `--mascot-size` | Größe der Figur (die Figur-Variablen leiten sich daraus ab, [Maskottchen](mascot.md)) | `--narrator` | wie PC |
| `.exercise-solution .expl-card__title` | `--step-title` | font-size | `--fs-xl` | `--fs-lg` |
| `.exercise-solution .expl-card__title` | `--step-title-weight` | font-weight | `--weight-text` | `--weight-bold` |
| `.exercise-solution .expl-card` | `--divider-line` | border-top (nur hier gelesen, nach `border`; im Player gibt es die Regel nicht) | none | 2px dashed Akzent-Rand |
| `.exercise-solution .expl-card` | `--text-card-fill` | (auf dem Blatt kein Kasten) | none | wie PC |
| `.exercise-solution .expl-card` | `--text-card-border` | | none | wie PC |
| `.exercise-solution .expl-card` | `--text-card-radius` | (am Handy biegt die gestrichelte Trennlinie an den Enden mit) | `--r-lg` | wie PC |
| `.exercise-step-prompt` | `--box-fill` | background | `--surface` | – |
| `.exercise-step-prompt` | `--box-line` | border-left | 3px solid `--accent` | – |
| `.exercise-step-prompt` | `--box-radius` | border-radius | `--r-sm` | – |
| `.exercise-step-prompt` | `--box-size` | font-size | `--fs-md` | – |
| `.exercise-step-prompt` | `--box-font` | color | `--text` | – |
| `.exercise-step-explain` | `--sentence-size` | font-size | `--fs-xl` | `--fs-md` |
| `.exercise-step-explain` | `--prose-row` | | `--lh-relaxed` | wie PC |
| `.exercise-step-explain b` | `--bold-color` | color | `--accent-text` | wie PC |
| `.exercise-step-formula.exercise-step-before` | `--row-size` | font-size | `--fs-lg` | `--fs-md` |
| `.exercise-step-formula.exercise-step-before` | `--row-color` | color | `--text-muted` | wie PC |
| `.exercise-step-formula.exercise-step-before` | `--row-pale` | opacity | 0.7 | wie PC |
| `.exercise-step-formula` | `--row-size` | font-size (Farbe erbt `--text`) | `--fs-xl` | `--fs-lg` |
| `.exercise-solution .expl-dots` | `--dot-size` | width und height | 9px | 10px |
| `.exercise-solution .expl-nav` | `--nav-line` | | 1px solid `--border` | none |
| `.exercise-solution .expl-nav .btn` | `--btn-width` | width | auto | `--control-height` |
| `.exercise-solution .expl-nav .btn` | `--btn-radius` | | `--r-md` | 50% |
| `.exercise-solution .expl-nav .btn` | `--btn-border` | | 1px solid `--neutral` | 2px solid `--line-control` |
| `.exercise-solution .expl-nav .btn` | `--btn-border-color` | | `--neutral` | `--line-control` |
| `.exercise-solution .expl-nav .btn` | `--btn-fill` | | transparent | `--surface` |
| `.exercise-solution .expl-nav .btn` | `--round-symbol` | | – | `--ico-back` |
| `.exercise-solution .expl-nav .btn` | `--round-symbol-size` | width an `.learn-round__ico` (Höhe über `aspect-ratio: 1`) | – | 50% |
| `.exercise-solution .expl-nav .btn` | `--round-symbol-color` | background an `.learn-round__ico` (der Knopf enthält am Handy ein `span.learn-round__ico`; dessen Regel gilt überall, nicht nur in `.learn-round`) | – | currentColor |
| `.exercise-solution .expl-nav .btn` | `--btn-size` | (Pfeil-Text fällt weg) | `--fs-md` | 0 |
| `.exercise-solution .expl-nav .btn--primary` | `--btn-fill` | | Akzent 30 % | `--accent` |
| `.exercise-solution .expl-nav .btn--primary` | `--btn-border` | | 1px solid Akzent-Rand | none |
| `.exercise-solution .expl-nav .btn--primary` | `--btn-font` | | `--accent-text` | `--on-accent` |
| `.exercise-solution .expl-nav .btn--primary` | `--round-symbol` | | – | `--ico-next` |
| `.exercise-solution .expl-nav .is-done` | `--btn-fill` | | wie `.btn.is-done` | `--success` |
| `.exercise-solution .expl-nav .is-done` | `--btn-font` | | – (wie `.btn.is-done`, über `--accent-text`) | `--success-text` |
| `.exercise-solution .expl-nav .is-done` | `--round-symbol` | | – | `--ico-done` |

Die Punkte `.expl-dots` bleiben im Lösungsweg immer sichtbar, auch am Handy (die 400-px-Grenze gilt nur im Erklär-Player).

**Verhalten**
- „Lösungsweg zeigen“ öffnet ihn; „←“ im ersten Schritt führt zurück zur Aufgabe.
- Ist der Schritt höher als das Fenster, scrollt nur `.expl-steps`; Kopf und Navigation bleiben stehen.
- Die vorherige Zeile entfällt, wenn sie gleich der neuen wäre. Glieder ohne eigenen Abstand: geschnitten wird vor jedem „=“ der obersten Ebene (das „=“ gehört zum folgenden Glied), jedes Glied wird einzeln mit `MathTex.big` gesetzt, den Abstand zwischen den Gliedern gibt `gap-term` (`column-gap`); „⇒“ beginnt immer eine neue Zeile.
- Inhaltlich (ein Schritt = eine Handlung, Sätze höchstens 12 Wörter) regelt der Skill `schuelergerecht-erklaeren`.
