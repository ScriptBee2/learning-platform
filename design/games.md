# Spiele: Auswahl und Rahmen

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [topic-page.md](topic-page.md), [learning-window.md](learning-window.md), [mascot.md](mascot.md).
Beschreibt: `css/engine/games.css`.
**Werte:** `css/values/games.css`.
**Inhalte:** Auswahl aus `data/content/<subject>/<level>/<topic>/games.json`, Texte unter `<subject>.<topic>.game.…`; Rahmen: `games.…`. Wörter, Fragen und Themen eines Spiels stehen in `games.json`; Zeichnungen und Bewegung in seinem Paket `lib/games/<id>/` (z. B. `research-lab-experiments.js`), seine Texte ebenfalls in `i18n/`. Aufbau der Datei: [data.md](data.md#spiele).

## Spiele: Auswahl und Rahmen (`css/engine/games.css`, `js/engine/games.js`, `html/templates/games.html`)

Auswahl und Rahmen sind bei allen Spielen gleich. Nur das Spiel selbst (Spielfläche; Paket `lib/games/<id>/`) ist je Spiel eigen und steht nicht in diesem Dokument. Was mehrere Spiele teilen (Antwort-Knöpfe `.game-answer` mit `.game-answer--right`/`.game-answer--wrong`, Merkzettel `.game-notes…`, Auswertung `.game-result…`, `.game-chips`, `.game-mascot--bare`), steht wie die Pakete in `lib/games/games.css` (Teil der Spiele, nicht dieses Dokuments). Abstände wie im Lern-Fenster: Titelzeile mit × nach [Abstände](../DESIGN.md#abstände), Inhalt mit dem Rand Dialog.

**Spiele-Auswahl**

**PC**
```
┌──────────────────────────────────────────┐
│                                      [×] │  ← Titelzeile, nur ×
│             Welches Spiel?               │
│   ┌▓▓▓▓▓▓▓▓▓▓▓▓┐      ┌▓▓▓▓▓▓▓▓▓▓▓▓┐     │  ← Streifen in der Farbe des Spiels
│   │     🔬     │      │     📦     │     │
│   │  Forscher- │      │ Sortierband│     │  ← leicht gedreht, abwechselnd
│   │    Labor   │      │            │     │
│   └────────────┘      └────────────┘     │
└──────────────────────────────────────────┘
```
**Handy** (Ansicht der unteren Leiste, wie der Startschirm im Lern-Fenster)
```
┌──────────────────────────────┐
│ ⚄ Welches Spiel?             │  ← Titel links
│ ──────────────────────────── │
│ ┌▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓┐ │
│ │ 🔬  Forscher-Labor       │ │
│ └──────────────────────────┘ │
│ ┌▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓┐ │
│ │ 📦  Sortierband          │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
```
div.overlay#gameChoose  (Handy: .overlay--view)
  div.dialog.game-choose                Spalte
    button.close                         nur PC; Titelzeile mit × (sonst nichts darin), rechts außen
    div.game-choose__head               Text mittig (Handy: links, Linie darunter wie `.start__title`)
      h2#gameChooseTitle                Zeile
        svg.panel__icon                  Würfel, nur Handy
        „Welches Spiel?“
    div.game-grid                       Zeile mit Umbruch, mittig (Handy: Spalte, Kinder volle Breite)
      button.game-postit.accent-<x>  (je Spiel; nicht spielbar: div.game-postit.game-postit--soon)   Spalte, mittig, Text mittig (Handy: Zeile, links), gedreht; Bezugsrahmen des Streifens
        span.game-postit__strip      liegt über, oben, volle Breite
        span.game-postit__icon          Emoji aus den Daten
        span.game-postit__title
        span.game-postit__badge         nur bei `.game-postit--soon`: „Bald“
```
Abstände: Titelzeile → Titel `gap-title-content`, Titel → Raster `gap-section`, Raster → Unterkante und seitlich Rand Dialog (Handy: Ansicht).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.game-choose` | `--window-width` | | 560px | 100% |
| `.game-choose__head h2` | `--game-choose-title` | font-size (Gewicht 800) | inherit (vom Dialog: `--fs-md`) | `--fs-xl` |
| `.game-choose__head h2` | `--game-choose-line` | border-bottom | none | 1px solid `--border` |
| `.game-choose__head .panel__icon` | `--game-choose-icon` | width und height | – | 1em |
| `.game-choose__head .panel__icon` | `--game-choose-icon-color` | color | – | `--accent-text` |
| `.game-grid` | `--game-grid-gutter` | gap (keine Beziehung passt) | `--sp-12` | 20px |
| `.game-postit` | `--game-postit-width` | width | 190px | 100% |
| `.game-postit` | `--game-postit-height` | min-height | auto | 84px |
| `.game-postit` | `--game-postit-inner` | padding (oben samt Streifen) (keine Beziehung passt) | `--sp-8` `--sp-4` `--sp-5` | 22px `--sp-5` 10px |
| `.game-postit` | `--game-postit-gutter` | gap Icon → Titel (keine Beziehung passt) | `--sp-2` | `--sp-4` |
| `.game-postit` | `--game-postit-fill` | background | `--surface` | wie PC |
| `.game-postit` | `--game-postit-border` | border | 1px solid `--border` | wie PC |
| `.game-postit` | `--game-postit-radius` | border-radius | `--r-md` | wie PC |
| `.game-postit` | `--game-postit-shadow` | box-shadow | `--shadow-sm` | wie PC |
| `.game-postit` | `--game-postit-tilt` | rotate (ungerade Post-its) | -1.6deg | -0.6deg |
| `.game-postit:nth-child(even)` | `--game-postit-tilt` | | 1.6deg | 0.6deg |
| `.game-postit:not(.game-postit--soon):hover` | `--game-postit-tilt` | (richtet sich auf) | 0deg | – |
| `.game-postit:not(.game-postit--soon):hover` | `--game-postit-lift` | translate | 0 -5px | – |
| `.game-postit:not(.game-postit--soon):hover` | `--game-postit-shadow` | | `--shadow-md` | – |
| `.game-postit__strip` | `--game-strip-height` | height | 14px | 10px |
| `.game-postit__strip` | `--game-strip-fill` | background | `--accent` | wie PC |
| `.game-postit__icon` | `--game-postit-icon` | font-size (line-height 1) | 36px | wie PC |
| `.game-postit__title` | `--game-postit-title` | font-size (Handschrift `--font-hand`, Gewicht 700) | `--fs-lg` | wie PC |
| `.game-postit__title` | `--game-postit-title-color` | color | `--text-strong` | wie PC |
| `.game-postit--soon` | `--game-postit-pale` | opacity | 0.7 | wie PC |
| `.game-postit__badge` | `--game-badge-fill` | background (Pille, Rand Pille) | Akzent 18 % auf `--surface` | wie PC |
| `.game-postit__badge` | `--game-badge-size` | font-size (Gewicht 700) | `--fs-xs` | wie PC |

**Verhalten:** Fokus beim Öffnen auf dem ×. Klick auf ein Post-it öffnet das Spiel, die Auswahl schließt sich; am Handy übernimmt das Spiel die Ansicht, und wenn es sich schließt, kommt die Auswahl zurück. „Bald“ ist nicht klickbar. Kein Hover am Handy.

**Spielrahmen**

**PC** (alle Spiele gleich groß, 790 × 560, nie größer als der Bildschirm)
```
┌──────────────────────────────────────────────────────┐
│ Forscher-Labor                 Punkte 3 [Abbrechen] [×]│  ← Titelzeile; rechts: während des Spiels Punkte und Abbrechen, sonst ×
│ ┌──────────────────────────────────────────────────┐ │
│ │                                                  │ │
│ │   Spielfläche: das Spiel oder ein Schirm         │ │
│ │   (Start, Abbruch, Auswertung)                   │ │
│ │                                                  │ │
│ └──────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```
**Handy** (Ansicht der unteren Leiste)
```
┌──────────────────────────────┐
│ ⚄ Forscher-Labor  Alle Spiele│  ← „Beenden“ während des Spiels
│ ──────────────────────────── │
│                   (Punkte 3) │  ← Punkte als Schild, liegt über der Fläche
│   Spielfläche                │
└──────────────────────────────┘
```
**Startschirm** (gleich gebaut: Abbruch nur mit Maskottchen, Auswertung mit Satz statt Hinweis)
```
            (Maskottchen)
           Forscher-Labor
   10 Versuche. Überleg dir zuerst …
           [ Spiel starten ]
```
```
div.overlay.game-<id>  (Handy: .overlay--view)
  div.dialog.game-dialog.game-dialog--fixed   Spalte, feste Höhe (Handy: Raster, Kopf oben, Fläche darunter)
    div.game-head                       nur Handy (Vorlage `game-head`), Zeile, verteilt; Linie darunter
      h2.game-head__name                Zeile
        svg.panel__icon                  Würfel
        (Name des Spiels)
      button.head-link.game-head__link--all      „Alle Spiele“, rechts außen; nur solange das × des Spiels sichtbar ist
      button.head-link.game-head__link--quit   „Beenden“, rechts außen; nur solange „Abbrechen“ sichtbar ist
    button.close                         nur PC; rechts außen in der Titelzeile; `hidden` während des Spiels
    div.game-hud                        PC: Titelzeile, Zeile mit Umbruch, verteilt · Handy: liegt über, rechts oben in der Fläche, Zeile: nur die Punkte; mit `.game-hud--goal` Ziel und Punkte nebeneinander (das Ziel trägt dasselbe Schild: `--game-score-sign-…`)
      div.game-hud__target              Name des Spiels; während der Runde das Ziel, wenn das Spiel eins hat (Wörter fangen: „Fang alle <b>…</b>!“, dann `.game-hud--goal` am `div.game-hud`) · Handy: nur mit `.game-hud--goal`, als Schild wie die Punkte
      div.game-hud__right               Zeile · nur während des Spiels
        span.game-hud__score            „Punkte <b>3</b>“
        button.btn.btn--sm               „Abbrechen“ · nur PC
    div.game-fill                    füllt den Rest; alle Schirme übereinander (`grid-area: 1 / 1`), nur einer sichtbar
      (Spiel)                            eigenes Paket `lib/games/<id>/`
      div.game-screen                   Start, Abbruch, Auswertung: Spalte, mittig, Text mittig; scrollt nur am Handy oder bei niedrigem Bildschirm
        div.game-mascot                 Maskottchen als Erzähler ([Maskottchen](mascot.md), „Wo welche Figur was tut“)
        h2
        p
        button.btn.btn--primary          „Spiel starten“ (Auswertung: Knöpfe des Spiels)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.game-dialog` | `--window-width` | | 790px | 100% |
| `.game-dialog` | `--game-height` | height von `.game-dialog--fixed` (höchstens Bildschirm − 2 × `--sp-6`) | 560px | 100% |
| `.game-hud__target` | `--game-hud-title` | font-size (Gewicht 700) | `--fs-xl` | – |
| `.game-hud__target` | `--game-hud-title-color` | color (`b` darin: `--accent-text`) | `--text-strong` | – |
| `.game-hud--goal .game-hud__target` | `--game-hud-target-display` | display | – (Ruhewert an `.game-hud__target`: block) | block (ohne `.game-hud--goal`: none) |
| `.game-hud--goal .game-hud__target` | `--game-hud-title` | font-size (Gewicht 700) | – (Ruhewert an `.game-hud__target`: `--fs-xl`) | `--fs-sm` |
| `.game-hud--goal .game-hud__target` | `--game-hud-title-color` | color (`b` darin: `--accent-text`) | – (Ruhewert an `.game-hud__target`: `--text-strong`) | – (Ruhewert an `.game-hud__target`: `--text-strong`) |
| `.game-hud--goal` | `--game-hud-gutter` | gap Ziel → Punkte (Handy) | – | `gap-beside` |
| `.game-hud__right` | `--game-hud-gutter` | gap (keine Beziehung passt) | `--sp-5` | – |
| `.game-hud__right` | `--game-hud-size` | font-size | `--fs-lg` | – |
| `.game-hud__score` | `--game-score-color` | color (`b` darin: `--text-strong`) | `--text-muted` | wie PC |
| `.game-hud__score` | `--game-score-sign-inner` | padding (Schild) (keine Beziehung passt) | 0 | 3px 10px |
| `.game-hud__score` | `--game-score-sign-radius` | border-radius | 0 | `--r-pill` |
| `.game-hud__score` | `--game-score-sign-fill` | background | none | `--surface` 92 % auf transparent |
| `.game-hud__score` | `--game-score-sign-shadow` | box-shadow | none | `--shadow-sm` |
| `.game-hud__score` | `--game-score-size` | font-size | erbt | `--fs-sm` |
| `.game-head` | `--game-head-line` | border-bottom | – | 1px solid `--border` |
| `.game-head__name` | `--game-head-name` | font-size (Gewicht 800, line-height 1.5) | – | `--fs-xl` |
| `.game-head__name .panel__icon` | `--game-head-icon-color` | color (Größe 1em; fest grün wie das Spiele-Panel, denn der Akzent des Fensters ist der des Spiels) | – | `--green-text` |
| `.game-screen` | `--game-screen-gutter` | gap (keine Beziehung passt) | `--sp-3` | wie PC |
| `.game-screen h2` | `--game-screen-title` | font-size | `--fs-2xl` | wie PC |
| `.game-screen h2` | `--game-screen-title-color` | color | `--text-strong` | wie PC |
| `.game-screen p` | `--game-screen-text` | color (Breite höchstens `--text-measure`) | `--text-muted` | wie PC |
| `.game-mascot` | `--mascot-size` | Größe des Maskottchens | 120px | wie PC |

**Verhalten:** Das Fenster springt nicht, wenn der Schirm wechselt (feste Höhe, Schirme übereinander). × und „Alle Spiele“ nur vor und nach dem Spiel, „Abbrechen“ bzw. „Beenden“ nur währenddessen. Was über die Fläche hinaus fliegt (Konfetti), wird am Rand abgeschnitten.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.game-postit__strip` | `position: absolute`, oben, volle Breite des Post-its |
| `.game-hud` (Handy) | in derselben Rasterzelle wie die Spielfläche, rechts oben, 8 px vom Rand, vor der Fläche |
