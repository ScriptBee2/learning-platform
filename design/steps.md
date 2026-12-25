# Schritte: Textkarte von Player und Lösungsweg

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [mascot.md](mascot.md).
Beschreibt: `css/engine/explainer.css` (Textkarte, Schritte, Navigation).
**Werte:** `css/values/steps.css`.
**Inhalte:** die Schritte bringt der Player bzw. die Übung mit ([player.md](player.md), [exercise.md](exercise.md)). Knöpfe: `explainer.…`, `common.…`.

Die Textkarte des Erklär-Players. Der Lösungsweg der Übung nutzt dieselben Teile ([Übung](exercise.md), „Lösungsweg“); was er anders macht, steht dort.

```
div.expl-card                            Spalte    ← Textkarte (im Player rechts bzw. unter der Bühne)
  div.expl-card__head                Zeile
    div.expl-narrator                Figur
    div                              Spalte
      span.eyebrow.expl-card__step   „SCHRITT 1 VON 5“
      h3.expl-card__title
  div.expl-steps                     füllt den Rest, scrollt (breiter Player: `flex: 1 1 auto; min-height: 0`; schmaler Player: `flex: 1 1 0`; der Player ist fest hoch, `--dialog-height`); Raster (eine Zelle: alle Schritte liegen übereinander in `grid-area: 1 / 1`; nur `.on` wird gezeigt, die anderen `display: none`)
    section.on  (der jetzige Schritt)   Spalte (so hoch wie die Zelle, darum wirkt „unten angeschlagen“ am Merkkasten); alle `section` stehen in derselben Zelle (`grid-area: 1 / 1`, `.expl-steps` ist ein Raster; im Lösungsweg am Handy eine Spalte, Schema `expl-steps-display: flex`); nur der jetzige Schritt wird gezeigt, die übrigen haben `expl-steps-section-display: none` (Schema: none, `.on` flex). Die Höhe springt trotzdem nicht, weil der Player fest hoch ist; scrollen muss nur ein Schritt, der selbst zu lang ist
      p  (Text)
      ol.steps.steps--cards   Spalte  (im Text `<ol>`: Kärtchen mit Reihenfolge, z. B. eine Rechnung; im Text `<ul>`: Kärtchen ohne Reihenfolge, z. B. Fachbegriffe in Chemie, dann `ul.steps.steps--cards`)
        li  (je Kärtchen)            Zeile
          span.steps__num          1, 2, 3 … · Zeile, mittig; bei `ul`: `span.steps__num.steps__num--dot`, leer, kleiner Kreis mit dem Rahmen von `.steps__num`, oben auf Höhe der ersten Zeile
          span.steps__text        füllt den Rest
      p.hint                         Merkkasten, unten angeschlagen · Zeile
        span.steps__num            „!“ · Zeile, mittig
        span.steps__text          füllt den Rest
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
| `.expl-card` | `--text-card-fill` | background | `--surface-sunken` | wie breit |
| `.expl-steps` | `--explain-row` | line-height | `--lh-relaxed` | wie breit |
| `.expl-card` | `--text-card-container` | container-type (für die Grenze 400 px; bei 900 px Dialogbreite ist die Textkarte schmaler, die Punkte fallen dort weg) | inline-size | wie breit |
| `.expl-card` | `--text-card-border` | border | 1px solid `--border` | wie breit |
| `.expl-card` | `--text-card-radius` | border-radius | `--r-lg` | wie breit |
| `.expl-steps` | `--text-size` | font-size | `--fs-md` | wie breit |
| `.expl-steps b` | `--bold-color` | color (fett ohne Farbe = Allgemeines; zu einem Teil der Bühne gehört eine `st-…`-Klasse) | `--text-strong` | wie breit |
| `.steps--cards li, .hint` | `--small-card-fill` | background | `--surface` | wie breit |
| `.steps--cards li, .hint` | `--small-card-border` | border | 1px solid `--neutral` | wie breit |
| `.steps--cards li, .hint` | `--small-card-radius` | border-radius | 10px | wie breit |
| `.steps--cards li, .hint` | `--small-card-font` | color | `--text-strong` | wie breit |
| `.steps__num` | `--num-size` | width und height, Kreis | 22px | wie breit |
| `.steps__num` | `--num-border` | border | 1px solid `--neutral` | wie breit |
| `.steps__num` | `--num-fill` | background | transparent | wie breit |
| `.steps__num` | `--num-font` | font-size (Gewicht 700, `line-height: 1`) | `--fs-sm` | wie breit |
| `.steps__num` | `--num-color` | color | `--text` | wie breit |
| `.steps__num--dot` | `--num-size` | width und height, leerer Kreis | 10px | wie breit |
| `.steps__num--dot` | `--num-offset` | margin-top (Kreis mittig zur ersten Zeile) | calc((`--fs-md` × `--lh-relaxed` − 10px) / 2) | wie breit |
| `.expl-card__title` | `--step-title` | font-size | `--fs-xl` | wie breit |
| `.expl-card__title` | `--step-title-weight` | font-weight | `--weight-bold` | wie breit |
| `.expl-narrator` | `--narrator` | width und height des Rahmens und der Figur darin (`.expl-narrator .mascot-narrator`, immer gleich groß) | 64px | wie breit |
| `.expl-narrator` | `--mascot-size` | Größe der Figur (die Figur-Variablen leiten sich daraus ab, [Maskottchen](mascot.md)) | `--narrator` | wie breit |
| `.expl-nav` | `--nav-line` | border-top | 1px solid `--border` | wie breit |
| `.expl-dots` | `--dot-size` | width und height | 9px | wie breit |
| `.expl-dots span` | `--dot-fill` | background | `--border-strong` | wie breit |
| `.expl-dots span.on` | `--dot-fill` | | `--accent` | wie breit |

## Weitere Werte

| Klasse | Variable | wirkt auf | breit | schmal |
|---|---|---|---|---|
| `.expl-steps section > *` | `--hint-gap-bottom` | margin-bottom des Teils vor `.hint` | `gap-text-note-box` (nach `.steps--cards`: `gap-small-card`) | wie breit |
