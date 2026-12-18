# Schritte: Textkarte von Player und Lösungsweg

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md).
Beschreibt: `css/engine/explainer.css` (Textkarte, Schritte, Navigation).
**Inhalte:** die Schritte bringt der Player bzw. die Übung mit ([player.md](player.md), [uebung.md](uebung.md)). Knöpfe: `explainer.…`, `common.…`.

Die Textkarte des Erklär-Players. Der Lösungsweg der Übung nutzt dieselben Teile ([Übung](uebung.md), „Lösungsweg“); was er anders macht, steht dort.

```
div.expl-card                            Spalte    ← Textkarte (im Player rechts bzw. unter der Bühne)
  div.expl-card__head                Zeile
    div.expl-narrator                Figur
    div                              Spalte
      span.eyebrow.expl-card__step   „SCHRITT 1 VON 5“
      h3.expl-card__title
  div.expl-steps                     füllt den Rest, scrollt (breiter Player ohne feste Höhe: `flex: 1 1 auto; min-height: 0`, der Player wächst mit der Textkarte bis `--fenster-hoehe`; schmaler Player mit fester Höhe: `flex: 1 1 0`); Raster (eine Zelle: alle Schritte liegen übereinander in `grid-area: 1 / 1`, der höchste gibt die Höhe vor; nur `.on` ist sichtbar, die anderen `visibility: hidden`)
    section.on  (der jetzige Schritt)   Spalte (so hoch wie die Zelle, darum wirkt „unten angeschlagen“ am Merkkasten); alle `section` liegen in derselben Zelle (`grid-area: 1 / 1`, `.expl-steps` ist ein Raster), die übrigen sind unsichtbar (Schema `expl-steps-section-sichtbarkeit`: hidden, `.on` visible), damit die Höhe nicht springt; im Lösungsweg am Handy steht nur der jetzige Schritt da, die übrigen haben `expl-steps-section-anzeige: none` (dort ist `.expl-steps` eine Spalte, Schema `expl-steps-anzeige: flex`)
      p  (Text)
      ol.schritte.schritte--karten   Spalte
        li  (je Kärtchen)            Zeile
          span.schritte__nr          1, 2, 3 … · Zeile, mittig
          span.schritte__text        füllt den Rest
      p.hint                         Merkkasten, unten angeschlagen · Zeile
        span.schritte__nr            „!“ · Zeile, mittig
        span.schritte__text          füllt den Rest
  div.expl-nav                       Zeile mit Umbruch, verteilt, unten angeschlagen (bei vier Teilen stehen die Punkte nicht genau mittig, so ist es)
    button.btn                       „← Zurück“; im ersten Schritt gesperrt (`:disabled`), außer der Player wurde aus einer Karte geöffnet: dann aktiv, er führt zurück zur Karte
    div.expl-dots                    Zeile · nur hier: fällt weg, wenn die Textkarte schmaler als 400 px ist
      span  (je Schritt)
    button.btn                       „↻“
    button.btn.btn--primary          „Weiter →“; am Ende „Weiter mit …“ (`next`)
```

Die Spalten heißen wie im Player „breit“ und „schmal“ (eigene Grenzen des Players, [Player](player.md)); im Lösungsweg gelten dafür PC und Handy.

| Klasse | Variable | wirkt auf | breit | schmal |
|---|---|---|---|---|
| `.expl-card` | `--textkarte-flaeche` | background | `--surface-sunken` | wie breit |
| `.expl-steps` | `--erklaer-zeile` | line-height | `--lh-relaxed` | wie breit |
| `.expl-card` | `--textkarte-container` | container-type (für die Grenze 400 px; bei 900 px Dialogbreite ist die Textkarte schmaler, die Punkte fallen dort weg) | inline-size | wie breit |
| `.expl-card` | `--textkarte-rand` | border | 1px solid `--border` | wie breit |
| `.expl-card` | `--textkarte-radius` | border-radius | `--r-lg` | wie breit |
| `.expl-steps` | `--text-groesse` | font-size | `--fs-md` | wie breit |
| `.expl-steps b` | `--fett-farbe` | color | `--mark` | wie breit |
| `.schritte--karten li, .hint` | `--kaertchen-flaeche` | background | `--surface` | wie breit |
| `.schritte--karten li, .hint` | `--kaertchen-rand` | border | 1px solid `--neutral` | wie breit |
| `.schritte--karten li, .hint` | `--kaertchen-radius` | border-radius | 10px | wie breit |
| `.schritte--karten li, .hint` | `--kaertchen-schrift` | color | `--text-strong` | wie breit |
| `.schritte__nr` | `--nr-groesse` | width und height, Kreis | 22px | wie breit |
| `.schritte__nr` | `--nr-rand` | border | 1px solid `--neutral` | wie breit |
| `.schritte__nr` | `--nr-flaeche` | background | transparent | wie breit |
| `.schritte__nr` | `--nr-schrift` | font-size (Gewicht 700, `line-height: 1`) | `--fs-sm` | wie breit |
| `.schritte__nr` | `--nr-farbe` | color | `--text` | wie breit |
| `.expl-card__title` | `--schritt-titel` | font-size | `--fs-xl` | wie breit |
| `.expl-card__title` | `--schritt-titel-gewicht` | font-weight | 700 | wie breit |
| `.expl-narrator` | `--erzaehler` | width und height | 64px | wie breit |
| `.expl-nav` | `--nav-linie` | border-top | 1px solid `--border` | wie breit |
| `.expl-dots` | `--punkt-groesse` | width und height | 9px | wie breit |
| `.expl-dots span` | `--punkt-flaeche` | background | `--border-strong` | wie breit |
| `.expl-dots span.on` | `--punkt-flaeche` | | `--accent` | wie breit |
