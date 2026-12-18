# Lernkarten, Karte im Dialog, Text-Modus, Bilder

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md).
Beschreibt: `css/engine/lernkarten.css`, `css/engine/regelkarten.css` (Dialog, Text-Modus).
**Inhalte:** `data/content/<fach>/<stufe>/<thema>/lernkarten.json`, Texte unter `<fach>.<thema>.lernkarte.…`; Rückseite aus der Lochkarte (`data/content/<fach>/<stufe>/<thema>/regelkarten.json`). Oberfläche: `lernkarten.…`, `card.…`. Aufbau der Datei: `docs/architektur.md`, „Inhalte“.

## Lernkarten-Kasten (`css/engine/lernkarten.css`)

Fertiger Baustein ([Fertige Bausteine](../DESIGN.md#fertige-bausteine)), gebaut von `fillCardBox` (`js/engine/lernkarten.js`). Ein Karteikasten von vorn gesehen, volle Breite des Panels. Die Karten stehen hintereinander, jede `--card-step` tiefer als die davor; die Front verdeckt ihre unteren Enden.

```
div.card-box                             Bezugsrahmen; oben Luft zum Herausziehen (`--kasten-luft`)
  div.card-box__cards                    Spalte; Höhe aus der Anzahl (`--n`, setzt JS als `style`); PC: schneidet unten hinter der Front ab · Handy: läuft unten in einen Verlauf aus
    button.card-box__card  (je Karte)    Block, volle Breite, überlappt die vorige Karte (`margin-top: calc(var(--card-step) - var(--karte-h))`, die erste 0); Farbe über `--accent`
      span.card-box__blatt               liegt über (oben `--blatt-oben`, links, rechts und unten 0): die Karte selbst, Kopfstreifen und Linien (heute `::before`: Arbeitsliste CSS)
      span.card-box__tab                 liegt über (oben 0; ungerade Karten links 10 px, gerade rechts 10 px): Reiter; reicht 3 px in den Kopfstreifen und deckt dort die Kartenkante ab, Reiter und Streifen sind ein Stück (heute `::after`)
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
| `.card-box` | `--kasten-luft` | padding-top | 20px | 8px |
| `.card-box__cards` | `--kasten-hoehe` | height | calc((var(--n) - 1) * var(--card-step) + 66px) | calc((var(--n) - 1) * var(--card-step) + 150px) |
| `.card-box__cards` | `--kasten-seite` | margin links und rechts | 4px | 0 |
| `.card-box__cards` | `--kasten-schnitt` | clip-path (oben Platz zum Herausziehen) | inset(-60px -24px 12px -24px) | none |
| `.card-box__cards` | `--kasten-auslauf` | mask-image | none | linear-gradient(to bottom, #000 calc(100% - 110px), transparent) |
| `.card-box__card` | `--karte-h` | height | 120px | 220px |
| `.card-box__card` | `--tab` | background von Reiter und Kopfstreifen | Akzent 30 % auf `--surface` | wie PC |
| `.card-box__card:is(:hover, :focus-visible)` | `--tab` | (Reiter kräftiger) | Akzent 60 % auf `--surface` | – |
| `.card-box__card:is(:hover, :focus-visible)` | `--karte-heraus` | transform | translateY(-26px) | – |
| `.card-box__blatt` | `--blatt-oben` | top | 24px | 35px |
| `.card-box__blatt` | `--kk-flaeche` | background: Kopfstreifen 7 px `--tab`, darunter ab 12 px alle 16 px eine Linie 1 px `--card-rule`, Grund `--surface` | (Verlauf) | wie PC |
| `.card-box__blatt` | `--kk-rand` | border oben, links, rechts (unten keiner) | 1.5px solid `--sidebar-edge` | wie PC |
| `.card-box__blatt` | `--kk-radius` | border-radius | 4px 4px 0 0 | wie PC |
| `.card-box__blatt` | `--kk-schatten` | box-shadow | none | `--shadow-tab-ruhig` |
| `.card-box__card:is(:hover, :focus-visible) .card-box__blatt` | `--kk-schatten` | | `--shadow-tab` | – |
| `.card-box__tab` | `--tab-hoehe` | height | 27px | 38px |
| `.card-box__tab` | `--tab-innen` | padding | 3px 9px 0 | 7px 16px 0 |
| `.card-box__tab` | `--tab-rand` | border oben, links, rechts (unten keiner) | 1.5px solid `--sidebar-edge` | wie PC |
| `.card-box__tab` | `--tab-radius` | border-radius | 8px 8px 0 0 | wie PC |
| `.card-box__tab` | `--tab-schrift` | font-size (Gewicht 700, Farbe `--accent-text`; eine Zeile, zu lang mit …, höchstens 94 % breit) | `--fs-sm` | 1.02rem |
| `.card-box__peek` | `--peek-schrift` | font (Kalam 700, Farbe `--accent-text`) | `--fs-sm` | – |
| `.card-box__front` | `--front-hoehe` | height | 46px | – |
| `.card-box__front` | `--front-flaeche` | background | `--wood-face` | – |
| `.card-box__front` | `--front-rand` | border | 1.5px solid `--sidebar-edge` | – |
| `.card-box__front` | `--front-radius` | border-radius | 4px 4px 10px 10px | – |
| `.card-box__label` | `--etikett-flaeche` | background (Rand 1.5px solid `--sidebar-edge`, Radius 4px, innen 3px 6px, Lücke 6px) | `--brass` | – |
| `.card-box__label span` | `--etikett-schild` | background (innen 0 12px, Radius 2px; Schrift Kalam 700 `--fs-sm` `--ink`) | `--surface` | – |
| `.card-box__label i` | `--niete-flaeche` | background (4 × 4 px, Kreis) | `--brass-dark` | – |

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
    span.bigcard__text                   füllt den Rest; der Titeltext, mit `id` als Ziel von `aria-labelledby` (heute steht das × außerhalb von `div.bigcard__title` und der Text direkt darin: Arbeitsliste CSS)
    button.close.close--on-accent        rechts außen
  div.bigcard__body.prose                Spalte, füllt den Rest, scrollt (Lochkarte: `.rule-detail` statt `.prose`)
    (Rückseite: Lernkarte oder Lochkarte, siehe unten)
```
**Rückseite der Lernkarte**
```
div.bigcard__body                        Spalte
  p.merksatz
  p                                      optional ein Satz
  ul.formula-list                        Spalte
    li  (je Formel)                      Spalte
      span.formula-list__label         z. B. „Beispiel“ (eigene Zeile über der Formel)
      span.formula-list__math            scrollt quer
  ul.card-list                           optional · Spalte, Punkte mit Aufzählungszeichen (•), eingerückt (Einrückung von Listen)
  button.sfs-knopf  oder  ul.sfs-zeilen
  div.card-example.card-example--bilder  optional, Zeile (Handy: Spalte)
    div.card-example__item  (je Bild)    Spalte, mittig, füllt den Rest; darin `svg` (viewBox aus `js/core/bilder.js`; PC `width: auto`, Höhe 80 px, Breite aus dem Seitenverhältnis, höchstens die Zelle), Handy volle Breite
      (Bild)
      span.card-example__cap
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.bigcard` | `--bigcard-hoehe` | height | calc(100dvh − 2 · `--sp-16`) | 100dvh |
| `.bigcard` | `--fenster-breite` | (Grundbreite des Dialogs) | 480px | 100% |
| `.bigcard` | `--dialog-radius` | | `--r-xl` | 0 |
| `.bigcard__title` | `--titel-flaeche` | background | Akzent 30 % | wie PC |
| `.bigcard__title` | `--titel-groesse` | font-size | `--fs-2xl` | wie PC |
| `.bigcard__title` | `--titel-schrift` | color | `--accent-text` | wie PC |
| `.bigcard__title` | `--titel-gewicht` | font-weight | 800 | wie PC |
| `.bigcard__title` | `--titel-oben` | padding-top zusätzlich | 0 | env(safe-area-inset-top) |
| `.merksatz` | `--merksatz-flaeche` | background | `--surface-sunken` | wie PC |
| `.merksatz` | `--merksatz-linie` | border-left | 4px solid `--accent` | wie PC |
| `.merksatz` | `--merksatz-groesse` | font-size | `--fs-lg` | wie PC |
| `.merksatz` | `--merksatz-gewicht` | font-weight | 600 | wie PC |
| `.merksatz` | `--merksatz-farbe` | color | erbt (`--text`) | wie PC |
| `.merksatz` | `--merksatz-radius` | border-radius | 0 `--r-md` `--r-md` 0 | wie PC |
| `.formula-list__label` | `--label-groesse` | font-size | `--fs-sm` | wie PC |
| `.formula-list__label` | `--label-gewicht` | font-weight | 600 | wie PC |
| `.formula-list__label` | `--label-farbe` | color | `--text-muted` | wie PC |
| `.card-list` | `--prose-zeile` | | `--lh-relaxed` | wie PC |
| `.formula-list__math` | `--formel-groesse` | font-size | `--fs-lg` | wie PC |
| `.card-example--bilder` | `--bild-hoehe` | height der Bilder | 80px | auto |
| `.card-example--bilder` | `--bild-max` | max-height der Bilder | none | 190px |
| `.card-example--bilder` | `--bild-breite` | width der Bilder (dazu immer `max-width: 100%`) | auto | 100% |
| `.card-example--bilder` | `--bilder-linie` | border-top | 1px solid `--border` | wie PC |
| `.card-example__cap` | `--cap-groesse` | font-size | `--fs-sm` | wie PC |
| `.card-example__cap` | `--cap-farbe` | color | `--text-muted` | wie PC |

Alle Fächer gleich, keine Größen-Klasse. Am Handy füllt die Karte den ganzen Schirm (Overlay-Rand 0).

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
  figure.rule-detail__bild               Zeile, mittig
    svg
  p.rule-detail__words                   der Merksatz (kein Kasten: ohne Fläche, nur Linie links → Text; Gewicht 400, Farbe erbt)
  section.rule-detail__box               Spalte; trägt den Rand Kasten
    h3.eyebrow                           „Beispiel“ bzw. „Beispiele“
    ul.math-lines                        Spalte
      li  (je Zeile)                     Zeile mit Umbruch, Grundlinie
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-detail__bild svg` | `--bild-hoehe` | height | 110px | wie PC |
| `.rule-detail__bild svg[data-breite="voll"]` | `--bild-hoehe` | | auto | wie PC |
| `.rule-detail__bild svg` | `--bild-breite` | width | auto | wie PC |
| `.rule-detail__bild svg[data-breite="voll"]` | `--bild-breite` | | 100% | wie PC |
| `.rule-detail__words` | `--words-linie` | border-left | 3px solid `--accent` | wie PC |
| `.rule-detail__words` | `--words-groesse` | font-size | `--fs-lg` | wie PC |
| `.rule-detail__words` | `--prose-zeile` | | `--lh-relaxed` | wie PC |
| `.rule-detail__box` | `--box-flaeche` | background | `--surface-sunken` | wie PC |
| `.rule-detail__box` | `--box-radius` | border-radius | `--r-md` | wie PC |

Typische Fehler stehen nicht auf Lochkarten (sie werden Fallen im Quiz; der Test verbietet `mistake`/`mistakes`). Sprachen (Text-Modus) haben kein Bild. Bilder entstehen gemeinsam mit dem Nutzer, Karte für Karte.
**Übergang:** Mathe Termumformung hat noch die alte, lange Rückseite (Formel-Kasten mit Bedingung, In Worten, Schritte, Warum?, Beispiele); sie wird Karte für Karte auf die kurze umgestellt, sobald die Bilder da sind. Neue Karten bekommen nur die kurze.

## Sprach-Themen: Text-Modus der Regelkarten

Deutsch- und Englisch-Grammatik sind **Regelkarten ohne Formeln**, dieselbe `regelkarten`-Engine wie Mathe. Eine Section schaltet mit `"text": true` auf den Text-Modus: Vorderseite `label` + Beispielwort (`word`) + Kurzbegriff (`rule`); Rückseite im selben `.bigcard` mit Merksatz (`merksatz`) und Beispielen (`examples: [{word, note}]`). Eigene Klassen (`rk-…`) nur für das, was es im Formel-Modus nicht gibt; Aufbau wie im Formel-Modus (Karte, Dialog, Merksatz, Kasten „Beispiele“), nur ohne Bild; anders sind nur die Teile unten. **Satzbeispiel-Karte** (`art: "satz"`): vorne nur Kurztext, im Dialog der Satz groß mit farbigen Wort-Chips je Wortart und Legende. Eine Akzentfarbe pro Section; weitere Themen (Satzglieder, Fälle …) sind weitere Sections, keine neue Engine.

**Vorderseite** (statt `span.rule-card__formula`)
```
span.rk-word                             Beispielwort, z. B. „der Hund“ (fehlt bei der Satzbeispiel-Karte)
span.rk-rule                             Kurzbegriff, z. B. „Namenwort“; unten angeschlagen
```
**Im Dialog**
```
p.rule-detail__words                     Merksatz (wie im Formel-Modus)
(Kasten „Beispiele“)
  ul.rk-ex                               Spalte, eine Zeile je Beispiel
    li                                   „der <b>Hund</b> — ein Tier“: das wichtige Wort fett in `--accent-text`, die Notiz klein und grau
      span                               „— ein Tier“
Satzbeispiel-Karte statt dessen:
div.rk-satz-big                          der Satz groß, Text mittig
  span.rk-chip.accent-<farbe>  (je Wort) Wort-Kästchen in der Farbe der Wortart
(Kasten „Farben“)
  div.rk-legend                          Zeile mit Umbruch
    span.rk-leg.accent-<farbe>           Zeile: span.rk-leg__dot + Name der Wortart
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rk-word` | `--rk-wort` | font-size (Gewicht 400, Farbe `--text-strong`) | `--fs-lg` | wie PC |
| `.rk-rule` | `--rk-regel` | font-size (Farbe `--text-muted`) | `--fs-sm` | wie PC |
| `.rk-ex` | `--rk-ex-luecke` | gap | `--sp-2` | wie PC |
| `.rk-ex b` | `--rk-ex-wort` | color | `--accent-text` | wie PC |
| `.rk-ex span` | `--rk-ex-notiz` | font-size (Farbe `--text-muted`) | `--fs-sm` | wie PC |
| `.rk-satz-big` | `--rk-satz` | font-size (Gewicht 700, line-height 1.9) | `--fs-xl` | wie PC |
| `.rk-chip` | `--rk-chip-flaeche` | background (innen 2px 9px, Radius 7px, Farbe `--text-strong`) | `--accent` | wie PC |
| `.rk-leg__dot` | `--rk-punkt` | width und height (Radius 4px, Fläche `--accent`) | 14px | wie PC |

```
{ "sections": [ { "id", "title", "accent", "text"?,
    "rules": [
      { "art", "label", "word", "rule", "merksatz", "examples": [ { "word", "note" } ] },
      { "art": "satz", "label", "rule", "words": [ { "w", "color" } ], "legend": [ { "label", "color" } ] }
    ] } ] }
```

## Bilder (SVG)

- Lochkarten-Bilder liegen in `assets/bilder/`, gezeichnet von `python3 tools/bilder/chemie.py` bzw. `mathe.py` mit dem gemeinsamen Werkzeugkasten `tools/bilder/zeichnen.py` (Palette mit fester Bedeutung, nie von Hand ändern). viewBox etwa 480 × 155, Schrift 22–24 Einheiten (auf der Karte gut 15 px), höchstens drei kurze Beschriftungen, Beispiele aus der Karte.
- Schrift der Seite („Lern Sans“). Symbole mittig nach ihrer echten Tinte (gemessen mit `tools/bilder/schrift.mjs`), Elektronenpunkte immer mit `PUNKT_ABSTAND` zum Buchstabenrand.
- **Abstände konsistent:** Zwischen Teilen, die nebeneinander stehen, liegt überall derselbe Abstand, im Skript berechnet (`zeile()`, `LUECKE` in `tools/bilder/mathe.py`). Was gewölbt oder schmal ist (Klammer, Doppelpunkt), wird so gesetzt, dass der Abstand gleich **wirkt**. Zeilen stehen genau untereinander. Vor dem Abgeben im Browser ansehen, in jeder Sprache.
- Jeder Text im SVG ist leer und trägt `data-i18n` ([Texte und Sprachen](../DESIGN.md#texte-und-sprachen)). Jedes Bild gibt es nur einmal.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.card-box__blatt`, `.card-box__tab`, `.card-box__peek` | `position: absolute` in der Karte (`position: relative`); Blatt oben `--blatt-oben`, sonst 0; Reiter oben, ungerade Karten links 10 px, gerade rechts 10 px; „Karte öffnen →“ links 14 px, oben 34 px |
