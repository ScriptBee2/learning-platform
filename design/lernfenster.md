# Lern-Fenster: Fenster, Blatt, Startschirm, Ergebnis, Rückfrage

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md).
Beschreibt: `css/lernfenster.css`.
**Inhalte:** Oberflächentexte des Fensters unter `start.…` (Startschirm), `quiz.…` und `uebungen.…` (Rückfrage, Ergebnis), `common.…`. Die Inhalte bringen Quiz und Übung mit.

Quiz und Übung haben dasselbe Fenster. Gerüste in `html/vorlagen/` (`kern.html`, `quiz.html`, `uebungen.html`), Verhalten in `js/engine/quiz.js`, `js/engine/uebungen.js`, `js/core/start.js`, `js/core/lernrunde.js`.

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
div.overlay  (Handy: .overlay--ansicht)
  div.dialog.lern-fenster.qz | .ueb      Spalte
    span.lern-fenster__streifen          nur Quiz (steht nur im Quiz-HTML), nur PC; liegt am Rand wie ein Band, Streifen → Kopf 0 (der Kopf trägt darunter seinen Rand oben)
    div.lern-titel                       nur Handy, nur während einer Runde (`.lern-fenster.is-laeuft`: Frage, Aufgabe mit Lösungsweg und Ergebnis; steht immer im HTML, sonst `display: none`) · Zeile
      h2.lern-titel__name                Zeile
        svg.panel__icon
        (Name)
      span.lern-titel__stufe
    div.lern-fenster__kopf               Zeile, verteilt; Titelzeile (PC: links die Punkte im Quiz bzw. `p.ueb-counter` in der Übung; × immer rechts außen) · Handy: fällt weg, solange .lern-punkte keine Kinder hat
      div.lern-punkte                    Zeile mit Umbruch · auf dem Startschirm leer · Übung: nur Handy
        span.lern-punkt  (je Frage)
      p.ueb-counter                      nur Übung, nur PC, auf dem Startschirm `hidden` (JS nimmt es beim Start weg); bleibt im Ergebnis stehen: „Aufgabe 1 von 8“
      button.close                       nur PC, rechts außen
      button.lern-beenden.kopf-link      nur Handy, nur während einer Runde (steht immer im HTML, sonst `display: none`; im Ergebnis `visibility: hidden`, erkannt an `:has(.qz-done)` bzw. `:has(.ueb-result:not([hidden]))`; dort gibt es nur `.lern-ende` unten), rechts außen
    div.lern-fenster__inhalt             Spalte, füllt den Rest, scrollt; trägt den Rand Dialog
      (Startschirm, Blatt oder Ergebnis)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.lern-fenster` | `--lf-hoehe` | height | min(800px, 100dvh - 2 * max(var(--sp-6), 7vh)) | 100% |
| `.lern-fenster` | `--fenster-oben` | margin-top (ersetzt den Overlay-Rand oben; das Overlay steht oben statt mittig) | max(var(--sp-6), 7vh) | 0 |
| `.lern-fenster__streifen` | `--quiz-streifen` | height | 6px | – |
| `.lern-fenster__streifen` | `--quiz-streifen-flaeche` | background | `--accent` | – |
| `.lern-punkte` | `--punkt-groesse` | width und height | 9px | wie PC |
| `:root` | `--punkt-offen` | background offener Punkte und ausgeschalteter Balken | `--neutral` 30 % auf `--surface` | wie PC |
| `.lern-punkte` | `--punkt-offen` | (Punkte im Kopf liegen am Handy auf der Seite) | – | `--neutral` 55 % auf `--bg` |
| `.lern-punkt` | `--punkt-flaeche` | background | `--punkt-offen` | wie PC |
| `.lern-punkt` | `--punkt-ring` | box-shadow | none | wie PC |
| `.lern-punkt, .expl-dots span` | `--punkt-radius` | border-radius | 50% | wie PC |
| `.lern-punkt--ok` | `--punkt-flaeche` | | `--accent` | wie PC |

In der Übung (nur Handy) sind erledigte Aufgaben `--ok`, die jetzige `--jetzt`; `--no` gibt es dort nicht.

| `.lern-punkt--no` | `--punkt-flaeche` | | `--surface` | wie PC |
| `.lern-punkt--no` | `--punkt-ring` | | inset 0 0 0 2px `--accent` | wie PC |
| `.lern-punkt--jetzt` | `--punkt-flaeche` | | `--accent` | wie PC |
| `.lern-punkt--jetzt` | `--punkt-ring` | | 0 0 0 3px `--accent` 30 % auf transparent | wie PC |
| `.lern-punkt--jetzt` | `--punkt-gross` | transform | scale(1.45) | wie PC |

Nach einer Antwort wird der Punkt der Frage sofort `--ok` oder `--no` (nicht erst bei „Weiter“); `--jetzt` trägt dann schon die nächste Frage.

| `.ueb-counter` | `--counter-groesse` | font-size (Gewicht 400) | `--fs-xs` | – |
| `.ueb-counter` | `--counter-farbe` | color | `--text-muted` | – |
| `.lern-titel` | `--lt-linie` | border-bottom | – | 1px solid `--border` |
| `.lern-titel__name` | `--lt-groesse` | font-size (Gewicht 800) | – | `--fs-xl` |
| `.lern-titel__name` | `--lt-farbe` | color | – | `--text-strong` |
| `.lern-titel__name .panel__icon` | `--lt-icon` | width und height | – | 1em |
| `.lern-titel__name .panel__icon` | `--lt-icon-farbe` | color | – | `--accent-text` |
| `.lern-titel__stufe` | `--stufe-flaeche` | background (eigene Klasse, nicht `.marke`; kein Rand) | – | Akzent 18 % auf `--surface` |
| `.lern-titel__stufe` | `--stufe-schrift` | color | – | `--accent-text` |
| `.lern-titel__stufe` | `--stufe-groesse` | font-size | – | `--fs-sm` |
| `.lern-titel__stufe` | `--stufe-radius` | border-radius | – | `--r-pill` |
| `.lern-titel__stufe` | `--stufe-gewicht` | font-weight | – | 700 |

Die Punkte bleiben in der Akzentfarbe, auch für richtig.

## Blatt

```
div.paper  (+ .qz-stage | .ueb-stage | .ueb-loesung)   Spalte, füllt den Rest
  span.paper__band
  span.paper__linie
  div.paper__inhalt                      Spalte, füllt den Rest; trägt den Rand Blatt (seitlich, unten, oben zur Linie)
    (Quizfrage, Aufgabe oder Lösungsweg)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.paper` | `--blatt-flaeche` | background | `--karo-quer`, `--karo-laengs`, `--paper` | wie PC |
| `.paper` | `--blatt-ueberstand` | overflow (Kopfband folgt der Rundung) | hidden | wie PC |
| `.paper` | `--blatt-radius` | border-radius | 3px | wie PC |
| `.paper` | `--blatt-schatten` | box-shadow | `--shadow-paper` | wie PC |
| `.paper__band` | `--blatt-band` | height | 14px | wie PC |
| `.paper__band` | `--blatt-band-flaeche` | background | Akzent 42 % auf `--paper` | wie PC |
| `.paper__linie` | `--blatt-linie` | height | 1.5px | wie PC |
| `.paper__linie` | `--blatt-linie-flaeche` | background | `--paper-red` | wie PC |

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
    button.wahl.level-card  (je Stufe)   Zeile
      span.level-card__bars              Zeile, unten bündig (die Balken untereinander) · senkrecht mittig (die Gruppe in der Karte)
        i  (3×)
      span.level-card__text              Spalte (heute ohne Klasse: Arbeitsliste CSS)
        span.level-card__name
        span.level-card__desc            nur wenn die Stufe eine Beschreibung hat (Quiz: alle, Übung: oft nur „Einfach“)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.start__title` | `--start-titel` | font-size (Gewicht 800) | `--fs-2xl` | `--fs-xl` |
