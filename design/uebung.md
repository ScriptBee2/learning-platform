# Übung und Lösungsweg

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md), [lernfenster.md](lernfenster.md), [schritte.md](schritte.md).
Beschreibt: `css/engine/uebungen.css`.
**Inhalte:** `data/content/<fach>/<stufe>/<thema>/uebungen.json`, Texte unter `<fach>.<thema>.uebung.…`. Oberfläche: `uebungen.…`. Aufbau der Datei: `docs/architektur.md`, „Inhalte“.

## Übung (`css/engine/uebungen.css`, `js/engine/uebungen.js`)

Farbe nach Stufe ([Akzentfarbe](../DESIGN.md#akzentfarbe)); die Klasse `accent-<x>` sitzt am `div.dialog.lern-fenster.ueb`, alles darin färbt mit (Titel, Pille, Punkte, Band, Knöpfe). **Kein Eingabefeld:** Das Kind rechnet auf Papier und vergleicht.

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
div.paper.ueb-stage
  span.paper__band
  span.paper__linie
  div.paper__inhalt                      Spalte, füllt den Rest
    p.ueb-lead                           nur PC, Text mittig: „Alle Themen · Einfach“
    p.eyebrow.ueb-type                   „BERECHNE“
    p.ueb-prompt                         Text mittig
    p.ueb-tipp__body                     nur wenn offen
    div.ueb-tipp__body.ueb-tipp__body--result   nur wenn offen · Zeile, mittig
    div.ueb-actions                      Spalte, unten angeschlagen
      button.btn.btn--primary.btn--block.ueb-main   „Ergebnis zeigen“, dann „Lösungsweg zeigen“
      div.ueb-actions__row               Zeile, verteilt
        button.ueb-link.ueb-link--tip    „💡 Tipp“
        button.ueb-link.ueb-link--next   „Weiter →“, am Ende „Fertig ✓“
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.ueb-lead` | `--lead-groesse` | font-size | `--fs-sm` | – |
| `.ueb-lead` | `--lead-farbe` | color | `--text-muted` | – |
| `.ueb-type` | `--eyebrow-schrift` | | `--accent-text` | wie PC |
| `.ueb-prompt` | `--aufgabe-groesse` | font-size (Gewicht 700) | `--fs-2xl` | `--fs-xl` |
| `.ueb-prompt` | `--aufgabe-farbe` | color | `--text-strong` | wie PC |
| `.ueb-tipp__body` | `--kasten-flaeche` | background | `--yellow` 10 % | wie PC |
| `.ueb-tipp__body` | `--kasten-linie` | border-left | 3px solid `--yellow` | wie PC |
| `.ueb-tipp__body` | `--kasten-radius` | border-radius | 0 `--r-sm` `--r-sm` 0 | `--r-sm` |
| `.ueb-tipp__body` | `--kasten-groesse` | font-size | `--fs-sm` | `--fs-md` |
| `.ueb-tipp__body` | `--kasten-schrift` | color | `--text` | wie PC |
| `.ueb-tipp__body` | `--prose-zeile` | | `--lh-relaxed` | wie PC |
| `.ueb-tipp__body--result` | `--kasten-flaeche` | | `--green` 10 % | wie PC |
| `.ueb-tipp__body--result` | `--kasten-linie` | | 3px solid `--green` | wie PC |
| `.ueb-tipp__body--result` | `--kasten-groesse` | | `--fs-lg` | 1.3rem |
| `.ueb-tipp__body--result` | `--kasten-schrift` | | `--text-strong` | wie PC |
| `.ueb-main` | `--btn-flaeche` | | Akzent 30 % | `--accent` |
| `.ueb-main` | `--btn-schrift` | | `--accent-text` | `--on-accent` |
| `.ueb-main` | `--btn-radius` | | `--r-pill` | wie PC |
| `.ueb-main` | `--btn-rand` | | 1px solid Akzent-Rand | none |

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
div.lern-fenster__inhalt                 Spalte, füllt den Rest
  div.paper.ueb-stage                    im Lösungsweg nur Handy (in der Aufgabe immer da); Höhe aus dem Inhalt
    span.paper__band
    span.paper__linie
    div.paper__inhalt                    Spalte
      p.ueb-prompt                       Text mittig (`.ueb.is-loesung` blendet am Handy `.ueb-type`, `.ueb-actions` und `.ueb-tipp__body--result` aus, Schema `<block>-anzeige`)
      p.ueb-tipp__body                   nur wenn er offen war
  div.paper.ueb-loesung                  füllt den Rest und schrumpft (`flex: 1 1 0; min-height: 0`, Ausnahme von „scrollt“: nur `.expl-steps` scrollt) (Handy: direkt unter dem ersten Blatt, ohne Abstand)
    span.paper__band                     nur PC
    span.paper__linie                    nur PC
    div.paper__inhalt                    Spalte, füllt den Rest
      div.expl-card                      Spalte, füllt den Rest und schrumpft (`flex: 1 1 0; min-height: 0`)
        div.expl-card__head              Zeile
          div.expl-narrator              Figur
          div                            Spalte
            span.eyebrow.expl-card__step „SCHRITT 1 VON 2“
            h3.expl-card__title
        div.ueb-step-prompt              nur PC: die Aufgabe als Erinnerung, Text mittig
        div.expl-steps                   füllt den Rest, scrollt; enthält wie im Player alle Schritte (PC: übereinander in einer Zelle wie im Player · Handy: Spalte, nur `section.on` sichtbar, die übrigen `display: none`)
          section.on  (der jetzige Schritt)   Spalte, füllt den Rest
            div.ueb-step-explain         der Satz
            div.ueb-rechnung             Spalte
              div.ueb-step-formula.ueb-step-vorher   Zeile mit Umbruch (links), eingerückt wie die neue Zeile: die Zeile vom Schritt davor
                span.ueb-glied  (je Glied)
              div.ueb-step-formula       Zeile mit Umbruch (links), eingerückt (Einrückung von Rechenzeilen): die neue Zeile
                span.ueb-glied  (je Glied)
        div.expl-nav                     Zeile, verteilt, unten angeschlagen
          button.btn                     Zeile, mittig · Handy: rund
            span.btn__text               nur PC: „←“
            span.lern-rund__ico          nur Handy
          div.expl-dots                  Zeile
          button.btn.btn--primary        Zeile, mittig · Handy: rund
            span.btn__text               nur PC: „→“, letzter Schritt „Fertig ✓“ (.is-done)
            span.lern-rund__ico          nur Handy
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.ueb.is-loesung .ueb-prompt` | `--aufgabe-groesse` | | – | `--fs-lg` |
| `.ueb.is-loesung .ueb-stage` | `--blatt-radius` | | – | 3px 3px 0 0 |
| `.ueb.is-loesung .ueb-stage` | `--blatt-schatten` | | – | none |
| `.ueb.is-loesung .ueb-loesung` | `--blatt-radius` | | – | 0 0 3px 3px |
| `.ueb-loesung .expl-narrator` | `--erzaehler` | width und height | 64px | 40px |
| `.ueb-loesung .expl-card__title` | `--schritt-titel` | font-size | `--fs-xl` | `--fs-lg` |
| `.ueb-loesung .expl-card__title` | `--schritt-titel-gewicht` | font-weight | 400 | 700 |
| `.ueb-loesung .expl-card` | `--trenn-linie` | border-top (nur hier gelesen, nach `border`; im Player gibt es die Regel nicht) | none | 2px dashed Akzent-Rand |
| `.ueb-loesung .expl-card` | `--textkarte-flaeche` | (auf dem Blatt kein Kasten) | none | wie PC |
| `.ueb-loesung .expl-card` | `--textkarte-rand` | | none | wie PC |
| `.ueb-loesung .expl-card` | `--textkarte-radius` | (am Handy biegt die gestrichelte Trennlinie an den Enden mit) | `--r-lg` | wie PC |
| `.ueb-step-prompt` | `--kasten-flaeche` | background | `--surface` | – |
| `.ueb-step-prompt` | `--kasten-linie` | border-left | 3px solid `--accent` | – |
| `.ueb-step-prompt` | `--kasten-radius` | border-radius | `--r-sm` | – |
| `.ueb-step-prompt` | `--kasten-groesse` | font-size | `--fs-md` | – |
| `.ueb-step-prompt` | `--kasten-schrift` | color | `--text` | – |
| `.ueb-step-explain` | `--satz-groesse` | font-size | `--fs-xl` | `--fs-md` |
| `.ueb-step-explain` | `--prose-zeile` | | `--lh-relaxed` | wie PC |
| `.ueb-step-explain b` | `--fett-farbe` | color | `--accent-text` | wie PC |
| `.ueb-step-formula.ueb-step-vorher` | `--zeile-groesse` | font-size | `--fs-lg` | `--fs-md` |
| `.ueb-step-formula.ueb-step-vorher` | `--zeile-farbe` | color | `--text-muted` | wie PC |
| `.ueb-step-formula.ueb-step-vorher` | `--zeile-blass` | opacity | 0.7 | wie PC |
| `.ueb-step-formula` | `--zeile-groesse` | font-size (Farbe erbt `--text`) | `--fs-xl` | `--fs-lg` |
| `.ueb-loesung .expl-dots` | `--punkt-groesse` | width und height | 9px | 10px |
| `.ueb-loesung .expl-nav` | `--nav-linie` | | 1px solid `--border` | none |
| `.ueb-loesung .expl-nav .btn` | `--btn-breite` | width | auto | `--bedienhoehe` |
| `.ueb-loesung .expl-nav .btn` | `--btn-radius` | | `--r-md` | 50% |
| `.ueb-loesung .expl-nav .btn` | `--btn-rand` | | 1px solid `--neutral` | 2px solid `--line-control` |
| `.ueb-loesung .expl-nav .btn` | `--btn-rand-farbe` | | `--neutral` | `--line-control` |
| `.ueb-loesung .expl-nav .btn` | `--btn-flaeche` | | transparent | `--surface` |
| `.ueb-loesung .expl-nav .btn` | `--rund-symbol` | | – | `--ico-zurueck` |
| `.ueb-loesung .expl-nav .btn` | `--rund-symbol-groesse` | width an `.lern-rund__ico` (Höhe über `aspect-ratio: 1`) | – | 50% |
| `.ueb-loesung .expl-nav .btn` | `--rund-symbol-farbe` | background an `.lern-rund__ico` (der Knopf enthält am Handy ein `span.lern-rund__ico`; dessen Regel gilt überall, nicht nur in `.lern-rund`) | – | currentColor |
| `.ueb-loesung .expl-nav .btn` | `--btn-groesse` | (Pfeil-Text fällt weg) | `--fs-md` | 0 |
| `.ueb-loesung .expl-nav .btn--primary` | `--btn-flaeche` | | Akzent 30 % | `--accent` |
| `.ueb-loesung .expl-nav .btn--primary` | `--btn-rand` | | 1px solid Akzent-Rand | none |
| `.ueb-loesung .expl-nav .btn--primary` | `--btn-schrift` | | `--accent-text` | `--on-accent` |
| `.ueb-loesung .expl-nav .btn--primary` | `--rund-symbol` | | – | `--ico-weiter` |
| `.ueb-loesung .expl-nav .is-done` | `--btn-flaeche` | | wie `.btn.is-done` | `--success` |
| `.ueb-loesung .expl-nav .is-done` | `--btn-schrift` | | wie `.btn.is-done` | `--success-text` |
| `.ueb-loesung .expl-nav .is-done` | `--rund-symbol` | | – | `--ico-fertig` |

Die Punkte `.expl-dots` bleiben im Lösungsweg immer sichtbar, auch am Handy (die 400-px-Grenze gilt nur im Erklär-Player).

**Verhalten**
- „Lösungsweg zeigen“ öffnet ihn; „←“ im ersten Schritt führt zurück zur Aufgabe.
- Ist der Schritt höher als das Fenster, scrollt nur `.expl-steps`; Kopf und Navigation bleiben stehen.
- Die vorherige Zeile entfällt, wenn sie gleich der neuen wäre. Glieder ohne eigenen Abstand: geschnitten wird vor jedem „=“ der obersten Ebene (das „=“ gehört zum folgenden Glied), jedes Glied wird einzeln mit `MathTex.big` gesetzt, den Abstand zwischen den Gliedern gibt `abstand-glied` (`column-gap`); „⇒“ beginnt immer eine neue Zeile.
- Inhaltlich (ein Schritt = eine Handlung, Sätze höchstens 12 Wörter) regelt der Leitfaden zu den Lösungswegen.
