# Lern-Fenster: Fenster, Blatt, Startschirm, Ergebnis, Rückfrage

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [mascot.md](mascot.md).
Beschreibt: `css/learning-window.css`.
**Werte:** `css/values/learning-window.css`.
**Inhalte:** Oberflächentexte des Fensters unter `start.…` (Startschirm), `quiz.…` und `exercises.…` (Rückfrage, Ergebnis), `common.…`. Die Inhalte bringen Quiz und Übung mit.

Quiz und Übung haben dasselbe Fenster. Gerüste in `html/templates/` (`core.html`, `quiz.html`, `exercises.html`), Verhalten in `js/engine/quiz.js`, `js/engine/exercises.js`, `js/core/learning-round.js`.

## Fenster

**PC** (Dialog, oben verankert)
```
┌──────────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│  ← Quiz-Streifen (nur Quiz)
│ ● ● ◉ ○ ○ ○ ○ ○ ○ ○                  [×] │  ← Kopf
│ ┌──────────────────────────────────────┐ │
│ │  Startschirm, Blatt oder Ergebnis    │ │  ← Inhalt
│ └──────────────────────────────────────┘ │
└──────────────────────────────────────────┘
```
**Handy** (Ansicht zwischen Handy-Kopf und unterer Leiste)
```
┌────────────────────────────────┐
│ ? Quiz  (Einfach)              │  ← nur während einer Runde
│────────────────────────────────│
│ ● ● ◉ ○ ○ ○ ○        Beenden   │  ← Kopf, fällt weg, wenn leer
│ ┌────────────────────────────┐ │
│ │ Startschirm, Blatt oder    │ │
│ │ Ergebnis                   │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```
```
div.overlay  (Handy: .overlay--view)
  div.dialog.learn-window.qz | .exercise      Spalte
    span.learn-window__strip          nur Quiz (steht nur im Quiz-HTML), nur PC; liegt am Rand wie ein Band, Streifen → Kopf 0 (der Kopf trägt darunter seinen Rand oben)
    div.learn-title                       nur Handy, nur während einer Runde (`.learn-window.is-running`: Frage, Aufgabe mit Lösungsweg und Ergebnis; steht immer im HTML, sonst `display: none`) · Zeile
      h2.learn-title__name                Zeile
        svg.panel__icon
        (Name)
      span.learn-title__level
    div.learn-window__head               Zeile, verteilt; Titelzeile (PC: links die Punkte im Quiz bzw. `p.exercise-counter` in der Übung; × immer rechts außen) · Handy: fällt weg, solange .learn-dots keine Kinder hat
      div.learn-dots                    Zeile mit Umbruch · auf dem Startschirm leer · Übung: nur Handy
        span.learn-dot  (je Frage)
      p.exercise-counter                      nur Übung, nur PC, auf dem Startschirm `hidden` (JS nimmt es beim Start weg); bleibt im Ergebnis stehen: „Aufgabe 1 von 8“
      button.close                       nur PC, rechts außen
      button.learn-quit.head-link      nur Handy, nur während einer Runde (steht immer im HTML, sonst `display: none`; im Ergebnis `visibility: hidden`, erkannt an `:has(.qz-done)` bzw. `:has(.exercise-result:not([hidden]))`; dort gibt es nur `.learn-end` unten), rechts außen
    div.learn-window__content             Spalte, füllt den Rest, scrollt; trägt den Rand Dialog
      (Startschirm, Blatt oder Ergebnis)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.learn-window` | `--lw-height` | height | min(800px, 100dvh - 2 * max(var(--sp-6), 7vh)) | 100% |