| `.start__title` | `--start-linie` | border-bottom | none | 1px solid `--border` |
| `.start__title svg` | `--start-icon` | width und height | 26px | wie PC |
| `.start__title svg` | `--start-icon-farbe` | color | `--accent-text` | wie PC |
| `.start__sub` | `--sub-farbe` | color | `--text-muted` | – |
| `.start__sub` | `--sub-groesse` | font-size | `--fs-md` | – |
| `.level-card__bars i` | `--balken-breite` | width | 6px | wie PC |
| `.level-card__bars i` | `--balken-radius` | border-radius | 2px | wie PC |
| `.level-card__bars i` | `--balken-flaeche` | background | `--punkt-offen` | wie PC |
| `.level-card__bars i:nth-child(1)` | `--balken-hoehe` | height | 10px | wie PC |
| `.level-card__bars i:nth-child(2)` | `--balken-hoehe` | | 15px | wie PC |
| `.level-card__bars i:nth-child(3)` | `--balken-hoehe` | | 20px | wie PC |
| `.level-card__bars i.an` | `--balken-flaeche` | | `--accent` | wie PC |
| `.level-card__name` | `--name-groesse` | font-size (Gewicht 700) | `--fs-md` | wie PC |
| `.level-card__name` | `--name-farbe` | color | `--text-strong` | wie PC |
| `.level-card__desc` | `--desc-groesse` | font-size | `--fs-sm` | wie PC |
| `.level-card__desc` | `--desc-farbe` | color | `--text-muted` | wie PC |

