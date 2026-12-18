# Spiele: Auswahl und Rahmen

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md).
Beschreibt: `css/engine/spiele.css`.
**Inhalte:** Auswahl aus `data/content/<fach>/<stufe>/<thema>/spiele.json`, Texte unter `<fach>.<thema>.spiel.…`; Rahmen: `spiele.…`. Der Inhalt eines Spiels steht in seinem Paket `spiele/<id>/` (z. B. `forscherlabor-versuche.js`), seine Texte ebenfalls in `i18n/`. Aufbau der Datei: `docs/architektur.md`, „Inhalte“ und „Spiele“.

## Spiele: Auswahl und Rahmen (`css/engine/spiele.css`, `js/engine/spiele.js`, `html/vorlagen/spiele.html`)

Auswahl und Rahmen sind bei allen Spielen gleich. Nur das Spiel selbst (Spielfläche, Antwort-Knöpfe, Merkzettel; Paket `spiele/<id>/`) ist je Spiel eigen und steht nicht in diesem Dokument. Abstände wie im Lern-Fenster: Titelzeile mit × nach [Abstände](../DESIGN.md#abstände), Inhalt mit dem Rand Dialog.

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
div.overlay#spielChoose  (Handy: .overlay--ansicht)
  div.dialog.spiel-choose                Spalte
    button.close                         nur PC; Titelzeile mit × (sonst nichts darin), rechts außen
    div.spiel-choose__head               Text mittig (Handy: links, Linie darunter wie `.start__title`)
      h2#spielChooseTitle                Zeile
        svg.panel__icon                  Würfel, nur Handy
        „Welches Spiel?“
    div.spiel-grid                       Zeile mit Umbruch, mittig (Handy: Spalte, Kinder volle Breite)
      button.spiel-postit.accent-<x>  (je Spiel; nicht spielbar: div.spiel-postit.spiel-postit--soon)   Spalte, mittig, Text mittig (Handy: Zeile, links), gedreht; Bezugsrahmen des Streifens
        span.spiel-postit__streifen      liegt über, oben, volle Breite (heute `::before`: Arbeitsliste CSS)
        span.spiel-postit__icon          Emoji aus den Daten
        span.spiel-postit__title
        span.spiel-postit__badge         nur bei `.spiel-postit--soon`: „Bald“
```
Abstände: Titelzeile → Titel `abstand-titel-inhalt`, Titel → Raster `abstand-abschnitt`, Raster → Unterkante und seitlich Rand Dialog (Handy: Ansicht). Heute steht der Titel 8 px unter der Kante neben dem ×, darunter 32 px, unter dem Raster 24 px: Arbeitsliste CSS.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.spiel-choose` | `--fenster-breite` | | 560px | 100% |
| `.spiel-choose__head h2` | `--spiel-choose-titel` | font-size (Gewicht 800) | erbt (h2) | `--fs-xl` |
| `.spiel-choose__head h2` | `--spiel-choose-linie` | border-bottom | none | 1px solid `--border` |
| `.spiel-choose__head .panel__icon` | `--spiel-choose-icon` | width und height | – | 1em |
| `.spiel-choose__head .panel__icon` | `--spiel-choose-icon-farbe` | color | – | `--accent-text` |
| `.spiel-grid` | `--spiel-grid-luecke` | gap | `--sp-12` | 20px |
| `.spiel-postit` | `--spiel-postit-breite` | width | 190px | 100% |
| `.spiel-postit` | `--spiel-postit-hoehe` | min-height | – | 84px |
| `.spiel-postit` | `--spiel-postit-innen` | padding (oben samt Streifen) | `--sp-8` `--sp-4` `--sp-5` | 22px `--sp-5` 10px |
| `.spiel-postit` | `--spiel-postit-luecke` | gap Icon → Titel | `--sp-2` | `--sp-4` |
| `.spiel-postit` | `--spiel-postit-flaeche` | background | `--surface` | wie PC |
| `.spiel-postit` | `--spiel-postit-rand` | border | 1px solid `--border` | wie PC |
| `.spiel-postit` | `--spiel-postit-radius` | border-radius | `--r-md` | wie PC |
| `.spiel-postit` | `--spiel-postit-schatten` | box-shadow | `--shadow-sm` | wie PC |
| `.spiel-postit` | `--spiel-postit-dreh` | rotate (ungerade Post-its) | -1.6deg | -0.6deg |
| `.spiel-postit:nth-child(even)` | `--spiel-postit-dreh` | | 1.6deg | 0.6deg |
| `.spiel-postit:not(.spiel-postit--soon):hover` | `--spiel-postit-dreh` | (richtet sich auf) | 0deg | – |
| `.spiel-postit:not(.spiel-postit--soon):hover` | `--spiel-postit-heben` | translate | 0 -5px | – |
| `.spiel-postit:not(.spiel-postit--soon):hover` | `--spiel-postit-schatten` | | `--shadow-md` | – |
| `.spiel-postit__streifen` | `--spiel-streifen-hoehe` | height | 14px | 10px |
| `.spiel-postit__streifen` | `--spiel-streifen-flaeche` | background | `--accent` | wie PC |
| `.spiel-postit__icon` | `--spiel-postit-icon` | font-size (line-height 1) | 36px | wie PC |
| `.spiel-postit__title` | `--spiel-postit-titel` | font-size (Gewicht 800) | `--fs-lg` | wie PC |
| `.spiel-postit__title` | `--spiel-postit-titel-farbe` | color | `--text-strong` | wie PC |
| `.spiel-postit--soon` | `--spiel-postit-blass` | opacity | 0.7 | wie PC |
| `.spiel-postit__badge` | `--spiel-badge-flaeche` | background (Pille, Rand Pille) | Akzent 22 % auf `--surface` | wie PC |
| `.spiel-postit__badge` | `--spiel-badge-groesse` | font-size (Gewicht 700) | `--fs-xs` | wie PC |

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
div.overlay.spiel-<id>  (Handy: .overlay--ansicht)
  div.dialog.spiel-dialog.spiel-dialog--fest   Spalte, feste Höhe (Handy: Raster, Kopf oben, Fläche darunter)
    div.spiel-kopf                       nur Handy (Vorlage `spiel-kopf`), Zeile, verteilt; Linie darunter
      h2.spiel-kopf__name                Zeile
        svg.panel__icon                  Würfel
        (Name des Spiels)
      button.kopf-link.spiel-kopf__link--alle      „Alle Spiele“, rechts außen; nur solange das × des Spiels sichtbar ist
      button.kopf-link.spiel-kopf__link--beenden   „Beenden“, rechts außen; nur solange „Abbrechen“ sichtbar ist
    button.close                         nur PC; rechts außen in der Titelzeile; `hidden` während des Spiels
    div.spiel-hud                        PC: Titelzeile, Zeile mit Umbruch, verteilt · Handy: liegt über, rechts oben in der Fläche, nur die Punkte
      div.spiel-hud__target              Name des Spiels · nur PC
      div.spiel-hud__right               Zeile · nur während des Spiels
        span.spiel-hud__score            „Punkte <b>3</b>“
        button.btn.btn--sm               „Abbrechen“ · nur PC
    div.spiel-flaeche                    füllt den Rest; alle Schirme übereinander (`grid-area: 1 / 1`), nur einer sichtbar
      (Spiel)                            eigenes Paket `spiele/<id>/`
      div.spiel-screen                   Start, Abbruch, Auswertung: Spalte, mittig, Text mittig; scrollt nur am Handy oder bei niedrigem Bildschirm
        div.spiel-mascot                 Maskottchen als Erzähler ([Maskottchen](maskottchen.md), „Wo welche Figur was tut“)
        h2
        p
        button.btn.btn--primary          „Spiel starten“ (Auswertung: Knöpfe des Spiels)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.spiel-dialog` | `--fenster-breite` | | 790px | 100% |
| `.spiel-dialog` | `--spiel-hoehe` | height von `.spiel-dialog--fest` (höchstens Bildschirm − 2 × `--sp-6`) | 560px | 100% |
| `.spiel-hud__target` | `--spiel-hud-titel` | font-size (Gewicht 700) | `--fs-xl` | – |
| `.spiel-hud__target` | `--spiel-hud-titel-farbe` | color (`b` darin: `--accent-text`) | `--text-strong` | – |
| `.spiel-hud__right` | `--spiel-hud-luecke` | gap | `--sp-5` | – |
| `.spiel-hud__right` | `--spiel-hud-groesse` | font-size | `--fs-lg` | – |
| `.spiel-hud__score` | `--spiel-score-farbe` | color (`b` darin: `--text-strong`) | `--text-muted` | wie PC |
| `.spiel-hud__score` | `--spiel-score-schild` | Schild: padding, border-radius, background, box-shadow | – | 3px 10px · `--r-pill` · `--surface` 92 % auf transparent · `--shadow-sm` |
| `.spiel-hud__score` | `--spiel-score-groesse` | font-size | erbt | `--fs-sm` |
| `.spiel-kopf` | `--spiel-kopf-linie` | border-bottom | – | 1px solid `--border` |
| `.spiel-kopf__name` | `--spiel-kopf-name` | font-size (Gewicht 800, line-height 1.5) | – | `--fs-xl` |
| `.spiel-kopf__name .panel__icon` | `--spiel-kopf-icon-farbe` | color (Größe 1em) | – | `--green-text` |
| `.spiel-screen` | `--spiel-screen-luecke` | gap | `--sp-3` | wie PC |
| `.spiel-screen h2` | `--spiel-screen-titel` | font-size | `--fs-2xl` | wie PC |
| `.spiel-screen h2` | `--spiel-screen-titel-farbe` | color | `--text-strong` | wie PC |
| `.spiel-screen p` | `--spiel-screen-text` | color (Breite höchstens `--text-measure`) | `--text-muted` | wie PC |
| `.spiel-mascot` | `--mascot-size` | Größe des Maskottchens | 120px | wie PC |

**Verhalten:** Das Fenster springt nicht, wenn der Schirm wechselt (feste Höhe, Schirme übereinander). × und „Alle Spiele“ nur vor und nach dem Spiel, „Abbrechen“ bzw. „Beenden“ nur währenddessen. Was über die Fläche hinaus fliegt (Konfetti), wird am Rand abgeschnitten.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.spiel-postit__streifen` | `position: absolute`, oben, volle Breite des Post-its |
| `.spiel-hud` (Handy) | in derselben Rasterzelle wie die Spielfläche, rechts oben, 8 px vom Rand, vor der Fläche |
