# Lernkarten, Karte im Dialog, Text-Modus, Bilder

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [steps.md](steps.md).
Beschreibt: `css/engine/flashcards.css`, `css/engine/rule-cards.css` (Dialog, Text-Modus).
**Werte:** `css/values/cards.css`.
**Inhalte:** `data/content/<subject>/<level>/<topic>/flashcards.json`, Texte unter `<subject>.<topic>.flashcard.…`; Rückseite aus der Lochkarte (`data/content/<subject>/<level>/<topic>/rule-cards.json`). Oberfläche: `flashcards.…`, `card.…`. Aufbau der Datei: [data.md](data.md#lernkarten).

## Lernkarten-Kasten (`css/engine/flashcards.css`)

Fertiger Baustein ([Fertige Bausteine](../DESIGN.md#fertige-bausteine)), gebaut von `fillCardBox` (`js/engine/flashcards.js`). Ein Karteikasten von vorn gesehen, volle Breite des Panels. Die Karten stehen hintereinander, jede `--card-step` tiefer als die davor; die Front verdeckt ihre unteren Enden.

```
div.card-box                             Bezugsrahmen; oben Luft zum Herausziehen (`--box-room`)
  div.card-box__cards                    Spalte; Höhe aus der Anzahl (`--n`, setzt JS als `style`); PC: schneidet unten hinter der Front ab · Handy: läuft unten in einen Verlauf aus
    button.card-box__card  (je Karte)    Block, volle Breite, überlappt die vorige Karte (`margin-top: calc(var(--card-step) - var(--card-h))`, die erste 0); Farbe über `--accent`
      span.card-box__sheet               liegt über (oben `--sheet-top`, links, rechts und unten 0): die Karte selbst, Kopfstreifen und Linien
      span.card-box__tab                 liegt über (oben 0; ungerade Karten links 10 px, gerade rechts 10 px): Reiter; reicht 3 px in den Kopfstreifen und deckt dort die Kartenkante ab, Reiter und Streifen sind ein Stück
      span.card-box__peek                liegt über (links 14 px, oben 34 px), nur bei Hover/Fokus: „Karte öffnen →“ · nur PC
  div.card-box__front                    nur PC; Zeile, mittig; schiebt sich 22 px über die unteren Kartenenden, liegt davor
    div.card-box__label                  Messing-Etikett: Zeile, mittig
      i  (Niete)
      span                               „5 Karten“
      i  (Niete)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.card-box` | `--card-step` | Versatz Karte → Karte | 32px | 56px |
| `.card-box` | `--box-room` | padding-top | 20px | 8px |
| `.card-box__cards` | `--box-height` | height | calc((var(--n) - 1) * var(--card-step) + 66px) | calc((var(--n) - 1) * var(--card-step) + 150px) |
| `.card-box__cards` | `--box-page` | margin links und rechts | 4px | 0 |
| `.card-box__cards` | `--box-cut` | clip-path (oben Platz zum Herausziehen) | inset(-60px -24px 12px -24px) | none |
| `.card-box__cards` | `--box-runout` | mask-image | none | linear-gradient(to bottom, `--black` calc(100% - 110px), transparent) |
| `.card-box__card` | `--card-h` | height | 120px | 220px |
| `.card-box__card` | `--tab` | background von Reiter und Kopfstreifen | Akzent 30 % auf `--surface` | wie PC |
| `.card-box__card:is(:hover, :focus-visible)` | `--tab` | (Reiter kräftiger) | Akzent 60 % auf `--surface` | – |
| `.card-box__card:is(:hover, :focus-visible)` | `--card-out` | transform | translateY(-26px) | – |
| `.card-box__sheet` | `--sheet-top` | top | 24px | 35px |
| `.card-box__sheet` | `--cb-fill` | background: Kopfstreifen 7 px `--tab`, darunter ab 12 px alle 16 px eine Linie 1 px `--card-rule`, Grund `--surface` | (Verlauf) | wie PC |
| `.card-box__sheet` | `--cb-border` | border oben, links, rechts (unten keiner) | 1.5px solid `--sidebar-edge` | wie PC |
| `.card-box__sheet` | `--cb-radius` | border-radius | 4px 4px 0 0 | wie PC |
| `.card-box__sheet` | `--cb-shadow` | box-shadow | none | `--shadow-tab-calm` |
| `.card-box__card:is(:hover, :focus-visible) .card-box__sheet` | `--cb-shadow` | | `--shadow-tab` | – |
| `.card-box__tab` | `--tab-height` | height | 27px | 38px |
| `.card-box__tab` | `--tab-inner` | padding | 3px 9px 0 | 7px 16px 0 |
| `.card-box__tab` | `--tab-border` | border oben, links, rechts (unten keiner) | 1.5px solid `--sidebar-edge` | wie PC |
| `.card-box__tab` | `--tab-radius` | border-radius | 8px 8px 0 0 | wie PC |
| `.card-box__tab` | `--tab-size` | font-size (Gewicht 700, Farbe `--accent-text`; eine Zeile, zu lang mit …, höchstens 94 % breit) | `--fs-sm` | 1.02rem |
| `.card-box__peek` | `--peek-font` | font (Kalam 700, Farbe `--accent-text`) | `--fs-sm` | – |
| `.card-box__front` | `--front-height` | height | 46px | – |
| `.card-box__front` | `--front-fill` | background | `--wood-face` | – |
| `.card-box__front` | `--front-border` | border | 1.5px solid `--sidebar-edge` | – |
| `.card-box__front` | `--front-radius` | border-radius | 4px 4px 10px 10px | – |
| `.card-box__label` | `--tag-fill` | background (Rand 1.5px solid `--sidebar-edge`, Radius 4px, innen 3px 6px, Lücke 6px) | `--brass` | – |
| `.card-box__label span` | `--tag-sign` | background (innen 0 12px, Radius 2px; Schrift Kalam 700 `--fs-sm` `--ink`) | `--surface` | – |
| `.card-box__label i` | `--rivet-fill` | background (4 × 4 px, Kreis) | `--brass-dark` | – |

**Verhalten:** PC: Hover oder Fokus zieht die Karte 26 px heraus, Reiter kräftiger, Schatten, „Karte öffnen →“ erscheint. Handy: kein Herausziehen, keine Front; Antippen öffnet die Karte.

## Die Karte im Dialog

Lern- und Lochkarte sind derselbe Dialog.

```
┌────────────────────────────────────┐
│ Rechenreihenfolge              [×] │  ← Titelzeile, farbig
├────────────────────────────────────┤
│ ┃ Klammer → Potenz → Punkt → Strich│  ← Merksatz
│                                    │
│ Beispiel                           │
│ 2 + 3 · 4 = 14                     │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ ▶  Schritt für Schritt         │ │  ← Erklär-Knopf
│ │    Erklärung ansehen           │ │
│ └────────────────────────────────┘ │
│                                    │  (Inhalt scrollt)
└────────────────────────────────────┘
```
```
div.dialog.bigcard                       Spalte
  div.bigcard__title                     Zeile          ← Titelzeile
    span.bigcard__text                   füllt den Rest; der Titeltext, mit `id` als Ziel von `aria-labelledby`
    button.close.close--on-accent        rechts außen
  div.bigcard__body.prose                Spalte, füllt den Rest, scrollt (Lochkarte: `.rule-detail` statt `.prose`)
    (Rückseite: Lernkarte oder Lochkarte, siehe unten)
```
**Rückseite der Lernkarte**
```
div.bigcard__body                        Spalte
  p.key-fact
  p                                      optional ein Satz
  ul.formula-list                        Spalte
    li  (je Formel)                      Spalte
      span.formula-list__label         z. B. „Beispiel“ (eigene Zeile über der Formel)
      span.formula-list__math            scrollt quer
  ul.card-list                           optional · Spalte, Punkte mit Aufzählungszeichen (•), eingerückt (Einrückung von Listen)
  div.card-example.card-example--images  optional, Spalte
    div.card-example__item  (je Bild)    Spalte, mittig, füllt den Rest; darin `svg` (viewBox aus der SVG-Datei selbst, siehe „Bilder einsetzen“ unten; Maße aus der Tabelle)
      (Bild)
      span.card-example__cap
  button.sbs-button  oder  ul.sbs-rows
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.bigcard` | `--bigcard-height` | height | calc(100dvh − 2 · `--sp-16`) | 100dvh |
| `.bigcard` | `--window-width` | (Grundbreite des Dialogs) | 480px | 100% |
| `.bigcard` | `--dialog-radius` | | `--r-xl` | 0 |
| `.bigcard__title` | `--title-fill` | background | Akzent 30 % | wie PC |
| `.bigcard__title` | `--title-size` | font-size | `--fs-2xl` | wie PC |
| `.bigcard__title` | `--title-font` | color | `--accent-text` | wie PC |
| `.bigcard__title` | `--title-weight` | font-weight | `--weight-heading` | wie PC |
| `.bigcard__title` | `--title-top` | padding-top zusätzlich | 0 | env(safe-area-inset-top) |
| `.key-fact` | `--key-fact-fill` | background | `--surface-sunken` | wie PC |
| `.key-fact` | `--key-fact-line` | border-left | 4px solid `--accent` | wie PC |
| `.key-fact` | `--key-fact-size` | font-size | `--fs-md` | wie PC |
| `.key-fact` | `--key-fact-weight` | font-weight | `--weight-text` | wie PC |
| `.key-fact` | `--key-fact-color` | color | erbt (`--text`) | wie PC |
| `.key-fact` | `--key-fact-radius` | border-radius | 0 `--r-md` `--r-md` 0 | wie PC |
| `.formula-list__label` | `--label-size` | font-size | `--fs-sm` | wie PC |
| `.formula-list__label` | `--label-weight` | font-weight | `--weight-choice` | wie PC |
| `.formula-list__label` | `--label-color` | color | `--text-muted` | wie PC |
| `.card-list` | `--prose-row` | | `--lh-relaxed` | wie PC |
| `.formula-list__math` | `--formula-size` | font-size | `--fs-lg` | wie PC |
| `.card-example--images` | `--image-height` | height der Bilder | auto | wie PC |
| `.card-example--images` | `--image-max` | max-height der Bilder | 150px | wie PC |
| `.card-example--images` | `--image-width` | width der Bilder (dazu immer `max-width: 100%`) | 80% | wie PC |
| `.card-example--images` | `--images-line` | border-top | 1px solid `--border` | wie PC |
| `.card-example__cap` | `--cap-size` | font-size | `--fs-sm` | wie PC |
| `.card-example__cap` | `--cap-color` | color | `--text-muted` | wie PC |

Alle Fächer gleich, keine Größen-Klasse. Am Handy füllt die Karte den ganzen Schirm (Overlay-Rand 0).

### Lernkarte mit Bild

Heute die Lernkarten der Chemie. Hat eine Karte in den Daten `words` (dazu `picture`), zeigt sie statt der Rückseite oben nur: **Bild → ein Satz → Knopf**. Keine Stichpunkte, kein grauer Kasten: Die Einzelheiten stehen in der Schritt-für-Schritt-Erklärung. Satz und Abstände wie auf der Rückseite der Lochkarte (Strich nur so hoch wie der Text).
```
div.bigcard__body.card-front             Spalte
  div.card-front__image                  mittig; darin `svg` aus `picture`: volle Breite, Höhe nach der viewBox, höchstens die Höhe aus der Tabelle (breite Bilder füllen die Breite, hohe werden begrenzt)
  p.card-front__words                    der Satz (`words`), Strich links · Abstand nach oben `gap-image`
  button.sbs-button                      „Schritt für Schritt“ (`explainBtn`) · Abstand `gap-box`; gibt es die Erklärung noch nicht (`explainSoon: true`), steht er gesperrt da (`:disabled`, Deckkraft `--btn-locked`)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.card-front__image svg` | `--card-front-image-max` | max-height (dazu `width: 100%`, `height: auto`) | 190px | wie PC |
| `.card-front__image svg[data-width="full"]` | `--card-front-image-max` | (breite Bilder mit viel Text: immer volle Breite) | none | wie PC |
| `.card-front__words` | `--card-front-words-line` | border-left | 3px solid `--accent` | wie PC |
| `.card-front__words` | `--card-front-words-size` | font-size | `--fs-lg` | wie PC |
| `.card-front__words` | `--card-front-words-row` | line-height | `--lh-relaxed` | wie PC |
| `.card-front .st-red` | `--card-front-st-red` | color | `--draw-red-600` | wie PC |
| `.card-front .st-blue` | `--card-front-st-blue` | color | `--draw-blue-600` | wie PC |
| `.card-front .st-green` | `--card-front-st-green` | color | `--draw-green-vivid` | wie PC |
| `.card-front .st-yellow` | `--card-front-st-yellow` | color | `--draw-yellow-600` | wie PC |
| `.card-front .st-orange` | `--card-front-st-orange` | color | `--draw-amber-600` | wie PC |
| `.card-front .st-cyan` | `--card-front-st-cyan` | color | `--draw-cyan-600` | wie PC |

**Farbige Schlagwörter:** Ein Wort im Satz ist so gefärbt wie sein Ding im Bild (`<b class="st-…">`), nur was man im Bild in dieser Farbe sieht, höchstens zwei bis drei Wörter. Die Töne sind heller als auf der Lochkarte, passend zu den freundlichen Bildern.

**Bilder** (`tools/images/chemistry.py`, `flashcards()`, Dateien `card-….svg`): freundlicher als die Lochkarten-Bilder. Außenschalen leuchten cyan wie in der Oktettregel, innere Elektronen grau, die Bindung ein grüner Strich, Atomkerne in der Farbe ihrer Stoffgruppe mit Gesicht wie auf der Bühne. Die Lewis-Schreibweise steht hier im Kartenstil (Symbol im hellen Kreis, gelbe Punkte); in den Erklärungen bleibt sie wie im Schulbuch. Das Schalenmodell zeigt alle Elektronen gelb (es geht um das ganze Modell).

**Rückseite der Lochkarte: Bild → Merksatz → Beispiel. Mehr nicht.**
```
┌────────────────────────────────────┐
│ Punkt vor Strich               [×] │
├────────────────────────────────────┤
│         [   Bild (SVG)   ]         │  ← ohne Kasten, 110 px hoch
│ ┃ Multiplikation und Division      │  ← Merksatz
│ ┃ vor Addition und Subtraktion.    │
│ ┌────────────────────────────────┐ │
│ │ BEISPIEL                       │ │
│ │ 2 + 3 · 4 = 2 + 12 = 14        │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```
```
div.bigcard__body.rule-detail            Spalte
  figure.rule-detail__image               Zeile, mittig
    svg
  p.rule-detail__words                   der Merksatz (kein Kasten: ohne Fläche, nur Linie links → Text; Gewicht 400, Farbe erbt)
  section.rule-detail__box               Spalte; trägt den Rand Kasten
    h3.eyebrow                           „Beispiel“ bzw. „Beispiele“
    ul.math-lines                        Spalte
      li  (je Zeile)                     Zeile mit Umbruch, Grundlinie
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-detail__image svg` | `--image-height` | height | 110px | wie PC |
| `.rule-detail__image svg[data-width="full"]` | `--image-height` | | auto | wie PC |
| `.rule-detail__image svg` | `--image-width` | width | auto | wie PC |
| `.rule-detail__image svg[data-width="full"]` | `--image-width` | | 100% | wie PC |
| `.rule-detail__image svg[data-width="plane"]` | `--image-height` | | auto | wie PC |
| `.rule-detail__image svg[data-width="plane"]` | `--image-width` | | 260px | wie PC |
| `.rule-detail__words` | `--words-line` | border-left | 3px solid `--accent` | wie PC |
| `.rule-detail__words` | `--words-size` | font-size | `--fs-lg` | wie PC |
| `.rule-detail__words` | `--prose-row` | | `--lh-relaxed` | wie PC |
| `.rule-detail__box` | `--box-fill` | background | `--surface-sunken` | wie PC |
| `.rule-detail__box` | `--box-radius` | border-radius | `--r-md` | wie PC |

`data-width="plane"`: Koordinatensysteme der Lochkarten (heute lineare Funktionen), alle 7 × 7 Kästchen und 400 breit gezeichnet (`tools/images/math.py`), so stehen sie auf jeder Karte gleich groß und kleiner als ein Bild über die ganze Breite.

Typische Fehler stehen nicht auf Lochkarten (sie werden Fallen im Quiz; der Test verbietet `mistake`/`mistakes`). Sprachen (Text-Modus) haben kein Bild. Bilder entstehen gemeinsam mit dem Nutzer, Karte für Karte.
**Übergang: lange Rückseite (Mathe Termumformung und lineare Funktionen).** Eine Lochkarte mit `formula` bekommt die alte, lange Rückseite; ohne `formula`, aber mit `keyFact`, die kurze. Sie wird Karte für Karte auf die kurze umgestellt, sobald die Bilder da sind. Neue Karten bekommen nur die kurze. Hat sie `image`, steht das Bild oben, vor dem Formelkasten, wie bei der kurzen. Im Titel des Dialogs steht `title` (gibt es kein `title`: `label`).

```
┌────────────────────────────────────┐
│ Gemeinsamen Faktor ausklammern [×] │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │   a·b + a·c = a(b + c)         │ │  ← Formel-Kasten, Formel mittig
│ │   für a ≠ 0                    │ │  ← Bedingung (optional), klein, grau
│ └────────────────────────────────┘ │
│ ┃ Den Faktor, der in allen …       │  ← In Worten (wie der Merksatz)
│ ① Den größten gemeinsamen …        │  ← Schritte (optional), Linie zwischen den Zeilen
│ ─────────────────────────────────  │
│ ② Diesen Faktor vor die Klammer …  │
│ ┌────────────────────────────────┐ │
│ │ WARUM?                         │ │  ← oder `whyLabel`
│ │ Ausklammern ist das …          │ │
│ │ (a+b)² = a² + 2ab + b²         │ │  ← Herleitung (optional), linksbündig
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ BEISPIELE                      │ │
│ │ 6x³ + 4x² = 2x²(3x + 2)  Notiz │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```
```
div.bigcard__body.rule-detail            Spalte (Kasten → Kasten: `gap-box`)
  figure.rule-detail__image              optional, wie bei der kurzen Karte; Bild → Formel: `gap-image`
  div.math-block                         Spalte, Text mittig; trägt den Rand Kasten seitlich
    (Formel, `MathTex.tex(formula, true)`)
    p.rule-detail__condition             optional: `MathTex.html(condition)`
  p.rule-detail__words                   `MathTex.html(inWords)`; wie der Merksatz der kurzen Karte
  ol.steps.steps--lines                  optional · Spalte
    li  (je Schritt)                     Zeile, Grundlinie; Linie unten (nicht beim letzten)
      span.steps__num                    1, 2, 3 … · Kreis, Zahl mittig
      span.steps__text                   füllt den Rest; `MathTex.html(step)`
  section.rule-detail__box               Spalte; trägt den Rand Kasten
    h3.eyebrow                           `whyLabel`, sonst „Warum?“ (`rule-cards.why`)
    p                                    `MathTex.html(why)`
    div.rule-detail__derivation          optional: `MathTex.tex(derivation, true)`, linksbündig
  section.rule-detail__box               „Beispiel“ bzw. „Beispiele“, wie bei der kurzen Karte
    h3.eyebrow
    ul.math-lines
      li                                 `MathTex.big(tex)` + span.math-lines__note
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-detail .math-block` | `--block-fill` | background | `--surface-sunken` | wie PC |
| `.rule-detail .math-block` | `--block-radius` | border-radius | `--r-md` | wie PC |
| `.rule-detail .math-block` | `--block-inner` | padding (oben/unten · seitlich) (keine Beziehung passt) | `--sp-5` · `pad-box` | wie PC |
| `.rule-detail .math-block` | `--block-size` | font-size | `--fs-xl` | wie PC |
| `.rule-detail .math-block` | `--block-color` | color | `--text-strong` | wie PC |
| `.rule-detail__condition` | `--condition-gap` | margin-top (Formel → Bedingung) (keine Beziehung passt) | `--sp-2` | wie PC |
| `.rule-detail__condition` | `--condition-size` | font-size (Gewicht 400) | `--fs-sm` | wie PC |
| `.rule-detail__condition` | `--condition-color` | color | `--text-muted` | wie PC |
| `.steps--lines li` | `--line-inner` | padding oben/unten (seitlich 0) (keine Beziehung passt) | `--sp-2` | wie PC |
| `.steps--lines li` | `--line-gutter` | gap Nummer → Text (keine Beziehung passt) | `--sp-3` | wie PC |
| `.steps--lines li` | `--line-rule` | border-bottom (nicht am letzten `li`) | 1px solid `--border` | wie PC |
| `.steps--lines .steps__num` | `--num-size` | width und height, Kreis | 1.5rem | wie PC |
| `.steps--lines .steps__num` | `--num-fill` | background | Akzent 18 % auf transparent | wie PC |
| `.steps--lines .steps__num` | `--num-font` | font-size (Gewicht 700) | `--fs-xs` | wie PC |
| `.steps--lines .steps__num` | `--num-color` | color | `--text-strong` | wie PC |

**Farben in Formel, Text und Beispiel** (heute die Lochkarten der Termumformung und der linearen Funktionen: Bild, Formel, ein kurzer Text, ein Beispiel; ohne Schritte und „Warum?“): Der Teil, um den es geht, hat in allen drei dieselbe Farbe. In Formeln `\st{blue}{…}` (Makro in `js/core/math.js`, wird zu `\htmlClass{st-blue}{…}`, nur die Farbwörter der Bühne), im Text `<b class="st-blue">…</b>` (nur das Schlüsselwort). Die Farbwörter sind die der Bühne ([Schrift und Farben auf der Bühne](player.md#schrift-und-farben-auf-der-bühne)), die Töne die dunklen der Bilder (`tools/images/`), damit Formel und Zeichnung gleich aussehen.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-detail .st-red` | `--rule-st-red` | color | `--danger-text` | wie PC |
| `.rule-detail .st-purple` | `--rule-st-purple` | color | `--purple-text` | wie PC |
| `.rule-detail .st-blue` | `--rule-st-blue` | color | `--blue-text` | wie PC |
| `.rule-detail .st-green` | `--rule-st-green` | color | `--green-text` | wie PC |
| `.rule-detail .st-yellow` | `--rule-st-yellow` | color | `--draw-yellow-600` | wie PC |
| `.rule-detail .st-orange` | `--rule-st-orange` | color | `--draw-amber-700` | wie PC |
| `.rule-detail .st-cyan` | `--rule-st-cyan` | color | `--draw-cyan-700` | wie PC |
| `.steps--lines .steps__num` | `--num-border` | border | none | wie PC |
| `.rule-detail__box .eyebrow` | `--eyebrow-gap` | margin-bottom (Eyebrow → Inhalt) | `gap-eyebrow` | wie PC |
| `.rule-detail__box p` | `--prose-row` | line-height | `--lh-relaxed` | wie PC |
| `.rule-detail__derivation` | `--derivation-gap` | margin-top (Text → Herleitung) | `gap-text-formula` | wie PC |
| `.rule-detail__derivation .katex-display` | `--derivation-align` | text-align | left | wie PC |

**Verhalten:** Formel und Herleitung scrollen quer, wenn sie zu breit sind (`.katex-display`). Fehlt ein optionaler Teil, fällt er weg, ohne Lücke. Am Handy ist alles gleich (die Karte füllt den Schirm).

## Sprach-Themen: Text-Modus der Regelkarten

Deutsch- und Englisch-Grammatik sind **Regelkarten ohne Formeln**, dieselbe `rule-cards`-Engine wie Mathe. Eine Section schaltet mit `"text": true` auf den Text-Modus: Vorderseite `label` + Beispielwort (`word`) + Kurzbegriff (`rule`); Rückseite im selben `.bigcard` mit Merksatz (`keyFact`) und Beispielen (`examples: [{word, note}]`). Eigene Klassen (`rc-…`) nur für das, was es im Formel-Modus nicht gibt; Aufbau wie im Formel-Modus (Karte, Dialog, Merksatz, Kasten „Beispiele“), nur ohne Bild; anders sind nur die Teile unten. **Satzbeispiel-Karte** (`kind: "sentence"`): vorne nur Kurztext, im Dialog der Satz groß mit farbigen Wort-Chips je Wortart und Legende. Eine Akzentfarbe pro Section; weitere Themen (Satzglieder, Fälle …) sind weitere Sections, keine neue Engine.

**Vorderseite** (statt `span.rule-card__formula`)
```
span.rc-word                             Beispielwort, z. B. „der Hund“ (fehlt bei der Satzbeispiel-Karte)
span.rc-rule                             Kurzbegriff, z. B. „Namenwort“; unten angeschlagen
```
**Im Dialog**
```
p.rule-detail__words                     Merksatz (wie im Formel-Modus)
(Kasten „Beispiele“)
  ul.rc-ex                               Spalte, eine Zeile je Beispiel
    li                                   „der <b>Hund</b> — ein Tier“: das wichtige Wort fett in `--accent-text`, die Notiz klein und grau
      span                               „— ein Tier“
Satzbeispiel-Karte statt dessen:
div.rc-sentence-big                          der Satz groß, Text mittig
  span.rc-chip.accent-<farbe>  (je Wort) Wort-Kästchen in der Farbe der Wortart
(Kasten „Farben“)
  div.rc-legend                          Zeile mit Umbruch
    span.rc-leg.accent-<farbe>           Zeile: span.rc-leg__dot + Name der Wortart
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rc-word` | `--rc-word` | font-size (Gewicht 400, Farbe `--text-strong`) | `--fs-lg` | wie PC |
| `.rc-rule` | `--rc-rule` | font-size (Farbe `--text-muted`) | `--fs-sm` | wie PC |
| `.rc-ex` | `--rc-ex-gutter` | gap (keine Beziehung passt) | `--sp-2` | wie PC |
| `.rc-ex b` | `--rc-ex-word` | color | `--accent-text` | wie PC |
| `.rc-ex span` | `--rc-ex-note` | font-size (Farbe `--text-muted`) | `--fs-sm` | wie PC |
| `.rc-sentence-big` | `--rc-sentence` | font-size (Gewicht 700, line-height 1.9) | `--fs-xl` | wie PC |
| `.rc-chip` | `--rc-chip-fill` | background (Schrift `--on-accent`) | `--accent` | wie PC |
| `.rc-chip` | `--rc-chip-inner` | padding (keine Beziehung passt) | 2px 9px | wie PC |
| `.rc-chip` | `--rc-chip-radius` | border-radius | 7px | wie PC |
| `.rc-leg__dot` | `--rc-dot` | width und height (Radius 4px, Fläche `--accent`) | 14px | wie PC |

```
{ "sections": [ { "id", "title", "accent", "text"?,
    "rules": [
      { "kind", "label", "word", "rule", "keyFact", "examples": [ { "word", "note" } ] },
      { "kind": "sentence", "label", "rule", "words": [ { "w", "color" } ], "legend": [ { "label", "color" } ] }
    ] } ] }
```

## Bilder (SVG)

- Lochkarten-Bilder liegen in `assets/images/`, gezeichnet von `python3 tools/images/chemistry.py` bzw. `math.py` mit dem gemeinsamen Werkzeugkasten `tools/images/draw.py` (Palette mit fester Bedeutung, nie von Hand ändern). viewBox etwa 480 × 155, Schrift 22–24 Einheiten (auf der Karte gut 15 px), höchstens drei kurze Beschriftungen, Beispiele aus der Karte.
- Schrift der Seite („Lern Sans“). Symbole mittig nach ihrer echten Tinte (gemessen mit `tools/images/font.mjs`).
- **Chemie, Rückseiten der Bindungsarten** (`backs()` in `tools/images/chemistry.py`): Stil wie das Bild der Karte „Bindungsarten“ (`card-bond-choice.svg`). 438 breit, `data-width="full"`, helle runde Kästen (Fläche 16 %, Rand voll), Titel 15, kleine Zeile 12,5–13. Farben mit fester Bedeutung: Metall Bernstein, Nichtmetall Cyan, Ionen Blau, Metallbindung Gelb (Atomrumpf gelb mit rotem Plus), Plus Rot, Minus Blau, Elektronen Gelb, Edelgas und bindendes Paar Grün. Eine Legende rechts zeigt dasselbe Zeichen wie das Bild. Text hat im Kasten rechts mindestens 10 Einheiten Luft, in Deutsch und Englisch.
- **Abstände konsistent:** Zwischen Teilen, die nebeneinander stehen, liegt überall derselbe Abstand, im Skript berechnet (`row()`, `GAP` in `tools/images/math.py`). Was gewölbt oder schmal ist (Klammer, Doppelpunkt), wird so gesetzt, dass der Abstand gleich **wirkt**. Zeilen stehen genau untereinander. Vor dem Abgeben im Browser ansehen, in jeder Sprache.
- Jeder Text im SVG ist leer und trägt `data-i18n` ([Texte und Sprachen](i18n.md)). Jedes Bild gibt es nur einmal.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.card-box__sheet`, `.card-box__tab`, `.card-box__peek` | `position: absolute` in der Karte (`position: relative`); Blatt oben `--sheet-top`, sonst 0; Reiter oben, ungerade Karten links 10 px, gerade rechts 10 px; „Karte öffnen →“ links 14 px, oben 34 px |

## Weitere Werte (Lernkarten-Kasten, Notiz unter Beispielen)

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.card-box__tab` | `--tab-side` | left (ungerade Karten) bzw. right (gerade) | 10px | – |
| `.card-box__tab` | `--tab-max` | max-width | 94% | – |
| `.card-box__tab` | `--tab-into-strip` | Zugabe zur height (reicht in den Kopfstreifen) | 3px | – |
| `.card-box__peek` | `--peek-left` | left | 14px | – |
| `.card-box__peek` | `--peek-top` | top | 34px | – |
| `.card-box__front` | `--front-overlap` | margin-top | -22px | – |
| `.card-box__label` | `--tag-border` | border | 1.5px solid `--sidebar-edge` | – |
| `.card-box__label` | `--tag-radius` | border-radius | 4px | – |
| `.card-box__label` | `--tag-inner` | padding | 3px 6px | – |
| `.card-box__label` | `--tag-gutter` | gap | 6px | – |
| `.card-box__label span` | `--tag-sign-inner` | padding | 0 12px | – |
| `.card-box__label span` | `--tag-sign-radius` | border-radius | 2px | – |
| `.card-box__label span` | `--tag-sign-size` | font-size (`--font-hand` 700, `--ink`) | `--fs-sm` | – |
| `.card-box__label i` | `--rivet-size` | width und height (Kreis) | 4px | – |
| `.math-lines__note` | `--note-size` | font-size | `--fs-sm` | wie PC |
| `.math-lines__note` | `--note-color` | color | `--text-muted` | wie PC |
| `.math-lines__note--ok` | `--note-color` | | `--success-text` | wie PC |
| `.math-lines__note--no` | `--note-color` | | `--danger-text` | wie PC |

Die Notiz unter einem Beispiel (`note`) bekommt `.math-lines__note--ok`, wenn das Beispiel in den Daten `ok: true` hat, `.math-lines__note--no` bei `ok: false`; ohne `ok` keine Zusatzklasse.

## Ergänzungen: Wort-Beispiele, Stichpunkte, Bilder der Lernkarte, Legende

**Wort-Beispiele im Formel-Modus (Chemie, Physik).** Ist kein Beispiel eine Formel (kein String, kein `tex`), sondern alle `{ word, note }`, sieht der Teil unter dem Bild aus wie im Text-Modus: Merksatz, dann Kasten „Beispiel“/„Beispiele“ mit `ul.rc-ex` statt `ul.math-lines` ([Text-Modus](#sprach-themen-text-modus-der-regelkarten)). Ist auch nur ein Beispiel eine Formel, gilt der Formel-Modus.

```
figure.rule-detail__image                (wie oben)
p.rule-detail__words                     `keyFact` (HTML mit <b>)
section.rule-detail__box
  h3.eyebrow                             „Beispiel“ (genau eines) bzw. „Beispiele“
  ul.rc-ex                               Spalte
    li  (je Beispiel)                    `word`, dann „ — note“
      span                               „— “ + `note` (KaTeX für Formeln in `$…$`); fehlt bei leerer Notiz
```

Werte: die von `.rc-ex` (Tabelle im Text-Modus). Das Wort hat die Grundschrift (`--fs-md`, Gewicht 400, `--text`).



**Stichpunkte der Lernkarte (`points`):**

```
  ul.card-list                         optional (`points`) · Spalte, Punkte mit Aufzählungszeichen (•), eingerückt (Einrückung von Listen)
    li  (je Punkt)                       Text: `<strong>term</strong>: text` (Doppelpunkt und Leerzeichen setzt der Code)
      strong                             `term`; Gewicht 700, `--text-strong`
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.card-list` | `--list-indent` | padding-left | `indent-list` | wie PC |
| `.card-list` | `--list-marker` | list-style (Aufzählungszeichen) | disc | wie PC |
| `.card-list li + li` | `--list-gap` | margin-top | `gap-text-text` | wie PC |
| `.card-list strong` | `--term-color` | color (Gewicht 700) | `--text-strong` | wie PC |

Reihenfolge der Rückseite: `keyFact` → `intro` → `ul.formula-list` → `ul.card-list` → Bilder → Erklär-Knopf bzw. `ul.sbs-rows`.


**Bilder der Lernkarte (`pictures`, `itemsInRow`, `pcOnly`, `captionPcOnly`):**

```
ul.formula-list.formula-list--row      nur mit `itemsInRow`: Zeile mit Umbruch statt Spalte; jedes `li` bleibt Spalte (Label über der Formel)
  div.card-example.card-example--images  optional (`pictures`) · Linie oben · Spalte
    div.card-example__item  (je Bild)    Spalte, mittig, füllt den Rest (`flex: 1`); mit `pcOnly`: zusätzlich `card-example__item--pc-only`, fällt am Handy weg
      svg                                eingesetzt aus `src` (siehe unten)
      span.card-example__cap             optional (`caption`); mit `captionPcOnly`: zusätzlich `card-example__cap--pc-only`, fällt am Handy weg (das Wort steht schon im Bild)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.formula-list--row` | `--formula-row-gutter` | column-gap (Gruppe → Gruppe nebeneinander; Zeilen weiter `gap-formula-formula`) (keine Beziehung passt) | `--sp-8` | wie PC |
| `.card-example--images` | `--images-direction` | flex-direction | column | wie PC |
| `.card-example--images` | `--images-gutter` | gap Bild → Bild | `gap-image` | wie PC |
| `.card-example--images` | `--images-above` | margin-top (Inhalt → Linie) | `gap-box` | wie PC |
| `.card-example--images` | `--images-below-line` | padding-top (Linie → Bilder) (keine Beziehung passt) | `--sp-5` | wie PC |
| `.card-example__item` | `--item-gutter` | gap Bild → Unterschrift | `gap-below` | wie PC |
| `.card-example__item--pc-only`, `.card-example__cap--pc-only` | `--pc-only-display` | display | (wie sonst) | none |

**Bilder einsetzen:** Das SVG wird als Datei geholt (je Adresse einmal) und direkt ins HTML gesetzt, nicht als `<img>`, damit die Übersetzung seine Texte erreicht. Vor dem Einsetzen: IDs mit einem Vorsatz je Bild eindeutig machen (auch `url(#…)` und `href="#…"`), `script` entfernen, `aria-hidden="true"` und `focusable="false"` setzen. Das Seitenverhältnis steht in der `viewBox` der Datei selbst (jedes Bild hat eine, keines hat `width`/`height`); eine eigene Liste gibt es nicht. Lädt ein Bild nicht, fällt sein ganzes `div.card-example__item` weg (mit Unterschrift), wie die Figur der Lochkarte. Kein `aspect-ratio` als Inline-Stil: In Chromium reicht die viewBox, Firefox und Safari sind ungeprüft.


**Legende der Farben und Satz (Text-Modus):**

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rc-legend` | `--rc-legend-gutter` | gap (Zeile → Zeile · Eintrag → Eintrag) (keine Beziehung passt) | `--sp-2` · `--sp-4` | wie PC |
| `.rc-leg` | `--rc-leg-gutter` | gap Punkt → Name | `gap-beside` | wie PC |
| `.rc-leg` | `--rc-leg-color` | color | `--text` | wie PC |
| `.rc-leg__dot` | `--rc-dot-radius` | border-radius | 4px | wie PC |
| `.rc-chip` | `--rc-chip-side` | margin links und rechts (keine Beziehung passt) | 1px | wie PC |

Der Satz: die Wörter mit je einem Leerzeichen dazwischen, **am Ende setzt der Code einen Punkt** (die Wörter in den Daten haben keinen).

`kind` benennt die Karte. Wirkung hat nur `kind: "sentence"` (Satzbeispiel-Karte); alle anderen Werte (`noun`, `verb`, `adjective`, `article`, `pronoun`, `preposition`, `adverb`, `stem`, `family`, `parts`, `vowel`, `derive`, `false-friends`) liest kein Code, sie geben keine Klasse und keine Farbe.