**Verhalten**
- Einfach 1, Mittel 2, Schwer 3 Balken `.an`.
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
div.qz-done | div.ueb-result             direkt in `.lern-fenster__inhalt`, ohne Blatt (`.paper`); Spalte, oben, Text mittig; jedes Kind steht mittig · Handy: füllt den Rest
  div.qz-done__mascot | div.ueb-result__figur Figur mit Stimmung darunter ([Maskottchen](maskottchen.md); heute in der Übung nur `#uebMascotResult`, Klasse fehlt: Arbeitsliste CSS)
  p.qz-done__score | p.ueb-score
  div.qz-done__btns | div.ueb-result-btns   nur PC · Zeile, mittig
    button.btn  „Nochmal“
    button.btn.btn--primary  „Fertig“
  button.lern-knopf.lern-knopf--haupt.lern-ende   nur Handy · unten angeschlagen
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.qz-done__score` | `--satz-groesse` | font-size | `--fs-lg` | 1.1rem |
| `.qz-done__score` | `--satz-farbe` | color | `--text-muted` | wie PC |
| `.qz-done__score b` | `--score-groesse` | font-size (Gewicht 800) | `--fs-xl` | 2.2rem |
| `.qz-done__score b` | `--score-farbe` | color | `--accent-text` | wie PC |
| `.ueb-score` | `--satz-groesse` | font-size (Gewicht 800) | `--fs-2xl` | wie PC |
| `.ueb-score` | `--satz-farbe` | color | `--text` | wie PC |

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
div.lern-rueckfrage                      liegt über (ganzer Schirm), Spalte; direkt im `body` (nicht im Overlay); Akzent: JS kopiert `--accent` und `--accent-text` des Fensters als `style` an sie (`js/core/lernrunde.js`), also dieselbe Farbe wie das Fenster
  div.lern-rueckfrage__box               Spalte, unten angeschlagen, volle Breite ohne seitlichen Abstand (Radius nur oben)
    p.lern-rueckfrage__frage
    p.lern-rueckfrage__text
    button.lern-knopf.lern-knopf--haupt  „Weiterlernen“
    button.lern-knopf                    „Beenden“
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.lern-rueckfrage` | `--rf-schleier` | background | – | `--backdrop-sanft` |
| `.lern-rueckfrage__box` | `--rf-flaeche` | background | – | `--surface` |
| `.lern-rueckfrage__box` | `--rf-radius` | border-radius | – | `--r-xl` `--r-xl` 0 0 |
| `.lern-rueckfrage__box` | `--rf-schatten` | box-shadow | – | `--shadow-lg` |
| `.lern-rueckfrage__box` | `--rf-unten` | padding-bottom zusätzlich | – | env(safe-area-inset-bottom) |
| `.lern-rueckfrage__frage` | `--rf-frage` | font-size (Gewicht 800) | – | `--fs-xl` |
| `.lern-rueckfrage__frage` | `--rf-frage-farbe` | color | – | `--text-strong` |
| `.lern-rueckfrage__text` | `--rf-text` | color (Größe erbt `--fs-md`) | – | `--text-muted` |

**Verhalten:** „Beenden“ mitten in der Runde öffnet sie (`lernRunde` in `js/core/lernrunde.js`). Escape, Klick daneben oder „Weiterlernen“ schließt. Farbe wie das Fenster.