| `.learn-window` | `--window-top` | margin-top (ersetzt den Overlay-Rand oben; das Overlay steht oben statt mittig) | max(var(--sp-6), 7vh) | 0 |
| `.learn-window__content` | `--content-top` | padding-top (Titelzeile → Inhalt; die Titelzeile selbst hat unten 0, `.start__title` hat keinen Rand) | `gap-title-content` | wie PC |
| `.learn-window:not(:has(.learn-dot)) .learn-window__content` | `--content-top` | (keine Beziehung passt) | – | `--sp-5` (am Handy fällt die Titelzeile weg, solange es keine Punkte gibt: Abstand Handy-Kopf → Inhalt) |
| `.learn-window__strip` | `--quiz-strip` | height | 6px | – |
| `.learn-window__strip` | `--quiz-strip-fill` | background | `--accent` | – |
| `.learn-dots` | `--dot-size` | width und height | 9px | wie PC |
| `:root` | `--dot-open` | background offener Punkte und ausgeschalteter Balken | `--neutral` 30 % auf `--surface` | wie PC |
| `.learn-dots` | `--dot-open` | (Punkte im Kopf liegen am Handy auf der Seite) | – | `--neutral` 55 % auf `--bg` |
| `.learn-dot` | `--dot-fill` | background | `--dot-open` | wie PC |
| `.learn-dot` | `--dot-ring` | box-shadow | none | wie PC |
| `.learn-dot, .expl-dots span` | `--dot-radius` | border-radius | 50% | wie PC |
| `.learn-dot--ok` | `--dot-fill` | | `--accent` | wie PC |

In der Übung (nur Handy) sind erledigte Aufgaben `.learn-dot--ok`, die jetzige `.learn-dot--current`; `.learn-dot--no` gibt es dort nicht.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.learn-dot--no` | `--dot-fill` | | `--surface` | wie PC |
| `.learn-dot--no` | `--dot-ring` | | inset 0 0 0 2px `--accent` | wie PC |
| `.learn-dot--current` | `--dot-fill` | | `--accent` | wie PC |
| `.learn-dot--current` | `--dot-ring` | | 0 0 0 3px `--accent` 30 % auf transparent | wie PC |
| `.learn-dot--current` | `--dot-large` | transform | scale(1.45) | wie PC |

Nach einer Antwort wird der Punkt der Frage sofort `.learn-dot--ok` oder `.learn-dot--no` (nicht erst bei „Weiter“); `.learn-dot--current` trägt dann schon die nächste Frage.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.exercise-counter` | `--counter-size` | font-size (Gewicht 400) | `--fs-xs` | – |
| `.exercise-counter` | `--counter-color` | color | `--text-muted` | – |
| `.learn-title` | `--lt-line` | border-bottom | – | 1px solid `--border` |
| `.learn-title__name` | `--lt-size` | font-size (Gewicht 800) | – | `--fs-xl` |
| `.learn-title__name` | `--lt-color` | color | – | `--text-strong` |
| `.learn-title__name .panel__icon` | `--lt-icon` | width und height | – | 1em |
| `.learn-title__name .panel__icon` | `--lt-icon-color` | color | – | `--accent-text` |
| `.learn-title__level` | `--level-fill` | background (eigene Klasse, nicht `.marker`; kein Rand) | – | Akzent 18 % auf `--surface` |
| `.learn-title__level` | `--level-font` | color | – | `--accent-text` |
| `.learn-title__level` | `--level-size` | font-size | – | `--fs-sm` |
| `.learn-title__level` | `--level-radius` | border-radius | – | `--r-pill` |
| `.learn-title__level` | `--level-weight` | font-weight | – | `--weight-bold` |

Die Punkte bleiben in der Akzentfarbe, auch für richtig.

## Blatt

```
div.paper  (+ .qz-stage | .exercise-stage | .exercise-solution)   Spalte, füllt den Rest
  span.paper__band
  span.paper__line
  div.paper__content                      Spalte, füllt den Rest; trägt den Rand Blatt (seitlich, unten, oben zur Linie)
    (Quizfrage, Aufgabe oder Lösungsweg)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.paper` | `--sheet-fill` | background | `--checks-cross`, `--checks-long`, `--paper` | wie PC |
| `.paper` | `--sheet-overhang` | overflow (Kopfband folgt der Rundung) | hidden | wie PC |
| `.paper` | `--sheet-radius` | border-radius | 3px | wie PC |
| `.paper` | `--sheet-shadow` | box-shadow | `--shadow-paper` | wie PC |
| `.paper__band` | `--sheet-band` | height | 14px | wie PC |
| `.paper__band` | `--sheet-band-fill` | background | Akzent 42 % auf `--paper` | wie PC |
| `.paper__line` | `--sheet-line` | height | 1.5px | wie PC |
| `.paper__line` | `--sheet-line-fill` | background | `--paper-red` | wie PC |

## Startschirm

