# Periodensystem

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [topic-page.md](topic-page.md), [player.md](player.md).
Beschreibt: `lib/periodic-table/periodic-table.css` (Tafel), `lib/periodic-table/element-sheet.css` (Element-Blatt), `lib/periodic-table/bond-film.css` (Bindungsfilm); die Bindungsleiste und der Rahmen der Dialoge kommen aus der App.
**Werte:** Tafel, Element-Blatt und Bindungsfilm sind eine lib (wie Spiele und Maskottchen): ihre Werte stehen als Variablen oben in den CSS-Dateien der lib und dürfen außerhalb der Skalen des Kerns liegen. Die Teile der Seite (Hauptteil, Bindungsleiste, Panels) haben ihre Werte in `css/values/periodic-table.css` und folgen dem Kern.
**Inhalte:** Elementdaten aus `data/chemistry/elements.json` (die lib bekommt sie als Parameter `elements`, lädt nichts selbst); Texte unter `chemistry.periodic-table.text.…` (`page.…`, `table.…`, `detail.…`, `bond.…`, `film.…`), Elementnamen `chemistry.element.<Symbol>`, Stoffgruppen `chemistry.element-group.<key>`; die lib bekommt alle Texte über den Parameter `t`. Lernkarten aus `data/content/chemistry/sec-2/periodic-table/flashcards.json`, Quiz und Tipps aus `quiz.json`, `tips.json`. Aufbau der Datei: [data.md](data.md#periodensystem).

Abstände nach [Abstände](../DESIGN.md#abstände) (Beziehung in Klammern, wo sie nicht offensichtlich ist). Passt keine Beziehung, steht der Wert mit „(keine Beziehung passt)“.

Die Klassen sind festgelegt.

## Hauptteil der Themenseite

Die Seite ist eine normale Themenseite ([Themenseite](topic-page.md)): Kopf, Seitenleiste, untere Leiste und Tipp-Maskottchen wie dort. Im Hauptteil steht statt der Kapitel mit Lochkarten die Tafel. Es gibt keine Kapitel (`section.rule-section`) und keine Lochkarten.

**PC** (1366 × 768: Tafel 1074 × 694 px, Kachel 53,5 × 68,6 px)
```
┌──────────────────────────────────────────────────────────────────────┬──────────┐
│ [zurück][⌂]     Periodensystem  👉 Element antippen für Details        │ Seiten-  │
│                                                                      │ leiste   │
│ Periode │Hauptgr.│              Nebengruppe              │ Hauptgruppe  │          │  ← Achse Zeile 1: Bänder
│         │ I │ II │ III IV V VI VII VIII VIII VIII I II    │III … VIII    │ ▭ Lern-  │  ← Achse Zeile 2: römische Gruppen
│    1    │ H │    │        STOFFGRUPPEN                   │           He │   karten │
│    2    │ Li│ Be │ (●Alkalimetalle)(●Erdalkalimetalle) …│ B  C … F  Ne │ ? Quiz   │  ← Filter im freien Feld
│    3    │ Na│ Mg │ … (●Übergangsmetalle)(●Lanthanoide) … │ Al Si … Cl Ar│ ⚭ Bindung│
│    4    │ K │ Ca │ Sc Ti V  Cr Mn Fe Co Ni Cu Zn          │ Ga … Br  Kr │   bauen  │
│   …     │   │    │                                       │              │          │
│    7    │ Fr│ Ra │ Lr Rf …                    Cn          │ Nh … Ts  Og │          │
│                                                                      │          │  ← Lücke (Zeile 0.4rem)
│                    │ La Ce … Yb  (Lanthanoide)                         │          │
│                    │ Ac Th … No  (Actinoide)                           │          │
└──────────────────────────────────────────────────────────────────────┴──────────┘
```
**Handy** (390 × 844: Werkzeug 180 px, Tafel 422 px hoch, Kachel 41,5 × 52 px)
```
┌──────────────────────────────┐
│ [zurück][⌂] Periodensystem   │  ← Handy-Kopf der Themenseite
├──────────────────────────────┤
│ ( Hauptgruppen  |   Alle   ) │  ← Umschalter
│ (●Alkalimetalle)(●Erdalkali…) │  ← Stoffgruppen über der Tafel
│ (●Metalle)(●Halbmetalle) …    │
│    I   II ┆ III IV V VI VII VIII
│ 1  H      ┆               He │
│ 2  Li  Be ┆  B  C  N  O  F Ne│
│ …                            │
│ 7  Fr  Ra ┆ Nh Fl Mc Lv Ts Og│
│ 👉 Element antippen für Details│  ← nur bei „Hauptgruppen“
├──────────────────────────────┤
│  PSE  Lernkarten  Quiz Bindung│  ← untere Leiste
└──────────────────────────────┘
```
```
body.page.page--fit.page--topic.page--with-sidebar   Spalte; füllt die Bildschirmhöhe ohne Scrollen, die Tafel füllt den Rest (nur wenn der Hauptteil die Tafel ist)
  div.topic-head                         wie Themenseite; Titel „Periodensystem“, Hinweis „👉 Element antippen für Details“ (page.hint)
  main.container                         Spalte, steht mittig (wie Themenseite)
    div.periodic-table                   → „Tafel“ (baut die lib: createPeriodicTable(container, …))
  div.bond-bar                           → „Bindungsleiste“ (Seite, `hidden` außer im Bindungsmodus)
  aside.sidebar                          wie Themenseite; Panels: Lernkarten, Quiz, Bindung bauen
  nav.bottombar                          nur Handy; Tabs: PSE · Lernkarten · Quiz · Bindung
  div.overlay  > div.dialog.element-sheet           → „Element-Blatt“
  div.overlay.overlay--view-fixed > div.dialog.bond-film   → „Bindungsfilm“
  div.hamster-tip                        Tipp-Maskottchen, letztes Kind des `body`
```

**Seitenleiste** (Panels nach [Themenseite](topic-page.md#seitenleiste-pc), in dieser Reihenfolge):
- Lernkarten: der Lernkarten-Kasten; alle Karten in einer Farbe (Seitenakzent Chemie, Rückfall von `chapterAccent` ohne Kapitel).
- Quiz: `section.panel.accent-purple[data-block="quiz"]`, „Quiz starten“.
- Bindung bauen: `section.panel.accent-cyan[data-block="bond"]`, Titel „Bindung bauen“ mit Icon `bond`, darin `button.btn.btn--primary.btn--block` „Bindung bauen“; er startet den Bindungsmodus.
- Übungen und Spiele gibt es auf dieser Seite nicht.

**Untere Leiste**: „PSE“ (Icon `table`, Fachfarbe Chemie), „Lernkarten“, „Quiz“, „Bindung“ (Icon `bond`, kurzer Name `bond.heading`). Wechselt man den Tab, schließt alles, auch der Bindungsmodus. Der Tab „Bindung“ öffnet kein Fenster, sondern startet den Bindungsmodus auf der Tafel.

Abstände: wie Themenseite (Rand Seite `pad-page-topic`, Seitentitel → Inhalt `gap-page-title-topic`).

## Tafel (`lib/periodic-table/periodic-table.css`, `lib/periodic-table/periodic-table.js`)

**Lage der Kacheln**: Raster mit 19 Spalten (1 Achse + 18 Gruppen) und 12 Zeilen (2 Achsen-Zeilen, 7 Perioden, 1 Lücke, 2 f-Block-Zeilen). Kachel: Spalte = Gruppe + 1, Zeile = Periode + 2. Lanthanoide und Actinoide mit `group 0` (La–Yb, Ac–No) stehen in Zeile 11 bzw. 12 ab Spalte 4 (Spalte = 4 + Z − 57 bzw. 4 + Z − 89); Lu und Lr haben Gruppe 3 und stehen in der Haupttafel. Die Lage setzt JS als Inline-`style` (`grid-column`, `grid-row`; erlaubt: zur Laufzeit berechnete Grid-Positionen).

**Achsen**: Zeile 1: drei Bänder „Hauptgruppe“ (Spalten 2–3), „Nebengruppe“ (4–13), „Hauptgruppe“ (14–19). Zeile 2: römische Gruppennummer je Spalte (`I II III IV V VI VII VIII VIII VIII I II III IV V VI VII VIII`), Haupt- und Nebengruppen in eigener Farbe. Spalte 1: Ecke „Periode“ (Zeilen 1–2), darunter die Zahlen 1–7.

**Lücke**: ein Element in Spalte 4, Zeilen 2–9, `aria-hidden`; nur am Handy bei „Hauptgruppen“ zu sehen, als senkrechte Strichlinie an der Stelle der Nebengruppen.

**Stoffgruppen-Filter**: Titel „Stoffgruppen“ und je Stoffgruppe ein Chip mit Farbpunkt. Reihenfolge: alkali, alkalineEarth, metal, metalloid, nonmetal, halogen, nobleGas, dann (Nebengruppen, `.category-chip--sub`) transitionMetal, lanthanoid, actinoid (`categories` in `elements.json` hat eine andere Reihenfolge). PC: im freien Feld der Tafel, Spalten 4–13, Zeilen 3–5 (Perioden 1–3, Inline-`style`). Handy: über der Tafel im Werkzeug (JS hängt ihn um, wenn `phone` wechselt).

**Umschalter Haupt/Alle**: nur Handy. Zwei Knöpfe mit `aria-pressed`, setzt `data-view="main"|"all"` am Raster und scrollt die Tafel nach links (`scrollLeft = 0`).

```
div.periodic-table                       PC: Zeile, mittig, füllt den Rest · 601–900 px: scrollt (beide Richtungen), oben links · Handy: Spalte, oben
  div.periodic-table__tools              nur Handy, Spalte; Bezugsrahmen
    div.view-switch  role="group" aria-label=table.view   Raster (2 gleiche Spalten); Fläche
      button.view-switch__option[aria-pressed]  „Hauptgruppen“ (data-view="main")
      button.view-switch__option[aria-pressed]  „Alle“ (data-view="all")
    (div.category-filter)                hier am Handy
  div.periodic-table__grid[data-view]    Raster (Spalten und Zeilen aus der Tabelle), steht mittig (max-width) · Handy: scrollt (beide Richtungen, `overscroll-behavior: contain`), Höhe aus dem Inhalt schrumpft (`flex: 0 1 auto`); bei „Hauptgruppen“ nur senkrecht
    div.table-axis.table-axis--corner    Bereich Spalte 1, Zeilen 1–2; mittig · Handy: Text ausgeblendet (Schriftgröße 0), bleibt links stehen (sticky)
    div.table-axis.table-axis--span.table-axis--main|--sub  (3×) Zeile 1; mittig
    div.table-axis.table-axis--group.table-axis--main|--sub (18×) Zeile 2; mittig
    div.table-axis.table-axis--period    (7×) Spalte 1; mittig · Handy: bleibt links stehen (sticky)
    div.periodic-table__gap              nur Handy bei data-view="main"; steht mittig in der Zelle; Strichlinie
    button.element-tile[data-category]   (118×) Spalte, mittig; Bezugsrahmen
      span.element-tile__number          links (`align-self: flex-start`)
      span.element-tile__symbol
      span.element-tile__name            Text mittig · Handy: fällt weg
    div.category-filter                  PC: Bereich Spalten 4–13, Zeilen 3–5, senkrecht mittig, Spalte, mittig · Handy: im Werkzeug, Spalte
      span.category-filter__title        Eyebrow „Stoffgruppen“ · Handy: fällt weg
      div.category-filter__chips         Zeile mit Umbruch, mittig · Handy: links
        button.category-chip[data-category][aria-pressed]  (10×) Zeile, mittig (Nebengruppen: .category-chip--sub)
          span.category-chip__dot        Kreis in Stoffgruppen-Farbe
          (Name der Stoffgruppe)
  p.periodic-table__notice               Hinweis unter der Tafel, nur Handy ([Entscheidungen](#entscheidungen), „Hinweis am Handy“)
```
`data-category` trägt den Schlüssel als Klassen-Teil (`categoryClass`: `nobleGas` → `noble-gas`) und setzt `--accent`/`--accent-text` auf `--c-<key>`/`--c-<key>-text`. Die Regel steht einmal oben in `lib/periodic-table/periodic-table.css` (die Seite lädt diese CSS) und gilt auch für Element-Blatt und Bindungsleiste.

Abstände: alle als Variablen der lib in der Tabelle. Am Handy ist der Spaltenabstand der Tafel 0, dafür `margin-inline` 1.5px an Kachel und Achse, damit die Spalten der Nebengruppen bei „Hauptgruppen“ (0 breit) keinen Abstand kosten. Werkzeug und Tafel haben am Handy seitlich keinen eigenen Rand, den gibt der Container der Seite (`pad-page-topic`).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.periodic-table` | `--periodic-table-direction` | flex-direction | row | column |
| `.periodic-table` | `--periodic-table-align` | align-items | center; 601–900 px: flex-start | stretch |
| `.periodic-table` | `--periodic-table-justify` | justify-content | center; 601–900 px: flex-start | flex-start |
| `.periodic-table` | `--periodic-table-overflow` | overflow | visible; 601–900 px: auto | hidden |
| `.periodic-table` | `--periodic-table-bottom` | padding-bottom im Bindungsmodus (`.periodic-table--picking`, setzt `setPickable`) | 0 | wie PC |
| `.periodic-table--picking` | `--periodic-table-bottom` | | – | `--bond-bar-h` (gemessene Höhe der Bindungsleiste) |
| `.periodic-table__tools` | `--periodic-table-tools-display` | display | none | flex |
| `.periodic-table__tools` | `--periodic-table-tools-layer` | z-index | – | 1 (über der Tafel) |
| `.periodic-table__tools` | `--periodic-table-tools-inner-top` | padding-top | – | `--sp-3` (niedrig `--sp-2`) |
| `.periodic-table__tools` | `--periodic-table-tools-inner-bottom` | padding-bottom | – | `--sp-2` |
| `.periodic-table__tools` | `--periodic-table-tools-gutter` | gap (Umschalter → Filter) | – | `--sp-2` (niedrig 6px) |
| `.view-switch` | `--view-switch-fill` | background | – | `--surface-sunken` |
| `.view-switch` | `--view-switch-radius` | border-radius | – | `--r-pill` |
| `.view-switch` | `--view-switch-inner` | padding | – | 3px |
| `.view-switch__option` | `--view-switch-option-height` | min-height | – | 38px (niedrig 32px) |
| `.view-switch__option` | `--view-switch-option-size` | font-size (Gewicht 700) | – | 0.95rem |
| `.view-switch__option` | `--view-switch-option-font` | color (Kontrast mindestens 4,5 : 1 auf dem Grund des Umschalters) | – | `--text` |
| `.view-switch__option` | `--view-switch-option-fill` | background | – | none |
| `.view-switch__option` | `--view-switch-option-radius` | border-radius | – | `--r-pill` |
| `.view-switch__option[aria-pressed="true"]` | `--view-switch-option-fill` | | – | `--surface` |
| `.view-switch__option[aria-pressed="true"]` | `--view-switch-option-font` | | – | `--text-strong` |
| `.view-switch__option[aria-pressed="true"]` | `--view-switch-option-shadow` | box-shadow | – | `--shadow-sm` |
| `.periodic-table__grid` | `--periodic-table-grid-columns` | grid-template-columns | 3.6rem repeat(18, 1fr) | „Alle“: 30px repeat(18, 47px) · „Hauptgruppen“: 26px repeat(2, 1fr) 12px repeat(9, 0) repeat(6, 1fr) |
| `.periodic-table__grid` | `--periodic-table-grid-rows` | grid-template-rows | 1.1rem 1.2rem repeat(7, 1fr) 0.4rem repeat(2, 1fr) | „Alle“: 22px 22px repeat(7, 48px) 10px repeat(2, 48px) · „Hauptgruppen“: 0 22px repeat(7, minmax(0, 52px)) (schrumpft bei wenig Platz) |
| `.periodic-table__grid` | `--periodic-table-grid-max` | max-width | 1200px | none |
| `.periodic-table__grid` | `--periodic-table-grid-width` | width | 100% | auto |
| `.periodic-table__grid` | `--periodic-table-grid-height` | height | 100%; 601–900 px: auto | auto |
| `.periodic-table__grid` | `--periodic-table-grid-min-width` | min-width (darunter scrollt die Tafel) | 0; 601–900 px: 820px | wie PC (0) |
| `.periodic-table__grid` | `--periodic-table-grid-min-height` | min-height | 0; 601–900 px: 560px | wie PC (0) |
| `.periodic-table__grid` | `--periodic-table-grid-overflow` | overflow | visible | auto („Hauptgruppen“: overflow-x hidden) |
| `.periodic-table__grid` | `--periodic-table-grid-flex` | flex | 0 1 auto | wie PC |
| `.periodic-table__grid` | `--periodic-table-grid-gutter` | gap | 3px | 3px 0 |
| `.periodic-table__grid` | `--periodic-table-grid-inner-right` | padding-right | 0 | 0 (den Rand gibt der Container) |
| `.periodic-table__grid` | `--periodic-table-grid-inner-bottom` | padding-bottom | 0 | `--sp-3` |
| `.periodic-table__grid` | `--periodic-table-grid-inner-left` | padding-left | 0 | wie PC; „Hauptgruppen“: `--sp-1` |
| `.table-axis` | `--table-axis-font` | color | `--table-axis-text` (neu, #4b5563; siehe [Entscheidungen](#entscheidungen), „Eigene Farben der Tafel“) | wie PC |
| `.table-axis` | `--table-axis-size` | font-size (Gewicht 600) | 0.7rem | wie PC |
| `.table-axis` | `--table-axis-display` | display | flex | wie PC; „Hauptgruppen“ (span, corner, sub): none |
| `.table-axis` | `--table-axis-weight` | font-weight | `--weight-choice` (600) | wie PC |
| `.table-axis--span` | `--table-axis-size` | | 0.62rem | wie PC |
| `.table-axis--span` | `--table-axis-spacing` | letter-spacing | 0.03em | wie PC |
| `.table-axis--span` | `--table-axis-radius` | border-radius | 4px | wie PC |
| `.table-axis--corner` | `--table-axis-size` | | 0.78rem | 0 (Text weg, Fläche bleibt) |
| `.table-axis--period` | `--table-axis-size` | | 1.05rem | wie PC |
| `.table-axis--main` | `--table-axis-font` | | `--c-main-group` (neu, #075985) | wie PC |
| `.table-axis--main` | `--table-axis-fill` | background | `--c-main-group` 10 % | wie PC |
| `.table-axis--sub` | `--table-axis-font` | | `--amber-text` | wie PC |
| `.table-axis--sub` | `--table-axis-fill` | background | `--amber-text` 10 % | wie PC |
| `.table-axis--period, .table-axis--corner` | `--table-axis-position` | position | – (Ruhewert an `.table-axis`: static) | sticky |
| `.table-axis--period, .table-axis--corner` | `--table-axis-left` | left | – | 0 |
| `.table-axis--period, .table-axis--corner` | `--table-axis-layer` | z-index | – | 4 (über den Kacheln beim Wischen) |
| `.table-axis--period, .table-axis--corner` | `--table-axis-fill` | background (deckt Kacheln beim Wischen) | – (Ruhewert an `.table-axis`: transparent) | `--bg` |
| `.table-axis--period, .table-axis--corner` | `--table-axis-inner-right` | padding-right | 0.6rem | 0 |
| `.table-axis` | `--table-axis-gap-left`, `--table-axis-gap-right` | margin-inline | 0 | 1.5px |
| `.periodic-table__grid[data-view="main"] :is(.table-axis--span, .table-axis--corner, .table-axis--sub, .element-tile--sub)` | `--…-display` (je Block) | display | – | none |
| `.periodic-table__gap` | `--periodic-table-gap-display` | display | none | wie PC; „Hauptgruppen“: block |
| `.periodic-table__gap` | `--periodic-table-gap-line` | border-left | – | 2px dashed `--border-strong` |
| `.periodic-table__notice` | `--periodic-table-notice-display` | display | none | wie PC; „Hauptgruppen“ ohne `.periodic-table--picking`: block |
| `.periodic-table__notice` | `--periodic-table-notice-size` | font-size | – | 0.9rem (niedrig 0.8rem) |
| `.periodic-table__notice` | `--periodic-table-notice-font` | color | – | `--text-muted` |
| `.periodic-table__notice` | `--periodic-table-notice-gap` | margin-top (Tafel → Hinweis) | – | `--sp-3` (niedrig `--sp-1`) |
| `.element-tile` | `--element-tile-fill` | background | `--accent` (Stoffgruppe) | wie PC |
| `.element-tile` | `--element-tile-font` | color | `--on-accent` | wie PC |
| `.element-tile` | `--element-tile-radius` | border-radius | `--r-sm` | wie PC |
| `.element-tile` | `--element-tile-overhang` | overflow | hidden | wie PC |
| `.element-tile` | `--element-tile-display` | display | flex | wie PC (`.element-tile--sub` bei „Hauptgruppen“: none) |
| `.element-tile` | `--element-tile-inner` | padding | 2px | wie PC |
| `.element-tile` | `--element-tile-gap-left`, `--element-tile-gap-right` | margin-inline | 0 | 1.5px |
| `.element-tile__number` | `--element-tile-number-size` | font-size (line-height 1.1) | 0.6rem | „Alle“: 0.62rem · „Hauptgruppen“: 0.78rem |
| `.element-tile__number` | `--element-tile-number-row` | line-height | 1.1 | wie PC |
| `.element-tile__number` | `--element-tile-number-gap-left` | margin-left | 4px | wie PC |
| `.element-tile__symbol` | `--element-tile-symbol-size` | font-size (Gewicht 700, line-height 1) | 1.15rem | wie PC; „Hauptgruppen“: 1.45rem (niedrig 1.35rem) |
| `.element-tile__symbol` | `--element-tile-symbol-weight` | font-weight | `--weight-bold` | wie PC |
| `.element-tile__symbol` | `--element-tile-symbol-row` | line-height | 1 | wie PC |
| `.element-tile__name` | `--element-tile-name-size` | font-size (line-height 1.05) | 0.5rem | – |
| `.element-tile__name` | `--element-tile-name-display` | display | block | none |
| `.element-tile__name` | `--element-tile-name-row` | line-height | 1.05 | wie PC |
| `.element-tile__name` | `--element-tile-name-gap` | margin-top (Symbol → Name) | 1px | – |
| `.category-filter` | `--category-filter-align` | align-items | center | stretch |
| `.category-filter` | `--category-filter-inner` | padding | 0 `--sp-4` | 0 |
| `.category-filter__title` | `--category-filter-title-size` | font-size (Gewicht 700, Großbuchstaben, letter-spacing 0.04em) | 0.7rem | – |
| `.category-filter__title` | `--category-filter-title-font` | color | `--table-axis-text` (erbt in der Tafel das überschriebene `--text-muted`) | – |
| `.category-filter__title` | `--category-filter-title-display` | display | block | none |
| `.category-filter__title` | `--category-filter-title-weight` | font-weight | `--weight-bold` | – |
| `.category-filter__title` | `--category-filter-title-spacing` | letter-spacing | 0.04em | – |
| `.category-filter__chips` | `--category-filter-chips-justify` | justify-content | center | flex-start |
| `.category-filter__chips` | `--category-filter-chips-gap` | margin-top (Titel → Chips) | `--sp-2` | 0 (kein Titel) |
| `.category-filter__chips` | `--category-filter-chips-gutter` | gap (Chip → Chip) | 6px | wie PC (niedrig 5px) |
| `.category-chip` | `--category-chip-height` | min-height | 32px | wie PC (niedrig 26px) |
| `.category-chip` | `--category-chip-size` | font-size (Gewicht 700) | 0.8rem | wie PC (niedrig 0.75rem) |
| `.category-chip` | `--category-chip-weight` | font-weight | `--weight-bold` | wie PC |
| `.category-chip` | `--category-chip-inner` | padding seitlich | 12px | 10px |
| `.category-chip` | `--category-chip-gutter` | gap (Punkt → Name) | 6px | 5px |
| `.category-chip` | `--category-chip-font` | color | `--text` | wie PC |
| `.category-chip` | `--category-chip-radius` | border-radius | `--r-pill` | wie PC |
| `.category-chip` | `--category-chip-border` | border | 1.5px solid | wie PC |
| `.category-chip` | `--category-chip-border-color` | border-color in Ruhe | `--c-main-group` 22 % auf `--surface` | „Alle“: `--c-main-group-light` 22 % auf `--surface` · „Hauptgruppen“: `--border` |
| `.category-chip` | `--category-chip-fill` | background | `--c-main-group` 10 % auf `--surface` | „Alle“: `--c-main-group-light` 10 % auf `--surface` · „Hauptgruppen“: `--surface` |
| `.category-chip--sub` | `--category-chip-border-color` | | `--amber-text` 25 % auf `--surface` | „Alle“: `--c-sub-group-light` 25 % auf `--surface` |
| `.category-chip--sub` | `--category-chip-fill` | | `--amber-text` 10 % auf `--surface` | „Alle“: `--c-sub-group-light` 10 % auf `--surface` |
| `.category-chip--sub` | `--category-chip-order` | order (Nebengruppen hinten) | – (Ruhewert an `.category-chip`: 0) | 1 |
| `.category-chip--sub` | `--category-chip-display` | display | – (Ruhewert an `.category-chip`: inline-flex) | wie PC; „Hauptgruppen“: none |
| `.category-chip` | `--category-chip-border-hover` | border-color bei :hover | `--accent` | – |
| `.category-chip[aria-pressed="true"]` | `--category-chip-border-color` | | `--accent` | wie PC |
| `.category-chip[aria-pressed="true"]` | `--category-chip-fill` | | Akzent 25 % auf `--surface` | wie PC |
| `.category-chip__dot` | `--category-chip-dot` | width und height, Kreis | 11px | 10px |
| `.category-chip__dot` | `--category-chip-dot-fill` | background | `--accent` | wie PC |

**Zustände der Kacheln** (Klassen setzt die lib über `setFilter`, `setPickable`, `setSelected`):

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.element-tile` | `--element-tile-lift` | transform bei :hover | scale(1.12); 601–900 px: none | none |
| `.element-tile` | `--element-tile-shadow` | box-shadow bei :hover | `--shadow-md` | none |
| `.element-tile` | `--element-tile-layer` | z-index bei :hover und gewählt | 3 | wie PC |
| `.element-tile` | `--element-tile-speed` | transition (transform, box-shadow) | 0.12s ease | wie PC |
| `.element-tile` | `--element-tile-ring` | outline bei :focus-visible | 3px solid `--text-strong` | wie PC |
| `.element-tile` | `--element-tile-ring-gap` | outline-offset bei :focus-visible | 2px | wie PC |
| `.element-tile--faded` (gefiltert) | `--element-tile-pale` | opacity | 0.2 | wie PC |
| `.element-tile--locked` (gesperrt) | `--element-tile-pale` | opacity | 0.2 | wie PC |
| `.element-tile--locked` | `--element-tile-gray` | filter | grayscale(1) | wie PC |
| `.element-tile--locked` | `--element-tile-cursor` | cursor (dazu `pointer-events: none`) | not-allowed | wie PC |
| `.element-tile--selected` (gewählt) | `--element-tile-ring` | outline | 3px solid `--text-strong` | 4px solid `--text-strong` |
| `.element-tile--selected` | `--element-tile-ring-gap` | outline-offset | 1px | wie PC |
| `.element-tile--selected` | `--element-tile-lift` | transform | scale(1.08) | none |

**Verhalten**
- Klick auf eine Kachel ruft `onSelect(element)`; die Seite entscheidet: Element-Blatt öffnen oder (im Bindungsmodus) wählen.
- Filter: Antippen eines Chips blendet alle anderen Stoffgruppen aus (`.element-tile--faded`, bleiben anklickbar); nochmal Antippen hebt den Filter auf. Genau ein Chip ist `aria-pressed="true"` oder keiner. Der Bindungsmodus hebt den Filter auf.
- Gesperrt (`.element-tile--locked`): im Bindungsmodus alle Kacheln, die keine Hauptgruppe sind (Gruppe 1–2, 13–18).
- Hover nur am PC; zwischen 601 und 900 px ohne Vergrößern, nur Schatten.
- Handy „Alle“: die Tafel wischt seitlich, Periodenspalte und Ecke bleiben links stehen; „Hauptgruppen“: Nebengruppen und f-Block weg, an ihrer Stelle die Strichlinie, Symbole und Zahlen größer, keine Namen.
- Elementnamen stehen nur am PC in der Kachel (am Handy im Element-Blatt).

## Element-Blatt (`lib/periodic-table/element-sheet.css`, `fillElementSheet`)

Die lib füllt nur den Inhalt; Overlay, ×, Escape, Klick daneben, `inert` und Fokus-Rückgabe kommen von `openOverlay` der App ([Grundbausteine](base-components.md#dialoge)).

**PC** (640 × 580 px)
```
┌▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓┐  ← Band 14 px in Stoffgruppen-Farbe
│ ┌──────────┐                                 [×] │
│ │11   22.99│  Natrium                            │  ← große Kachel 120 × 120 | Name
│ │0.93      │  (Alkalimetalle)                     │  ← Stoffgruppen-Pille
│ │    Na    │                                     │
│ │ Natrium  │                                     │
│ └──────────┘                                     │
│ ┌ Atommasse ⓘ ───┐    Schalenmodell · Außenel.   │
│ │ 22.99 u        │          ╭───────╮            │
│ └────────────────┘        ╭─┤  11+  ├─╮          │  ← Schalen-Bild 270 × 270
│ ┌ Elektroneg. ⓘ ─┐        ╰─┤       ├─╯          │
│ │ 0.93           │          ╰───────╯            │
│ └────────────────┘ … Gruppe, Periode    2 · 8 · 1│
│ [‹ Ne 10]                             [12 Mg ›]  │  ← Blättern
└──────────────────────────────────────────────────┘
```
**Handy** (ganzer Bildschirm, 390 × 844)
```
┌▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓┐
│ ┌────────┐ Natrium       [×] │  ← Kachel 96 px (niedrig 86 px)
│ │   Na   │ (Alkalimetalle)    │
│ └────────┘                   │
│ ┌Atommasse─┐ ┌Elektroneg.─┐  │  ← Werte 2 × 2
│ ┌Gruppe────┐ ┌Periode─────┐  │
│ Schalenmodell · Außenel.     │
│        (Schalen-Bild)        │  ← 320 px (niedrig 200 px), füllt den Rest
│          2 · 8 · 1           │
│ [‹ Ne 10]         [12 Mg ›]  │
└──────────────────────────────┘
```
```
div.overlay
  div.dialog.element-sheet[data-category]  role="dialog" aria-modal aria-labelledby=Name   Spalte; Band oben als border-top
    button.close                         liegt über (oben rechts)
    header.element-sheet__head           Zeile
      div.element-card[data-category]    Raster (2 Spalten 1fr 1fr; Zeilen auto 1fr auto), Höhe aus dem Inhalt, feste Größe
        span.element-card__number.tip.tip--bottom   Spalte 1, Zeile 1, oben, nur so hoch wie die Zahl (tabindex 0, data-tip detail.number.tip)
        span.element-card__mass.tip.tip--bottom.tip--end   Spalte 2, Zeile 1; Text rechts
        span.element-card__en.tip.tip--bottom       Spalte 1, Zeile 1 unter der Nummer
        span.element-card__symbol        Spalten 1–2, Zeile 2; steht mittig, senkrecht mittig
        span.element-card__name          Spalten 1–2, Zeile 3; Text mittig
      div.element-sheet__title
        h2.element-sheet__name
        span.element-sheet__category     Pille: Name der Stoffgruppe
    div.element-sheet__body              PC: Raster (Spalten 1fr 1.25fr), Zellen senkrecht mittig · Handy: Spalte, füllt den Rest
      dl.element-facts                   Raster (1 Spalte) · Handy: 2 Spalten; am Handy steht die Liste mittig, Breite aus dem Inhalt (301 px bei 390)
        div.element-facts__item.tip      (4×: Atommasse, Elektronegativität, Gruppe, Periode; 2. und 4. mit .tip--end; tabindex 0)
          dt                             „Atommasse“ + span.element-facts__info „ⓘ“
          dd                             Wert
      figure.element-sheet__shell        Text mittig · Handy: füllt den Rest, Spalte, mittig
        figcaption                       „Schalenmodell · Außenelektronen“
        div.element-sheet__shell-figure
          svg.shell-model                steht mittig
        div.element-sheet__shell-text    „2 · 8 · <b>1</b>“ bzw. „Außenelektronen: <b>2</b>“
    nav.element-sheet__nav               Zeile, verteilt
      button.element-sheet__step         ‹ + Symbol + Nummer (Vorgänger); `visibility: hidden`, wenn es keinen gibt
      button.element-sheet__step         Nummer + Symbol + › (Nachfolger)
```
Abstände:
- Rand: seitlich `pad-dialog`, unten `pad-dialog`, oben `pad-title-bar-top`.
- Kopf rechts (Platz fürs ×), innen in der großen Kachel, Nummer → Elektronegativität, Rand der Stoffgruppen-Pille: Variablen der lib in der Tabelle.
- Kachel → Name: `gap-image`.
- Name → Stoffgruppen-Pille: `gap-title-content`.
- Kopf → Werte und Bild: `gap-section`.
- Werte ↔ Schalen-Bild: `gap-image` (PC nebeneinander, Handy untereinander).
- Wert → Wert: `gap-small-card`.
- Innen im Wert-Kasten: `pad-box`. Begriff → Wert: `gap-eyebrow`.
- Bildunterschrift → Bild → Text: `gap-below`.
- Inhalt → Blättern: `gap-buttons-bottom`.
- Im Blätter-Knopf: Pfeil → Symbol → Nummer `gap-beside`, seitlich `pad-button`.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.element-sheet` | `--window-width` | | 640px | 100% |
| `.dialog.element-sheet` | `--window-height` | max-height | – (Wert des Kerns) | 100dvh |
| `.dialog.element-sheet` | `--dialog-radius` | | – (wie `.dialog`) | 0 |
| `.dialog.element-sheet` | `--dialog-entrance` | | – (wie `.dialog`) | none |
| `.overlay:has(> .element-sheet)` | `--overlay-position` | | – (wie `.overlay`: center) | stretch |
| `.overlay:has(> .element-sheet)` | `--pad-overlay` | | – (wie `.overlay`) | 0px |
| `.element-sheet` | `--element-sheet-band` | border-top (ohne Stoffgruppe `--text-muted`) | 14px solid var(--accent, var(--text-muted)) | wie PC |
| `.element-sheet` | `--element-sheet-fill` | background | `--checks`, `--paper` | wie PC |
| `.element-sheet` | `--element-sheet-close-top`, `--element-sheet-close-right` | top, right des × | `--sp-3` | wie PC |
| `.element-sheet .close` | `--close-size` | | – (wie `.close`: 36px) | 44px |
| `.element-sheet__head` | `--element-sheet-head-inner-right` | padding-right (Platz fürs ×) | `--sp-8` | 36px |
| `.element-sheet__name` | `--element-sheet-name-size` | font-size (Gewicht 800) | 1.9rem | 1.6rem (niedrig 1.35rem) |
| `.element-sheet__name` | `--element-sheet-name-font` | color | `--text-strong` | wie PC |
| `.element-sheet__category` | `--element-sheet-category-fill` | background (Pille, Rand Pille) | Akzent 25 % auf `--surface` | wie PC |
| `.element-sheet__category` | `--element-sheet-category-font` | color | `--accent-text` | wie PC |
| `.element-sheet__category` | `--element-sheet-category-size` | font-size (Gewicht 700) | 0.9rem | wie PC |
| `.element-sheet__category` | `--element-sheet-category-radius` | border-radius | `--r-pill` | wie PC |
| `.element-sheet__category` | `--element-sheet-category-inner` | padding (Pille) | `pad-pill-vertical` `pad-pill-side` | wie PC |
| `.element-card` | `--element-card-size` | width und height | 120px | 96px (niedrig 86px) |
| `.element-card` | `--element-card-fill` | background (ohne Stoffgruppe `--text-muted`) | var(--accent, var(--text-muted)) | wie PC |
| `.element-card` | `--element-card-font` | color (die `.tip` darin erben) | `--on-accent` | wie PC |
| `.element-card` | `--element-card-radius` | border-radius | `--r-lg` | wie PC |
| `.element-card` | `--element-card-inner` | padding | `--sp-2` `--sp-3` | 6px |
| `.element-card__number` | `--element-card-number-size` | font-size (Gewicht 700) | 0.95rem | wie PC |
| `.element-card__mass` | `--element-card-mass-size` | font-size (Gewicht 600) | 0.8rem | wie PC |
| `.element-card__en` | `--element-card-en-size` | font-size (Gewicht 600) | 0.7rem | wie PC |
| `.element-card__en` | `--element-card-en-pale` | opacity | 0.85 | wie PC |
| `.element-card__en` | `--element-card-en-gap` | margin-top (Nummer → EN) | `--sp-4` | wie PC |
| `.element-card__symbol` | `--element-card-symbol-size` | font-size (Gewicht 800, line-height 1) | 2.5rem | 2.1rem (niedrig 1.7rem) |
| `.element-card__symbol` | `--element-card-symbol-row` | line-height | 1 | wie PC |
| `.element-card__name` | `--element-card-name-size` | font-size (Gewicht 600) | 0.75rem | 0.7rem |
| `.element-sheet__body` | `--element-sheet-body-display` | display | grid | flex |
| `.element-sheet__body` | `--element-sheet-body-columns` | grid-template-columns | 1fr 1.25fr | – |
| `.element-sheet__body` | `--element-sheet-body-direction` | flex-direction | row | column |
| `.element-sheet__body` | `--element-sheet-body-align` | align-items | center | stretch |
| `.element-sheet__body` | `--element-sheet-body-flex` | flex | 0 1 auto | 1 |
| `.element-facts` | `--element-facts-columns` | grid-template-columns | 1fr | 1fr 1fr |
| `.element-facts` | `--element-facts-self-vertical` | align-self | auto | center |
| `.element-facts__item` | `--element-facts-item-fill` | background | `--surface` | wie PC |
| `.element-facts__item` | `--element-facts-item-radius` | border-radius | `--r-md` | wie PC |
| `.element-facts__item` | `--element-facts-item-line` | box-shadow (Rand innen) | inset 0 0 0 1.5px `--border` | wie PC |
| `.element-facts__item:is(:focus-visible, .is-open)` | `--element-facts-item-line` | (kein Fokusring, der Kasten zeigt den Fokus; ohne Stoffgruppe `--border-strong`) | inset 0 0 0 2px var(--accent, var(--border-strong)) | wie PC |
| `.element-facts__item:hover` | `--element-facts-item-line` | (nur in `@media (hover: hover)`) | inset 0 0 0 2px var(--accent, var(--border-strong)) | – |
| `.element-facts dt` | `--element-facts-term-size` | font-size | `--fs-sm` | wie PC |
| `.element-facts dt` | `--element-facts-term-font` | color | `--text-muted` | wie PC |
| `.element-facts__info` | `--element-facts-info-size` | font-size | 0.85em | wie PC |
| `.element-facts dd` | `--element-facts-value-size` | font-size (Gewicht 700) | 1.05rem | wie PC |
| `.element-sheet__shell figcaption` | `--element-sheet-caption-size` | font-size (Gewicht 700) | 0.85rem | 0.9rem |
| `.element-sheet__shell figcaption` | `--element-sheet-caption-font` | color | `--text-muted` | wie PC |
| `.element-sheet__shell` | `--element-sheet-shell-display` | display | block | flex |
| `.element-sheet__shell` | `--element-sheet-shell-flex` | flex | 0 1 auto | 1 |
| `.shell-model` | `--shell-model-size` | width und height (Handy dazu max-width 100%) | 270px | 320px (niedrig 200px) |
| `.shell-model` | `--shell-model-max` | max-width | none | 100% |
| `.shell-model__ring` | `--shell-model-ring-stroke` | stroke (fill none) | `--border-strong` | wie PC |
| `.shell-model__ring` | `--shell-model-ring-line` | stroke-width | 1.5 | wie PC |
| `.shell-model__electron` | `--shell-model-electron-fill` | fill | `--accent` | wie PC |
| `.shell-model__electron` | `--shell-model-electron-stroke` | stroke | `--text-strong` | wie PC |
| `.shell-model__electron` | `--shell-model-electron-line` | stroke-width | 1.5 | wie PC |
| `.shell-model__core` | `--shell-model-core-fill` | fill | `--accent` | wie PC |
| `.shell-model__charge` | `--shell-model-charge-fill` | fill (Gewicht 800, mittig) | `--on-accent` | wie PC |
| `.shell-model__charge` | `--shell-model-charge-size` | font-size (im viewBox) | 13px | wie PC |
| `.element-sheet__shell-text` | `--element-sheet-shell-text-size` | font-size (Gewicht 600) | `--fs-md` | wie PC |
| `.element-sheet__shell-text` | `--element-sheet-shell-text-font` | color (`b` darin: `--accent-text`, Gewicht 800) | `--text-muted` | wie PC |
| `.element-sheet__step` | `--element-sheet-step-height` | min-height | 44px | wie PC |
| `.element-sheet__step` | `--element-sheet-step-fill` | background | `--surface-sunken` | wie PC |
| `.element-sheet__step` | `--element-sheet-step-fill-hover` | background bei :hover | Akzent 20 % auf `--surface-sunken` | – |
| `.element-sheet__step` | `--element-sheet-step-font` | color | `--text-strong` | wie PC |
| `.element-sheet__step` | `--element-sheet-step-size` | font-size (Gewicht 700) | 1.05rem | wie PC |
| `.element-sheet__step` | `--element-sheet-step-radius` | border-radius | `--r-pill` | wie PC |
| `.element-sheet__step small` | `--element-sheet-step-number-size` | font-size | `--fs-xs` | wie PC |
| `.element-sheet__step small` | `--element-sheet-step-number-font` | color | `--text-muted` | wie PC |
| `.element-sheet__step svg` | `--element-sheet-step-icon` | width und height (stroke currentColor, runde Enden; der rechte Pfeil gespiegelt) | 18px | wie PC |
| `.element-sheet__step svg` | `--element-sheet-step-icon-line` | stroke-width | 2.4 | wie PC |

**Inhalt**:
- Kachel: Ordnungszahl, Atommasse (wie in den Daten), Elektronegativität (`toFixed(2)`, ohne Wert „—“), Symbol, Name. Die drei Zahlen haben Tooltips nach unten (`detail.number.tip`, `detail.mass.tip`, `detail.en.tip`).
- Werte: Atommasse „<Masse> u“, Elektronegativität wie oben, Gruppe „<römisch> (Hauptgruppe)“ bzw. „(Nebengruppe)“ (`detail.group.main`/`.sub`, f-Block mit Gruppe 0: „—“), Periode. Jeder Kasten ist ein Tooltip (`….fact-tip`, `detail.group.tip`, `detail.period.tip`).
- Schalen-Bild (`viewBox 0 0 200 200`): Hauptgruppen und Z ≤ 2: so viele Ringe wie Schalen nach dem Aufbauprinzip (`ORBITALS`), Text „2 · 8 · 1“ mit der letzten Zahl fett. Nebengruppen und f-Block: so viele Ringe wie die Periode, Außenelektronen 2 außer den Ausnahmen aus den Daten (`outerExceptions`) (Cr, Cu, Nb, Mo, Ru, Rh, Ag, Pt, Au: 1; Pd: 0; Lr: 3), Text „Außenelektronen: n“ (`detail.outer`). Ringe gleichmäßig von r 30 bis r 92 (nur ein Ring: r 46); nur auf dem äußeren Ring die Außenelektronen (r 5.5), gleich verteilt ab oben; Kern r 17 mit „Z+“.
- Blättern: Vorgänger/Nachfolger nach Ordnungszahl; Knopf mit Symbol (fett) und Nummer (klein); `aria-label` `detail.prev`/`detail.next`. Am Anfang/Ende ist der Knopf unsichtbar.

**Verhalten:** Öffnet sich beim Antippen einer Kachel (außer im Bindungsmodus); Fokus auf ×. Pfeiltasten links/rechts blättern (die lib setzt keinen Listener am Dokument). Escape, ×, Klick daneben schließen; der Fokus kehrt zur Kachel zurück. Tooltips im Blatt sind antippbar.

## Bindungsleiste (Seite)

Startet über das Panel „Bindung bauen“ bzw. den Tab „Bindung“. Die Tafel bleibt sichtbar; Nebengruppen sind gesperrt.

**PC** (unten mittig, 380 × 62 px)
```
              ┌──────────────────────────────────────────┐
              │ [Na ×] + [Cl ×]          [ Los ]  Beenden │   ← leer: „Klicke 1–2 Elemente an“, „Los“ gesperrt
              └──────────────────────────────────────────┘
```
**Handy** (über der unteren Leiste, volle Breite, 69 px)
```
├──────────────────────────────┤
│ [Na ×] + [Cl ×]      [ Los ] │   ← ohne „Beenden“ (das übernimmt die untere Leiste)
├──────────────────────────────┤
│  PSE  Lernkarten  Quiz Bindung│
```
```
div.bond-bar                             liegt über (fest unten), Zeile
  div.bond-bar__picked                   Zeile, füllt den Rest, Mindesthöhe `--bond-bar-picked-height`
    span.bond-bar__hint                  „Klicke 1–2 Elemente an“ (nur ohne Wahl)
    button.bond-pick[data-category]      (je gewähltes Element) Zeile, mittig; aria-label „<Name> entfernen“
      b.bond-pick__symbol
      span.bond-pick__remove             „×“
    span.bond-bar__plus                  „+“ zwischen zwei Chips
  button.btn.btn--primary.bond-bar__go   „Los“; gesperrt ohne Wahl
  button.head-link.bond-bar__finish      „Beenden“; nur PC
```
Abstände: Teil → Teil der Leiste `gap-button`. Chip → „+“ → Chip `gap-beside`. Symbol → × im Chip `gap-beside`. Chip seitlich `pad-button`. „Beenden“ seitlich `pad-text-button`. Rand der Leiste: `--sp-2` `--sp-2` `--sp-2` `--sp-4` (keine Beziehung passt), Handy `--sp-2` `--sp-3` `--sp-2` `--sp-4`.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.bond-bar` | `--bond-bar-bottom` | bottom | `--sp-5` | `--bottombar-h` |
| `.bond-bar` | `--bond-bar-left` | left | 0 | wie PC |
| `.bond-bar` | `--bond-bar-right` | right | 0 | wie PC |
| `.bond-bar` | `--bond-bar-margin` | margin-inline (mittig, ersetzt translateX) | auto | 0 |
| `.bond-bar` | `--bond-bar-fit` | width | fit-content | auto |
| `.bond-bar` | `--bond-bar-width` | min-width | 380px | 0 |
| `.bond-bar` | `--bond-bar-height` | min-height | auto | 64px (mit „Los“ in `--control-height` wird sie höher, das ist richtig) |
| `.bond-bar` | `--bond-bar-inner` | padding (keine Beziehung passt) | `--sp-2` `--sp-2` `--sp-2` `--sp-4` | `--sp-2` `--sp-3` `--sp-2` `--sp-4` |
| `.bond-bar__picked` | `--bond-bar-picked-height` | min-height | 44px | wie PC |
| `.bond-bar` | `--bond-bar-fill` | background | `--surface` | wie PC |
| `.bond-bar` | `--bond-bar-border` | border (ohne oben) | 1.5px solid `--border` | none |
| `.bond-bar` | `--bond-bar-border-top` | border-top | 1.5px solid `--border` | 1px solid `--border` |
| `.bond-bar` | `--bond-bar-radius` | border-radius | `--r-lg` | 0 |
| `.bond-bar` | `--bond-bar-shadow` | box-shadow | `--shadow-md` | `--shadow-bottombar` |
| `.bond-bar__hint` | `--bond-bar-hint-font` | color (Gewicht 600) | `--text-muted` | wie PC |
| `.bond-bar__plus` | `--bond-bar-plus-font` | color (Gewicht 800) | `--text-muted` | wie PC |
| `.bond-pick` | `--bond-pick-height` | min-height | `--control-height` | wie PC (`--control-height`) |
| `.bond-pick` | `--bond-pick-fill` | background | `--accent` (Stoffgruppe) | wie PC |
| `.bond-pick` | `--bond-pick-font` | color | `--on-accent` | wie PC |
| `.bond-pick` | `--bond-pick-radius` | border-radius | `--r-md` | wie PC |
| `.bond-pick` | `--bond-pick-size` | font-size (Gewicht 800) | 1.1rem | 1.15rem |
| `.bond-pick__remove` | `--bond-pick-remove-pale` | opacity (Gewicht 600) | 0.7 | wie PC |
| `.bond-pick:hover .bond-pick__remove` | `--bond-pick-remove-pale` | | 1 | – |
| `.bond-bar__go` | `--bond-bar-go-width` | min-width | 84px | 88px |
| `.bond-bar__go` | `--btn-height` | | – (wie `.btn`: `--control-height`) | wie PC (`--control-height`) |
| `.bond-bar__finish` | `--bond-bar-finish-display` | display | flex | none |

Der Knopf „Beenden“ ist ein `.head-link` ([Grundbausteine](base-components.md#knöpfe), Gewicht dort 700).

**Verhalten**
- Start: Filter aus, Nebengruppen gesperrt, Wahl leer, Leiste sichtbar.
- Antippen einer Hauptgruppen-Kachel wählt sie (`.element-tile--selected`). Dasselbe Element darf zweimal gewählt werden (Cl + Cl). Ein drittes ersetzt das älteste. Das × am Chip entfernt dieses Element.
- „Los“ öffnet den Bindungsfilm; die Wahl bleibt danach stehen.
- „Beenden“ (PC) bzw. Wechsel des Tabs (Handy) beendet den Modus: Film zu, Sperre weg, Wahl leer, Leiste weg.
- Handy: Ist die Leiste offen, fallen Hinweis und Tipp-Maskottchen weg, die Tafel hält unten so viel frei, wie die Leiste hoch ist (`--bond-bar-h`, misst `bond.js`). Ist der Film offen, ist die Leiste weg.

## Bindungsfilm (`lib/periodic-table/bond-film.css`, `bond-film.js`)

Rahmen: `openOverlay` der App; am Handy immer Ansicht (`.overlay--view-fixed`, [Themenseite](topic-page.md#untere-leiste-handy)). Die lib zeichnet nur die Bühne und liefert Plan, Satz und Ergebnis (`planBond`, `bondKind`, `createBondFilm`).

**PC** (840 × 541 px; Bühne 492 × 445, Seite 280 px)
```
┌▓ Bindung (Na + Cl) ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓[×]┐  ← Titelzeile in --cyan, Chip mit der Wahl
│ ┌───────────────────────────────┐   ┌──────────────────┐ │
│ │                               │   │ Satz (5 Zeilen,  │ │  ← fester Platz
│ │                               │   │ feste Höhe)      │ │
│ │       Bühne 420 × 380         │   └──────────────────┘ │
│ │                               │          NaCl          │  ← Ergebnis, erscheint am Ende
│ │                               │     Natriumchlorid     │
│ │                               │     (Ionenbindung)     │
│ │                               │  [ ↺ Nochmal ansehen ] │
│ │                               │  [ Andere Elemente  ]  │
│ └───────────────────────────────┘                        │
└──────────────────────────────────────────────────────────┘
```
**Handy** (Ansicht zwischen Kopf und Leiste)
```
┌──────────────────────────────┐
│ ⚭ Bindung (Na + Cl)  Beenden │  ← Titel links, Icon nur Handy
│ ┌▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓┐ │  ← Band 14 px --cyan
│ │        Bühne             │ │  ← füllt den Rest
│ │ ┌──────────────────────┐ │ │
│ │ │ Satz (3 Zeilen)      │ │ │
│ │ └──────────────────────┘ │ │
│ │          NaCl            │ │
│ │ [Nochmal] [Andere Elem.] │ │  ← zwei Spalten
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
**Stopp-Ansicht** (statt Bühne und Seite, wenn keine Bindung geht)
```
      Kupfer ist ein Nebengruppen-Element          ← film.stop.sub.title
   Für die Nebengruppen gibt es keine einfache …   ← film.stop.sub.text
         [ Andere Elemente wählen ]
```
```
div.overlay.overlay--view-fixed
  div.dialog.bond-film  role="dialog" aria-modal aria-labelledby=Titel   PC: Spalte · Handy: Spalte, schneidet ab (overflow clip)
    header.bond-film__head               Zeile, verteilt; PC: Fläche `--cyan` (Titelzeile mit ×) · Handy: ohne Fläche, Höhe aus dem Inhalt
      h2.bond-film__title                Zeile
        span                             Zeile: svg.panel__icon (Icon `bond`, nur Handy) + „Bindung“
        span.bond-film__chip             „Na + Cl“
      button.head-link.bond-film__quit   „Beenden“, rechts außen; nur Handy
      button.close.close--on-accent      rechts außen; nur PC
    div.bond-film__body                  PC: Raster (Spalten 1fr 280px), Zellen senkrecht mittig · Handy: Spalte, füllt den Rest; Blatt mit Band (`hidden` in der Stopp-Ansicht)
      div.expl-stage.bond-film__stage    Seitenverhältnis 420/380 · Handy: füllt den Rest (ohne Seitenverhältnis)
        svg  role="img"                  Block, volle Breite und Höhe; viewBox 0 0 420 380 · Handy: Kamera folgt der Zeichnung (siehe Verhalten)
      div.bond-film__side                Spalte · Handy: Höhe aus dem Inhalt
        p.bond-film__caption  aria-live="polite"   feste Höhe (Zeilen aus der Tabelle), Kasten
        div.bond-film__end               Spalte, mittig, Text mittig; unsichtbar bis zum Ende (`.is-shown`)
          div.bond-film__formula
          div.bond-film__name            Mindesthöhe eine Zeile (1.5em), auch wenn leer
          span.bond-film__type           Pille: „Ionenbindung“ / „Elektronenpaarbindung (Atombindung) · unpolar|polar“ / „Metallbindung“ (`film.type.…`)
          div.bond-film__buttons         Raster (1 Spalte) · Handy: 2 Spalten
            button.btn                   „↺ Nochmal ansehen“
            button.btn.btn--primary      „Andere Elemente“
    div.bond-film__stop  hidden          Spalte, Text mittig · Handy: füllt den Rest, senkrecht mittig; Blatt mit Band
      h3.bond-film__stop-title
      p                                  höchstens 46ch, steht mittig
      button.btn.btn--primary            „Andere Elemente wählen“ (film.stop.again)
```
Abstände:
- Rand, Titelzeile, Bühne ↔ Seite, Satz, Ergebnis und Stopp-Ansicht: Variablen der lib in der Tabelle.
- Titel: „Bindung“ → Chip `gap-beside`. Icon → Text `gap-beside`.
- Chip: `pad-pill-vertical` · `pad-pill-side`.
- Bindungsart-Pille: `pad-pill-vertical` · `pad-pill-side`.
- Stopp-Ansicht: Titel → Text `gap-title-content`. Text → Knopf `gap-buttons-bottom`.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.bond-film` | `--window-width` | | 840px | 100% (Ansicht) |
| `.bond-film` | `--bond-film-overflow` | overflow | hidden | clip |
| `.dialog.bond-film` | `--bond-film-inner` | padding | 0 | `--sp-2` `--sp-4` `--sp-3` |
| `.bond-film__head` | `--bond-film-head-fill` | background | `--cyan` | none |
| `.bond-film__head` | `--bond-film-head-font` | color | `--on-accent` | `--text-strong` |
| `.bond-film__head` | `--bond-film-head-inner` | padding | `--sp-3` `--sp-3` `--sp-3` `--sp-6` | 2px 0 `--sp-3` (niedrig 2px 0 `--sp-2`) |
| `.bond-film__title` | `--bond-film-title-size` | font-size (Gewicht 800) | 1.3rem | 1.15rem |
| `.bond-film__title` | `--bond-film-icon-display` | display an `.panel__icon` | none | block |
| `.bond-film__title` | `--bond-film-icon-size` | width und height an `.panel__icon` | – | 22px |
| `.bond-film__title` | `--bond-film-icon-font` | color an `.panel__icon` | – | `--cyan-text` |
| `.bond-film__chip` | `--bond-film-chip-fill` | background (Rand Pille) | `--shine` 45 % | `--cyan` 22 % auf `--surface` |
| `.bond-film__chip` | `--bond-film-chip-font` | color | erbt (`--on-accent`) | `--cyan-text` |
| `.bond-film__chip` | `--bond-film-chip-size` | font-size | 1rem | 0.85rem |
| `.bond-film__quit` | `--bond-film-quit-display` | display | none | flex |
| `.bond-film` | `--bond-film-close-display` | display an `.close` | flex | none (Ansicht) |
| `.bond-film__body, .bond-film__stop` | `--bond-film-sheet-fill` | background | `--checks`, `--paper` | wie PC |
| `.bond-film__body, .bond-film__stop` | `--bond-film-sheet-band` | border-top | none | 14px solid `--cyan` |
| `.bond-film__body, .bond-film__stop` | `--bond-film-sheet-radius` | border-radius | 0 | `--r-lg` |
| `.bond-film__body, .bond-film__stop` | `--bond-film-sheet-shadow` | box-shadow | none | `--shadow-sm` |
| `.bond-film__body, .bond-film__stop` | `--bond-film-sheet-flex` | flex | 0 1 auto | 1 1 0 |
| `.bond-film__body` | `--bond-film-body-display` | display | grid | flex (Spalte) |
| `.bond-film__body` | `--bond-film-body-columns` | grid-template-columns | 1fr 280px | – |
| `.bond-film__body` | `--bond-film-body-align` | align-items | center | stretch |
| `.bond-film__body` | `--bond-film-body-inner` | padding | `--sp-4` `--sp-6` `--sp-5` | `--sp-3` (niedrig `--sp-2` `--sp-3`) |
| `.bond-film__body` | `--bond-film-body-gutter` | gap (Bühne ↔ Seite) | `--sp-5` | `--sp-3` (niedrig `--sp-2`) |
| `.expl-stage.bond-film__stage` | `--bond-film-stage-ratio` | aspect-ratio | 420 / 380 | auto |
| `.expl-stage.bond-film__stage` | `--bond-film-stage-flex` | flex | 0 1 auto | 1 1 0 |
| `.expl-stage.bond-film__stage` | `--stage-fill`, `--stage-border`, `--stage-shadow`, `--pad-stage` | (Bühne ohne Fläche, Rand, Schatten und Rand innen) | none, 0, none, 0 | wie PC |
| `.expl-stage.bond-film__stage` | `--stage-height` | max-height des svg (Player-Grenze 34dvh aus) | none | wie PC |
| `.bond-film__side` | `--bond-film-side-flex` | flex | 0 1 auto | none |
| `.bond-film__side` | `--bond-film-side-gutter` | gap (Satz → Ergebnis) | `--sp-5` | `--sp-3` (niedrig `--sp-2`) |
| `.bond-film__caption` | `--bond-film-caption-rows` | height = Zeilen × Zeilenhöhe + 2 × Rand oben/unten | 5 | 3 |
| `.bond-film__caption` | `--bond-film-caption-inner-vertical` | padding oben/unten (auch in der Höhe) | `--sp-3` | 10px (niedrig 7px) |
| `.bond-film__caption` | `--bond-film-caption-inner-side` | padding seitlich | `--sp-4` | 12px (niedrig 10px) |
| `.bond-film__caption` | `--bond-film-caption-size` | font-size | `--fs-md` | 0.98rem (niedrig 0.88rem) |
| `.bond-film__caption` | `--bond-film-caption-row` | line-height | 1.5 | 1.45 (niedrig 1.4) |
| `.bond-film__caption` | `--bond-film-caption-fill` | background | `--surface` | wie PC |
| `.bond-film__caption` | `--bond-film-caption-radius` | border-radius | `--r-md` | wie PC |
| `.bond-film__caption` | `--bond-film-caption-line` | box-shadow (Rand innen) | inset 0 0 0 1.5px `--border` | wie PC |
| `.bond-film__caption` | `--bond-film-caption-entrance` | animation bei `.is-in` (von opacity 0, 4px tiefer) | bond-film-fade 0.4s ease-out | wie PC |
| `.bond-film__end` | `--bond-film-end-visibility` · `--bond-film-end-pale` | visibility · opacity | hidden · 0 (`.is-shown`: visible · 1) | wie PC |
| `.bond-film__end` | `--bond-film-end-speed` | transition | opacity 0.5s ease | wie PC |
| `.bond-film__end` | `--bond-film-end-gutter` | gap (Formel → Name → Art → Knöpfe) | `--sp-2` | wie PC (niedrig 4px) |
| `.bond-film__formula` | `--bond-film-formula-size` | font-size (Gewicht 800, line-height 1.1) | 2.6rem | 2.2rem (niedrig 1.7rem) |
| `.bond-film__formula` | `--bond-film-formula-font` | color | `--text-strong` | wie PC |
| `.bond-film__formula` | `--bond-film-formula-row` | line-height | 1.1 | wie PC |
| `.bond-film__name` | `--bond-film-name-size` | font-size (Gewicht 700) | 1.1rem | wie PC (niedrig 0.95rem) |
| `.bond-film__name` | `--bond-film-name-min` | min-height | 1.5em | wie PC |
| `.bond-film__type` | `--bond-film-type-fill` | background (Pille, Rand Pille) | `--cyan` 22 % auf `--surface` | wie PC |
| `.bond-film__type` | `--bond-film-type-font` | color | `--cyan-text` | wie PC |
| `.bond-film__type` | `--bond-film-type-size` | font-size (Gewicht 700) | `--fs-sm` | wie PC |
| `.bond-film__buttons` | `--bond-film-buttons-columns` | grid-template-columns | 1fr | 1fr 1fr |
| `.bond-film__buttons` | `--bond-film-buttons-gap` | margin-top (zusätzlich zu end-gutter) | `--sp-3` | `--sp-1` (niedrig 0) |
| `.bond-film__buttons` | (Knopf → Knopf) gap fest | gap | `--sp-2` | wie PC |
| `.bond-film__buttons .btn` | `--btn-height` | | – (wie `.btn`) | wie PC (niedrig 40px) |
| `.bond-film__stop` | `--bond-film-stop-inner-vertical` | padding oben/unten | `--sp-10` | `--sp-6` |
| `.bond-film__stop` | `--bond-film-stop-inner-side` | padding seitlich | `pad-dialog` | `--sp-4` |
| `.bond-film__stop` | `--bond-film-stop-justify` | justify-content | flex-start | center |
| `.bond-film__stop-title` | `--bond-film-stop-title-size` | font-size | 1.3rem | wie PC |
| `.bond-film__stop p` | `--bond-film-stop-measure` | max-width | 46ch | wie PC |

**Bühne: Farben und Klassen.** Die Klassen kommen aus der Bühne des Players (`.expl-stage …`, [Player](player.md#bühne-farben-werte-regeln-cssengineexplainercss)). Weil der Film nicht in `.expl-dialog` liegt, setzt `.bond-film__stage` die Bühnen-Variablen selbst, alle als Token (lib: hier auch Rollen-Tokens wie `--text-strong`, `--text-muted`, `--border-strong`, `--green`):

| Klasse | Variable | wirkt auf | Wert |
|---|---|---|---|
| `.bond-film__stage` | `--electron` | Elektron, Platz, Paar | `--yellow` |
| `.bond-film__stage` | `--electron-stroke` | Rand Elektron | `--amber-text` |
| `.bond-film__stage` | `--ring` | Ring | `--draw-slate-600` |
| `.bond-film__stage` | `--spark` | Funken | `--draw-yellow-300` |
| `.bond-film__stage` | `--atom-green`, `--atom-rose` | | `--draw-green-400`, `--draw-rose-400` |
| `.bond-film__stage .atom-bg` | `--atom-bg-fill` | fill (Fläche im Atom) | `--paper` |
| `.expl-stage.bond-film__stage .ring.outer` | `--ring-stroke` · `--ring-line` · `--ring-glow` | stroke · stroke-width · filter | `--border-strong` · 2.5 · none |
| `.expl-stage.bond-film__stage .ring.outer.ok` | `--ring-stroke` · `--ring-line` | (Atom voll) | `--green` · 3.5 |
| `.bond-film__stage .gas` | `--gas-fill` · `--gas-stroke` · `--gas-line` · `--gas-dash` | Elektronengas | `--yellow` 16 % · `--yellow` 60 % · 2 · 6 5 |
| `.bond-film__stage .bond` | `--bond-stroke` · `--bond-line` | Bindungsstrich (runde Enden) | `--text-strong` · 4 |
| `.bond-film__stage .sym` | `--sym-halo` · `--sym-halo-line` | stroke hinter der Schrift (`paint-order: stroke`, runde Ecken) | `--paper` · 6px |
| `.bond-film__stage .sym__charge` | `--sym-charge-size` · `--sym-charge-shift` | font-size · baseline-shift (Ladung am Ionen-Namen, `tspan`) | 0.7em · 0.45em |
| `.bond-film__stage .pull` | `--pull-stroke` · `--pull-line` | Anziehungs-Pfeile (fill none, runde Enden) | `--text-muted` · 2.5 |

Unverändert aus dem Player: `.e`, `.seat` (blinkt), `.atom-core` (Farbe über `tone-<category>`), `.atom-eye`, `.atom-mouth`, `.sym`, `.spark`, `.pair`.

**Verhalten**
- „Los“ rechnet den Plan nach der Oktettregel: Ionenbindung (Metall + Nichtmetall), Elektronenpaarbindung (Nichtmetalle), Metallbindung (nur Metalle) oder Stopp (Nebengruppe, Edelgas, Gitter statt Molekül, Verhältnis geht nicht auf). Stopp: Stopp-Ansicht mit Titel und Text aus `film.stop.<key>`, Fokus auf ihren Knopf. Sonst: Formel, Name (aus `film.mol.…` bzw. `film.saltName`, sonst leer) und Bindungsart stehen fest, der Film läuft von selbst, Fokus auf ×.
- Der Satz wechselt mit dem Film; jeder Satz bleibt mindestens 1800 ms + 55 ms je Zeichen stehen. Am Ende blendet das Ergebnis ein (0.5 s).
- „Nochmal ansehen“ spielt den Film neu. „Andere Elemente“, ×, „Beenden“ (Handy), Escape und Klick daneben gehen zurück zur Wahl; die Wahl bleibt stehen.
- Bühne (`viewBox 0 0 420 380`, Mitte y 185): Atom mit Außenschale r 52 (Periode 1: r 34), 8 Plätze (H: 2) je ±16° (H ±22°) um oben/rechts/unten/links, Elektronen r 5, freie Plätze r 5.5, Kern r 17 mit Gesicht (traurig → froh, wenn voll), Symbol r + 24 darunter; schrumpft das Atom, bleibt der Name gleich groß (unter dem kleineren Ring). Ionen-Name: Symbol, dahinter die Ladung als normales Zeichen hochgestellt („Mg“ + „2+“, `tspan.sym__charge`), kein Unicode. Ionen: Elektron fliegt im Bogen (1100 ms), Metall-Ion schrumpft auf 70 %, Nichtmetall auf 88 %, Pfeile → ←, dann rücken sie zusammen. Elektronenpaar: je ein Elektron in die Mitte (800 ms), Paar als Ellipse, wird zum Strich (900 ms). Metall: 6 Atome (2 × 3; am Handy 4 Atome, 2 × 2) geben ihre Elektronen ins Elektronengas ab. Alle Bewegung über das eigene `tween` mit Abbruch (`stop()`).
- Kamera am Handy (bis 600 px, `follow: PHONE`): Die viewBox folgt dem Rahmen der Zeichnung (`getBBox`) mit 22 Rand, im Seitenverhältnis 420 : 380, nie schmaler als 300. Sie gleitet ruhig hin (je 1/60 s 6 % des Wegs), bei weniger Bewegung springt sie. Am PC bleibt die ganze Fläche 0 0 420 380.
- Formel im Film und im Chip: Unicode-Text (`₂`, `⁺`).

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.element-tile` | `position: relative`, damit Hover und Wahl mit `z-index` über den Nachbarn liegen; Vergrößern per `transform` ohne Platzbedarf |
| `.element-tile`, `.table-axis`, `.periodic-table__gap`, `.category-filter` (PC) | Zelle im Raster der Tafel per Inline-`style` aus JS (zur Laufzeit berechnete Grid-Positionen) |
| `.table-axis--period`, `.table-axis--corner` (Handy) | `sticky`, links 0, Ebene 4, Fläche `--bg` |
| `.periodic-table__tools` (Handy) | `position: relative`, Ebene 1 |
| `.bond-bar` | fest unten; PC mittig (`left: 0; right: 0; margin-inline: auto; width: fit-content`, kein `transform`), `bottom: --sp-5`; Handy volle Breite über der unteren Leiste (`bottom: --bottombar-h`); Ebene `--z-float` |
| `.element-sheet .close` | `position: absolute`, oben `--sp-3`, rechts `--sp-3` |
| `.overlay` (Element-Blatt, Film) | fest über dem ganzen Schirm (Kern); Film am Handy als `.overlay--view-fixed` zwischen Kopf und Leiste |
| `.tip__bubble`, `.tip__tail` (Kachel im Blatt, Werte) | wie [Grundbausteine](base-components.md#lage-außerhalb-des-flusses) |

## Entscheidungen

1. **Seitenrahmen:** `page--fit` wie im Original (Entscheidung des Nutzers): Die Seite füllt die Bildschirmhöhe ohne Scrollen, die Zeilen der Tafel sind `1fr`, die Kacheln werden mit der Fensterhöhe höher oder flacher. Gilt nur für die Themenseite, deren Hauptteil die Tafel ist.
2. **Breite:** Die Tafel füllt `main.container` der Themenseite (`--content-max`); kein eigenes Maß.
3. **Hinweis am Handy:** Einmalige Ausnahme: wie im Original unter der Tafel (`p.periodic-table__notice`, nur bei „Hauptgruppen“ und außerhalb des Bindungsmodus (`.periodic-table--picking`), Text mittig, Größe 0.9rem, niedrig 0.8rem, Farbe `--text-muted`). Kein `p.pages-notice` oben auf dieser Seite (`MAIN.notice: false`).
4. **Rand am Handy:** wie auf jeder Themenseite (`pad-page-topic`); die wischende Tafel bleibt im Container.
5. **Kachel → Kachel, Größen, Akzent-Mischungen, Ebenen, Übergang, Bedienhöhe von Chips und Umschalter, Fokusring, Band als `border-top`, Unicode-Formeln im Film:** innerhalb der lib eigene Werte (Regel **Werte** oben). Keine neue Zeile in der Abstandstabelle.
6. **Werte-Datei:** siehe **Werte** oben.
7. **Attribut:** `data-category` (wie in der App). Die Regel, die daraus `--accent` macht, gehört in die lib-CSS der Tafel; DESIGN.md nennt ebenfalls `data-category`.
8. **Stoffgruppen-Chip und Umschalter:** eigene Bausteine der lib, keine Variante von `.chip`.
9. **× im Element-Blatt:** liegt über (oben rechts im Blatt), wie im Original; Eintrag in „Lage außerhalb des Flusses“.
10. **Bindungsleiste (Seite):** folgt dem Kern: Knöpfe mit `--control-height` (die gewählten Elemente `.bond-pick` sind kleiner, 40/44 px aus der Tabelle); mittig über `left: 0; right: 0; margin-inline: auto; width: fit-content` (kein `transform`, kein Halter). Die Leiste selbst behält ihre Höhe aus der Tabelle.
11. **Fokus im Film am Handy:** Ist das × verborgen, bekommt der erste Knopf im Film den Fokus (Dialog-Regel in [base-components.md](base-components.md)).
12. **Pfeiltasten im Blatt:** Die lib gibt eine Tastenfunktion zurück (`keydown`), der Dialog der Seite hängt sie an sich, nicht ans Dokument.
13. **Ausnahmen der Außenelektronen:** in den Daten (`data/content/chemistry/sec-2/periodic-table/periodic-table.json`, `outerExceptions`), die lib bekommt sie als Parameter.
14. **Eigene Farben der Tafel** sind Tokens in `css/theme.css`: `--c-main-group: #075985`, `--c-main-group-light: #7dd3fc`, `--c-sub-group-light: #fcd34d`, `--table-axis-text: #4b5563`. Alle übrigen Farben sind ebenfalls Tokens (Stoffgruppen `--c-…`, Bühne `--draw-…`, `--amber-text`, `--paper`). Der Bindungsfilm liegt nicht in `.expl-dialog` und setzt die Bühnen-Variablen deshalb selbst (Werte wie im Player).

Schnittstellen der lib: `createPeriodicTable(container, { elements, categories, t, phone, onSelect })` gibt `setFilter`, `setPickable`, `setSelected`, `cell`, `destroy` zurück; `fillElementSheet(holder, element, { elements, t, lang, outerExceptions, onStep })` gibt `keydown` zurück; `planBond(elements, { molecules, anions, t, name })`, `bondKind(plan, t)`; `createBondFilm(svg, plan, { t, name, say, done, reducedMotion })` gibt `play`, `stop` zurück. Lernkarten: [Lernkarten](cards.md).