**PC**
```
┌──────────────────────────────────────────┐
│                                      [×] │  ← nur ×, keine Punkte
│              ✎ Übungen                   │
│              Grundlagen                  │
│ THEMA                                    │  ← nur wenn es Themen gibt
│ (Alle Themen) (Rechenregeln) (Brüche)    │
│ STUFE                                    │  ← nur wenn es Themen gibt
│ ┌──────────────────────────────────────┐ │
│ │ ▁     Einfach                        │ │  ← Balken senkrecht mittig zur Karte
│ │       Grundaufgaben in einem Schritt │ │
│ └──────────────────────────────────────┘ │
│ ┌──────────────────────────────────────┐ │
│ │ ▁▃    Mittel                         │ │
│ └──────────────────────────────────────┘ │
│ ┌──────────────────────────────────────┐ │
│ │ ▁▃▅   Schwer                         │ │
│ └──────────────────────────────────────┘ │
└──────────────────────────────────────────┘
```

**Handy** (in der Ansicht, zwischen Handy-Kopf und Leiste; ohne ×, ohne Untertitel)
```
┌──────────────────────────────┐
│ ? Quiz                       │  ← Titel links
│ ──────────────────────────── │
│ ┌──────────────────────────┐ │
│ │ ▁    Einfach             │ │
│ │      Grundbegriffe …     │ │  ← Name → Beschreibung 0
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ ▁▃   Mittel              │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
```
div.start                                Spalte
  h2.start__title                        Zeile (PC: mittig; Handy: links, Linie darunter); Farbe erbt (`--text`)
    svg
    (Name des Bausteins)
  p.start__sub                           nur PC, Text mittig: Name des Moduls
  p.eyebrow.start__label  „Thema“        nur wenn es Themen gibt (Übung; das Quiz hat nur die Stufen, ohne „Thema“ und „Stufe“)
  div.start__topics                      Zeile mit Umbruch · nur wenn es Themen gibt
    button.chip.topic-chip  (je Thema)
  p.eyebrow.start__label  „Stufe“        nur wenn es Themen gibt
  div.start__levels                      Spalte
    button.choice.level-card  (je Stufe)   Zeile
      span.level-card__bars              Zeile, unten bündig (die Balken untereinander) · senkrecht mittig (die Gruppe in der Karte)
        i  (3×)
      span.level-card__text              Spalte
        span.level-card__name
        span.level-card__desc            nur wenn die Stufe eine Beschreibung hat (Quiz: alle, Übung: oft nur „Einfach“)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.start__title` | `--start-title` | font-size (Gewicht 800) | `--fs-2xl` | `--fs-xl` |
| `.start__title` | `--start-line` | border-bottom | none | 1px solid `--border` |
| `.start__title svg` | `--start-icon` | width und height | 26px | wie PC |
| `.start__title svg` | `--start-icon-color` | color | `--accent-text` | wie PC |
| `.start__sub` | `--sub-color` | color | `--text-muted` | – |
| `.start__sub` | `--sub-size` | font-size | `--fs-md` | – |
| `.level-card__bars i` | `--bar-width` | width | 6px | wie PC |
| `.level-card__bars i` | `--bar-radius` | border-radius | 2px | wie PC |
| `.level-card__bars i` | `--bar-fill` | background | `--dot-open` | wie PC |
| `.level-card__bars i:nth-child(1)` | `--bar-height` | height | 10px | wie PC |
| `.level-card__bars i:nth-child(2)` | `--bar-height` | | 15px | wie PC |
| `.level-card__bars i:nth-child(3)` | `--bar-height` | | 20px | wie PC |
| `.level-card__bars i.on` | `--bar-fill` | | `--accent` | wie PC |
| `.level-card__name` | `--name-size` | font-size (Gewicht 700) | `--fs-md` | wie PC |
| `.level-card__name` | `--name-color` | color | `--text-strong` | wie PC |
| `.level-card__desc` | `--desc-size` | font-size | `--fs-sm` | wie PC |
| `.level-card__desc` | `--desc-color` | color | `--text-muted` | wie PC |

**Verhalten**
- Einfach 1, Mittel 2, Schwer 3 Balken `.on`.
- **Kein Start-Knopf: Ein Klick auf eine Stufe startet die Runde.** Fokus beim Öffnen auf dem ersten Chip bzw. der ersten freien Stufe.
- Gesperrt (`:disabled`) ist eine Stufe, wenn es für das gewählte Thema keine Aufgabe dieser Stufe gibt.

## Ergebnis (Quiz und Übung)

**PC**
```
┌──────────────────────────────────────┐
│               (Figur)                │
│             Schon gut!               │
│          6 von 10 richtig            │
│        [Nochmal]  [Fertig]           │
│                                      │
└──────────────────────────────────────┘
```
**Handy**
```
┌────────────────────────────┐
│          (Figur)           │
│        Schon gut!          │
│      5 von 10 richtig      │
│                            │
│ [         Beenden        ] │
└────────────────────────────┘
```
```
div.qz-done | div.exercise-result             direkt in `.learn-window__content`, ohne Blatt (`.paper`); Spalte, oben, Text mittig; jedes Kind steht mittig · Handy: füllt den Rest
  div.qz-done__mascot | div.exercise-result__figure Figur mit Stimmung darunter ([Maskottchen](mascot.md))
  p.qz-done__score | p.exercise-score
  div.qz-done__btns | div.exercise-result-btns   nur PC · Zeile, mittig
    button.btn  „Nochmal“
    button.btn.btn--primary  „Fertig“
  button.learn-button.learn-button--main.learn-end   nur Handy · unten angeschlagen
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.qz-done__score` | `--sentence-size` | font-size | `--fs-lg` | 1.1rem |
| `.qz-done__score` | `--sentence-color` | color | `--text-muted` | wie PC |
| `.qz-done__score b` | `--score-size` | font-size (Gewicht 800) | `--fs-xl` | 2.2rem |
| `.qz-done__score b` | `--score-color` | color | `--accent-text` | wie PC |
| `.exercise-score` | `--sentence-size` | font-size (Gewicht 800) | `--fs-2xl` | wie PC |
| `.exercise-score` | `--sentence-color` | color | `--text` | wie PC |

Quiz: „{score} von {total} richtig“ (`{score}` in `<b>`). Übung: „Alle {total} Aufgaben erledigt!“.

## Rückfrage (nur Handy)

```
┌────────────────────────────┐
│░░░░░░░░ Schleier ░░░░░░░░░░│
╭────────────────────────────╮
│ Quiz beenden?              │
│ Dein Fortschritt geht      │
│ verloren.                  │
│ [      Weiterlernen      ] │
│ [         Beenden        ] │
└────────────────────────────┘
```
```
div.learn-confirm                      liegt über (ganzer Schirm), Spalte; direkt im `body` (nicht im Overlay); Akzent: JS kopiert `--accent` und `--accent-text` des Fensters als `style` an sie (`js/core/learning-round.js`), also dieselbe Farbe wie das Fenster
  div.learn-confirm__box               Spalte, unten angeschlagen, volle Breite ohne seitlichen Abstand (Radius nur oben)
    p.learn-confirm__question
    p.learn-confirm__text
    button.learn-button.learn-button--main  „Weiterlernen“
    button.learn-button                    „Beenden“
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.learn-confirm` | `--cf-veil` | background | – | `--backdrop-soft` |
| `.learn-confirm__box` | `--cf-fill` | background | – | `--surface` |
| `.learn-confirm__box` | `--cf-radius` | border-radius | – | `--r-xl` `--r-xl` 0 0 |
| `.learn-confirm__box` | `--cf-shadow` | box-shadow | – | `--shadow-lg` |
| `.learn-confirm__box` | `--cf-bottom` | padding-bottom zusätzlich | – | env(safe-area-inset-bottom) |
| `.learn-confirm__question` | `--cf-question` | font-size (Gewicht 800) | – | `--fs-xl` |
| `.learn-confirm__question` | `--cf-question-color` | color | – | `--text-strong` |
| `.learn-confirm__text` | `--cf-text` | color (Größe erbt `--fs-md`) | – | `--text-muted` |

**Verhalten:** „Beenden“ mitten in der Runde öffnet sie (`learnRound` in `js/core/learning-round.js`). Escape, Klick daneben oder „Weiterlernen“ schließt. Farbe wie das Fenster.

## Weitere Werte

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.learn-window__head` | `--learn-window-head-inner` | padding | `pad-title-bar-top` `pad-x-corner` 0 `pad-title-bar-left` | `pad-learn-head-top` `pad-learn-head-side` `pad-learn-head-bottom` |
| `.start__title` | `--start-title-inner-bottom` | padding-bottom (Titel → Linie) | 0 | `gap-line-title` |
