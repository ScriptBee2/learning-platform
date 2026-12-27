# Themenseite

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [cards.md](cards.md), [mascot.md](mascot.md).
Beschreibt: `css/base.css` (Kopf, Seitenleiste, Leiste), `css/engine/rule-cards.css`.
**Werte:** `css/values/topic-page.css`.
**Inhalte:** Lochkarten aus `data/content/<subject>/<level>/<topic>/rule-cards.json`, Texte unter `<subject>.<topic>.punch-card.…`; Bilder in `assets/images/<subject>/`. Leiste und Seitenleiste: `bottombar.…`, `sidebar.…`. Aufbau der Datei: [data.md](data.md#lochkarten).

Abstände nach [Abstände](../DESIGN.md#abstände) (Beziehung in Klammern, wo sie nicht offensichtlich ist).

## Themenseite: Kopf

**PC**
```
┌───────────────────────────────────────────────────────┬──────────┐
│ [zurück][⌂]  Mathematik Grundlagen 👉 Karte antippen    │ Seiten-  │   ← bleibt oben stehen; Raster Schilder | Titel | leer: Titel und Hinweis mittig, nie unter den Schildern
│                                                       │ leiste   │
│  ● Rechenregeln                                       │          │
│  ...                                                  │          │
```
**Handy**
```
┌────────────────────────────────┐
│ [zurück][⌂] Mathematik         │  ← bleibt oben stehen; Schilder senkrecht mittig zum (auch zweizeiligen) Titel
│             Grundlagen         │
├────────────────────────────────┤
│   👉 Karte antippen zum Umdrehen│
│ ...                            │
```
```
body.page.page--scroll.page--topic.page--with-sidebar   Spalte
  div.topic-head                         bleibt oben stehen (sticky) · PC: Raster 1fr auto 1fr · Handy: Zeile
    div.nav-buttons                      Zeile, PC in Spalte 1
      a.back
      a.home
    header.topbar                        PC: Spalte 2, Text mittig · Handy: füllt den Rest, Text links
      div.topbar__row                    Zeile mit Umbruch, Grundlinie (PC mittig)
        h1.topbar__title
        span.topbar__hint                nur PC; fehlt, wenn der Hauptteil keinen Hinweis hat (`MAIN` ohne `hint`, z. B. Probetest)
  main.container                         Spalte, steht mittig (max-width `--content-max`)
    p.pages-notice                     nur Handy, Text mittig; fehlt ohne Hinweis
    section.rule-section (je Kapitel)    → „Kapitel und Lochkarten“
  aside.sidebar                          → „Seitenleiste“ (nur PC; Handy: nur als Lernkarten-Ansicht)
  nav.bottombar                             → „Untere Leiste“ (nur Handy)
  div.hamster-tip                        Tipp-Maskottchen (fertiger Baustein, [Maskottchen](mascot.md)), letztes Kind des `body`
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.nav-buttons` | `--sign-height` | Höhe des Holz-Bilds im Feld | 40px | 44px |
| `.topbar__title` | `--topbar-title` | font-size | `--fs-3xl` | `--fs-xl` |
| `.topbar__title` | `--topbar-rows` | -webkit-line-clamp (`-webkit-box-orient: vertical` und `.topbar` `min-width: 0` stehen immer; das Handy stellt nach dem Schema `topbar-title-display: -webkit-box` und `topbar-title-overflow: hidden` um) | none | 2 |
| `.topbar__title` | `--topbar-weight` | font-weight | `--weight-heading` | wie PC |
| `.topbar__title` | `--topbar-color` | color | `--text` | wie PC |
| `.topbar__hint, .pages-notice` | `--notice-size` | font-size | `--fs-sm` | wie PC |
| `.topbar__hint, .pages-notice` | `--notice-color` | color | `--text-muted` | wie PC |
| `.container` | `--content-width` | max-width | `--content-max` | none |
| `.container` | `--container-inner` | padding oben und seitlich (unten trägt `body` den Platz unten) | 0 | `--pad-page-topic` |
| `.page--with-sidebar` | `--space-right` | padding-right | calc(var(--page-pad) + var(--sidebar-w)); 601–900 px: var(--page-pad) (die Seitenleiste hält keinen Platz frei, aufgeklappt liegt sie über dem Inhalt) | 0 (am Handy trägt nur `.container` den Rand) |
| `.page--topic` | `--page-border` | padding links (die Regel: `padding: var(--page-top) var(--space-right) var(--space-bottom) var(--page-border)`, ersetzt das `padding` von `.page`) | var(--page-pad) | 0 |
| `.page--topic` | `--page-top` | padding oben (den Rest trägt der Kopf als Rand oben, damit er beim Scrollen Abstand zum Fensterrand hat) | calc(var(--page-pad) - var(--sp-3)) | 0 |
| `.page--with-sidebar:has(.sidebar--collapsed)` | `--space-right` | | var(--page-pad) | 0 |
| `.topic-head` | `--topic-head-display` | display | grid | flex |
| `.topic-head` | `--topic-head-columns` | grid-template-columns (Schilder, Titel, leer; die äußeren gleich breit, so steht der Titel mittig und nie unter den Schildern) | 1fr auto 1fr | – |
| `.topic-head` | `--topic-head-position` | position | sticky | wie PC |
| `.topic-head` | `--topic-head-pad-vertical` | padding oben und unten | `--sp-3` | `--pad-handy-head-vertical` |
| `.topic-head` | `--topic-head-pad-side` | padding links und rechts | 0px | `--pad-handy-head-side` |
| `.topic-head` | `--head-fill` | background | color-mix(in srgb, var(--bg) 94%, transparent) | wie PC |
| `.topic-head` | `--head-blur` | backdrop-filter | blur(6px) | wie PC |
| `.topic-head` | `--head-line` | border-bottom | 1px solid var(--border) | wie PC |
| `.topic-head .nav-buttons` | `--nav-buttons-position` | position (auf der Fachseite fest oben links) | static | wie PC |

**Kopf am PC:** die ganze Zeile bleibt oben stehen; die Schilder stehen im Raster links, senkrecht mittig zum Titel. **Holzschilder** `a.back` (Pfeilform, „zurück“) und `a.home` (Haus): fertiger Baustein aus `js/parts/back-arrow.js`, je in einem Feld in `--control-height` (das `a` selbst ist das Feld: Zeile, `height: var(--control-height)`, das Bild senkrecht mittig). Breite des Felds = Breite des Bilds (SVG mit `width: auto`, Seitenverhältnis aus seiner `viewBox`; Haus 124 × 124, „zurück“ je nach Wortlänge; bei 36 px Höhe etwa: zurück 64 px, Haus 36 px). Die Fachseite hat nur das Schild, die Startseite keins.

## Themenseite: Kapitel und Lochkarten (`css/engine/rule-cards.css`)

**PC**
```
  ● Rechenregeln
  ┌─┬──────────────────┐◣ ┌─┬──────────────────┐◣ ┌─┬──────────────────┐◣
  │○│ PUNKT VOR STRICH │  │○│ KLAMMERN ZUERST  │  │○│ VORZEICHEN       │    ← Lochstreifen | Inhalt, eingerollte Ecke oben rechts
  │○│ a + b·c = …      │  │○│ (a+b)·c ≠ …      │  │○│ (−a)·(−b) = a·b  │
  │○│                  │  │○│                  │  │○│                  │
  └─┴──────────────────┘  └─┴──────────────────┘  └─┴──────────────────┘
       260 px fest              260 px fest            260 px fest
  ● Brüche
  ...
```
**Handy**
```
┌────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│  ← Klebestreifen
│ Rechenregeln      4 Karten  ⌄  │  ← Kapitel-Streifen, bleibt oben stehen
└────────────────────────────────┘
┌─┬──────────────────────────────┐◣
│○│ PUNKT VOR STRICH             │
│○│ a + b·c = a + (b·c)          │
│○│                              │
└─┴──────────────────────────────┘
┌────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│ Brüche            4 Karten  ›  │  ← zugeklappt
└────────────────────────────────┘
```
```
section.rule-section.accent-<x>  (je Kapitel)      Spalte
  header.rule-section__head                        Spalte · Handy: Knopf, bleibt oben stehen (role="button" und aria-expanded setzt `js/engine/rule-cards.js` nur am Handy)
    span.rule-section__strip                    nur Handy
    div.rule-section__row                        Zeile · Handy: trägt den Rand Karte
      span.rule-section__dot                     nur PC
      h2.rule-section__title                       füllt den Rest (Punkt → Titel und Titel → Anzahl: `gap-beside`, als `gap` der Zeile)
      span.rule-section__count                    nur Handy: „4 Karten“
      svg.rule-section__arrow                      nur Handy
  div.rule-grid                                    Raster (Spalten aus der Tabelle) · Handy: fällt weg, wenn zu (.is-closed)
    button.rule-card  (je Karte)                   Zeile; Höhe (Tabelle)
      span.rule-card__sheet                        Raster (Spalten 22px 1fr), füllt den Rest; Umriss und Schatten um das Papier
        svg.rule-card__paper                       liegt unter dem Inhalt, ganze Fläche: Papier, Lochstreifen und drei Löcher; oben rechts ausgeschnitten (Maske, „Lochkarte als SVG“)
          rect.rule-card__strip                    Streifen, 22 px breit, volle Höhe
          rect.rule-card__strip-shade              1 px dunkle Kante rechts am Streifen
          rect.rule-card__strip-light              1 px helle Kante daneben
          svg > use(#punch-hole)  (3×)             Mitte 11 px von links, bei 28 / 50 / 72 % der Höhe
        span.rule-card__content                    Spalte 2; trägt den Rand Karte
          span.eyebrow.rule-card__label
          span.rule-card__formula                  füllt den Rest (die Fläche unter der Eyebrow bis unten), Zeile: die Formel steht darin senkrecht mittig
      svg.rule-card__corner > use(#punch-corner)   liegt über (oben rechts): die eingerollte Ecke mit ihren Schatten
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-section__head` | `--chapter-fill` | background | transparent | Akzent 30 % auf `--paper` |
| `.rule-section__head` | `--chapter-radius` | border-radius | 0 | 2px |
| `.rule-section__head` | `--chapter-overhang` | overflow (Klebestreifen folgt der Rundung) | visible | hidden |
| `.rule-section__head` | `--chapter-shadow` | box-shadow | none | `--shadow-strip` |
| `.rule-section__head` | `--chapter-height` | min-height (Knopf am Handy; Fokusring wie überall) | auto | `--control-height` |
| `.rule-section__strip` | `--strip-height` | height | – | 10px |
| `.rule-section__strip` | `--strip-fill` | background | – | Akzent 42 % auf `--paper` |
| `.rule-section__dot` | `--dot-size` | width und height, Kreis | 10px | – |
| `.rule-section__dot` | `--dot-fill` | background | `--accent` | – |
| `.rule-section__title` | `--chapter-title` | font-size | `--fs-xl` | 1.45rem |
| `.rule-section__title` | `--chapter-font` | font-family | `--font` | `--font-hand` |
| `.rule-section__title` | `--chapter-weight` | font-weight | `--weight-heading` | `--weight-bold` |
| `.rule-section__title` | `--chapter-color` | color | `--text` | `--ink` |
| `.rule-section__title` | `--chapter-row` | line-height | `--lh-tight` | erbt (`--lh-normal`) |
| `.rule-section__count` | `--count-size` | font-size (Gewicht 700) | – | `--fs-sm` |
| `.rule-section__count, .rule-section__arrow` | `--count-color` | color | – | `--ink` 55 % |
| `.rule-section__arrow` | `--arrow-size` | width und height | – | 20px |
| `.rule-section.is-closed .rule-section__arrow` | `--arrow-tilt` | transform | – | rotate(-90deg) |
| `.rule-grid` | `--grid-columns` | grid-template-columns | repeat(auto-fill, 260px) | 1fr |
| `.rule-card` | `--punch-card-height` | min-height | 108px | `--control-height` |
| `.rule-card` | `--punch-card-button` | background und border des Knopfs (Fläche und Rand trägt `.rule-card__sheet`; `text-align: left` steht fest in der Regel) | none | wie PC |
| `.rule-card` | `--punch-card-border` | Farbe des Umrisses von `.rule-card__sheet` (`filter: drop-shadow` 1px in vier Richtungen, folgt dem Ausschnitt) der Kante der Rolle und des Rings in jedem Loch (je 1 px) | `--rule-card-edge` | wie PC |
| `.rule-card:hover` | `--punch-card-border` | (am Handy zurückgestellt; Hover gibt es dort nicht) | color-mix(in srgb, var(--accent) 50%, var(--accent-text)) | `--rule-card-edge` |
| `.rule-card:focus-visible` | `--punch-card-border` | | color-mix(in srgb, var(--accent) 50%, var(--accent-text)) | wie PC |

Der Fokus der Lochkarte ist dieser farbige Rand: `.rule-card:focus-visible` hat keinen Fokusring (`outline: none`). Der Rand-Wert muss wie der Ruhewert `--rule-card-edge` ein `color-mix` sein: Chrome blendet beim Übergang zwischen einem `color-mix` und einer festen Farbe sonst über falsche Farben (kurz rot oder grün).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-card` | `--punch-card-lift` | transform bei :hover | translateY(-3px) | – |
| `.rule-card` | `--punch-card-shadow` | letzter Eintrag der `filter`-Liste von `.rule-card__sheet` nach den vier Umriss-Schatten | drop-shadow(0 2px 2px rgba(90, 70, 40, 0.14)) drop-shadow(0 8px 12px rgba(90, 70, 40, 0.13)) | wie PC |
| `.rule-card:hover` | `--punch-card-shadow` | (am Handy wie in Ruhe) | drop-shadow(0 4px 4px rgba(90, 70, 40, 0.16)) drop-shadow(0 14px 18px rgba(90, 70, 40, 0.16)) | wie in Ruhe |
| `.rule-card` | `--punch-strip-fill` | fill von Streifen und Rolle (die Rückseite der Karte hat die Farbe des Streifens) | Akzent 18 % auf `--surface` | wie PC |
| `.rule-card` | `--corner-size` | Seite des Eck-Quadrats (Maske des Papiers) | 70px | wie PC |
| `.rule-card` | `--corner-overhang` | top und right von `svg.rule-card__corner` (ragt ein Viertel hinaus: Platz für den Schatten) | calc(var(--corner-size) / -4) | wie PC |
| `.rule-card` | `--corner-box` | width und height von `svg.rule-card__corner` | calc(var(--corner-size) * 1.5) | wie PC |
| `.rule-card__sheet` | `--punch-card-fill` | background von `.rule-card__paper` (Papier, von oben nach unten dunkler; Verlauf als Fläche) | linear-gradient(180deg, var(--surface), color-mix(in srgb, var(--surface) 45%, var(--bg))) | wie PC |
| `.rule-card__sheet` | `--punch-card-radius` | border-radius von `.rule-card__paper` | 10px | wie PC |
| `.rule-card__sheet` | `--punch-card-columns` | grid-template-columns | 22px 1fr | wie PC |
| `.rule-card__sheet` | `--punch-card-content-column` | grid-column von `.rule-card__content` (das SVG liegt absolut und belegt keine Spalte) | 2 | wie PC |
| `.rule-card__sheet` | `--punch-card-mask-lower` | mask von `.rule-card__paper`, erster Teil: unterer Teil (die Datei für das Eck-Quadrat steht als dritter Teil fest in der Regel, „Lochkarte als SVG“) | linear-gradient(#000 0 0) left bottom / 100% calc(100% - var(--corner-size) + 1px) no-repeat | wie PC |
| `.rule-card__sheet` | `--punch-card-mask-upper` | mask, zweiter Teil: oberer linker Teil | linear-gradient(#000 0 0) left top / calc(100% - var(--corner-size) + 1px) var(--corner-size) no-repeat | wie PC |
| `.rule-card__paper` | `--strip-shade` | fill der dunklen Kante am Streifen | `--black` 9 % | wie PC |
| `.rule-card__paper` | `--strip-light` | fill der hellen Kante | `--shine` 80 % | wie PC |
| `.rule-card, .rule-card-sprite` | `--hole-deep` | Loch: Verlauf innen (oben, wo das Licht nicht hinkommt) | color-mix(in srgb, var(--bg) 87%, var(--black)) | wie PC |
| `.rule-card, .rule-card-sprite` | `--hole-mid` | Loch: Verlauf Mitte | color-mix(in srgb, var(--bg) 96%, var(--black)) | wie PC |
| `.rule-card, .rule-card-sprite` | `--hole-rim` | Loch: Verlauf außen | `--bg` | wie PC |
| `.rule-card, .rule-card-sprite` | `--hole-shade` | Loch: Bogen oben (Schatten der Lochkante) | `--black` 25 % | wie PC |
| `.rule-card, .rule-card-sprite` | `--hole-light` | Loch: Bogen unten (Licht auf der Lochkante) | `--shine` 90 % | wie PC |
| `.rule-card, .rule-card-sprite` | `--corner-shadow` | Farbe aller Schatten der Ecke (warm wie der Kartenschatten) | rgb(90, 70, 40) | wie PC |
| `.rule-card, .rule-card-sprite` | `--corner-fold` | helle Linie am Knick | `--shine` 60 % | wie PC |
| `.rule-card__label` | `--eyebrow-font` | | `--accent-text` | wie PC |
| `.rule-card__formula` | `--formula-size` | font-size | `--fs-lg` | wie PC |
| `.rule-card__formula` | `--formula-color` | color | `--text-strong` | wie PC |
| `.rule-card__formula` | `--formula-inner` | padding oben und unten (seitlich 0) (keine Beziehung passt) | 4px | wie PC |
| `.rule-card__formula` | `--formula-row` | line-height | erbt | wie PC |
| `.rule-card__formula` | `--rule-card-formula-direction` | flex-direction | row | wie PC |
| `.rule-card__formula` | `--rule-card-formula-overflow` | overflow | visible | wie PC |

### Lochkarte als SVG

Die Karte besteht aus drei Bereichen in einem Stück, ohne Nähte: **links** der Streifen mit fester Breite und runden Löchern (Lage in Prozent der Höhe), **Mitte** das Papier, das in Breite und Höhe mitwächst, **rechts oben** die eingerollte Ecke in fester Größe. Der Text bleibt HTML über dem SVG.

```
  ┌─┬───────────────────────────╮ ⟋◣   ← Ecke: --corner-size im Quadrat, Rolle in Streifenfarbe, Schatten weich und warm
  │◦│ EYEBROW                    ╲│
  │◦│ Formel                      │    ← Papier: Verlauf von --surface nach unten etwas dunkler
  │◦│                             │
  └─┴─────────────────────────────┘
   ↑ Streifen 22 px, Löcher bei 28 / 50 / 72 %
```

- **Gezeichnete Teile einmal je Seite:** `template#rule-card-sprite` (in `html/templates/rule-cards.html`) enthält `symbol#punch-hole` und `symbol#punch-corner`. `js/engine/rule-cards.js` hängt es beim ersten Einhängen einmal an `body`; jede Karte bindet die Teile mit `<use>` ein.
- **Farbe der Rolle:** Die Rolle ist zweischichtig: unten die Fläche in `--punch-strip-fill` (kommt über `<use>` von der Karte, also je Fach), darüber Licht und Schatten nur als Schwarz mit Transparenz (`#punch-curl-shade`). So hat jedes Fach seine Farbe bei gleicher Rundung.
- **Form der Ecke:** im Quadrat 1600 × 1600 gezeichnet (nachgemessen an einer Vorlage mit Karo-Hintergrund): Die Kante biegt sich von oben links ein, der Knick läuft gerade von (402, 98) nach (1420, 668), die Spitze ist abgerundet, rechts endet der Ausschnitt bei y = 1110. Dieselbe Kante bilden die Maske des Papiers (`assets/images/ui/punch-card-corner-mask.svg`, behält den Teil unter der Kante) und die Ausschnitte für die Schatten.
- **Maske des Papiers:** drei Teile, die sich zu genau einer Fläche ergänzen (unterer Teil, oberer linker Teil, Eck-Quadrat ohne die Rolle), je 1 px überlappend. Die Adresse der Datei steht in der Regel selbst, nicht in einer Variablen: Ein `url()` in einer Variablen löst der Browser gegen die Seite auf statt gegen die CSS-Datei. Nicht `mask-composite: exclude` mit einer ganzen Fläche: das lässt im Ausschnitt einen Hauch Papier stehen, man sieht dann den Umriss der alten Ecke.
- **Schatten der Ecke:** neben der Karte ein breiter, stark verwischter Schatten entlang der Kante, der zu beiden Enden ausläuft (dort liegt das Papier noch auf), dazu der Schatten der Rolle leicht nach rechts unten; auf dem Papier der Schatten unter der Rolle. Keine harte Schicht an der Kante. Die Zeichenfläche ragt über das Quadrat hinaus, damit kein Schatten am Rand abgeschnitten wird.
- **Umriss:** nur um das Papier: Fläche und Maske trägt `.rule-card__paper`, den Filter (Umriss und Schatten) sein Elternteil `.rule-card__sheet`. Nie beides auf einem Element: Der Browser filtert zuerst und maskiert danach, die Maske schnitte Umriss und Schatten außerhalb der Karte ab. Nicht auf der ganzen Karte, sonst würde der Umriss um die weichen Schatten der Ecke gezogen. Die Rolle und jedes Loch haben eine eigene 1-px-Kante in derselben Farbe (Loch: Ring innen am Rand), beide färben sich beim Darüberfahren mit.

**Verhalten**
- Karten einer Reihe sind gleich hoch. Zu lange Formeln verkleinert der Inhalt selbst (in den Daten ohne `\displaystyle` geschrieben), das CSS tut nichts; im Text-Modus brechen sie um; nie abgeschnitten, nie Scrollbalken.
- Fokus: derselbe Umriss wie Hover statt Fokusring. Klick öffnet die Rückseite ([Karten](cards.md)).
- Handy: alle Kapitel starten zu (`.is-closed`); jedes klappt für sich auf. Der Streifen bleibt unter dem Handy-Kopf stehen (`top: var(--topic-head-h)`).

## Seitenleiste (PC)

Die Seitenleiste zeigt die Panels und, wenn der Hauptteil eins mitbringt, dessen Felder zuerst (Probetest: „Einzelthemen“ und „Gemischte Tests“, [Liste der Tests](mock-test.md#liste-der-tests)). Bleibt sie leer, fallen Seitenleiste und untere Leiste ganz weg, `body` ohne `page--with-sidebar`; ebenso fällt die untere Leiste weg, wenn sie nur den ersten Reiter hätte.

```
          ┌───────────────────────┐
          │ ▭ Lernkarten          │
          │ ───────────────────── │
       ┌──┤  [Lernkarten-Kasten]  │
       │→|│                       │
       └──┤ ✎ Übungen             │
          │ ───────────────────── │
          │ [   Übung starten   ] │
          │                       │
          │ ? Quiz                │
          │ ───────────────────── │
          │ [   Quiz starten    ] │
          └───────────────────────┘
```
```
aside.sidebar#sidebar                    liegt über (fest rechts, top 0, bottom 0), Spalte
  button.sidebar__toggle                 liegt über (links außen an der Leiste, senkrecht mittig), Zeile, mittig
    span.sidebar__grip-ico              Symbol (Maske, Fläche `background: currentColor`)
  div.sidebar__content                   Spalte, füllt den Rest, scrollt
    section.panel.accent-<x>  (je Panel; Lernkarten ohne `.accent-<x>`; `data-block` = flashcards | exercises | quiz | draw-function | bond | games) Spalte; Reihenfolge wie die Leiste: Lernkarten, Übungen, Quiz, Funktion zeichnen, Bindung, Spiele
      h2.panel__title                    Zeile
        svg (Icon)
        (Name)
      (Inhalt des Panels)
```
**Inhalt der Panels**
- Lernkarten: der Lernkarten-Kasten ([Karten](cards.md)).
- Übungen, Quiz, Funktion zeichnen: ein `button.btn.btn--primary.btn--block` („Übung starten“, „Quiz starten“, „Funktion zeichnen“) in der festen Farbe; „Funktion zeichnen“ öffnet sein Fenster ([Funktion zeichnen](draw-function.md)).
- Spiele: ein `button.btn.btn--primary.btn--block` „Spiele öffnen“; er öffnet die Spiele-Auswahl (eigener Dialog `.game-choose`, `js/engine/games.js`; Spiele-Auswahl und Spielrahmen: [Spiele](games.md)).
- Ein Panel gibt es nur, wenn das Modul den Inhalt hat. Nur Titel und Inhalt, kein Beschreibungssatz.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `:root` | `--sidebar-w` | width von `.sidebar` (an `:root`, weil auch `--space-right` am `body` sie liest) | 260px | – |
| `.sidebar` | `--sidebar-display` | display | flex | none |
| `.sidebar` | `--sidebar-top` | top | 0 | – |
| `.sidebar` | `--sidebar-bottom` | bottom | 0 | – |
| `.sidebar` | `--sidebar-position` | transform | none | – |
| `.sidebar` | `--sidebar-fill` | background | `--surface` | – |
| `.sidebar` | `--sidebar-border` | border-left | 1px solid `--sidebar-edge` | – |
| `.sidebar` | `--sidebar-shadow` | box-shadow | `--shadow-sidebar` | – |
| `.sidebar__toggle` | `--grip-width` | width | 35px | – |
| `.sidebar__toggle` | `--grip-height` | height | 64px | – |
| `.sidebar__toggle` | `--grip-fill` | background | `--surface` | – |
| `.sidebar__toggle` | `--grip-border` | border (rechts keiner) | 1px solid `--sidebar-edge` | – |
| `.sidebar__toggle` | `--grip-radius` | border-radius | `--r-md` 0 0 `--r-md` | – |
| `:root` | `--grip-symbol` | mask-image von `.sidebar__grip-ico` (Pfad unter „Icons“) | url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 12h10M10 7l5 5-5 5M19 5v14'/%3E%3C/svg%3E") | – |
| `.sidebar__toggle` | `--grip-icon` | width und height von `.sidebar__grip-ico` | 18px | – |
| `.sidebar__toggle` | `--grip-color` | color | `--text` | – |
| `.sidebar__toggle` (PC) | `--grip-color-hover` | color bei :hover | `--text-strong` | – |
| `.sidebar--collapsed .sidebar__grip-ico` | `--grip-tilt` | transform | rotate(180deg) | – |
| `.sidebar--collapsed` | `--sidebar-position` | transform (fährt nach rechts hinaus) | translateX(100%) | – |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-w` | | – | 100% |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-position` | | – | none |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-fill` | background | – | `--bg` |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-top` | top (unter dem Handy-Kopf; unten `--bottombar-h`) | – | `--topic-head-h` |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-bottom` | bottom | – | `--bottombar-h` |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-display` | display | – | flex |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-border` | | – | none |
| `:root[data-view="flashcards"] .sidebar` | `--sidebar-shadow` | | – | none |
| `.sidebar__toggle` | `--grip-shadow` | box-shadow | `--shadow-handle` | – |
| `.panel__title` | `--panel-title` | font-size | `--fs-lg` | wie PC |
| `.panel__title` | `--panel-icon` | width und height des SVG | 20px | wie PC |
| `.panel__title` | `--panel-weight` | font-weight | `--weight-heading` | wie PC |
| `.panel__title` | `--panel-color` | color | `--text` | wie PC |
| `.panel__title svg` | `--panel-icon-color` | color | `--text-muted` | wie PC |
| `.panel__title` | `--panel-line` | border-bottom | 1px solid `--border` | wie PC |

**Verhalten**
- Auf- und Zuklappen über den Griff (`js/core/sidebar.js`). Zugeklappt fährt sie nach rechts aus dem Bild, nur der Griff bleibt sichtbar.
- Unter 900 px startet sie zugeklappt und liegt aufgeklappt über dem Inhalt (ohne Schleier).

## Untere Leiste (Handy)

```
┌────────────────────────────────────────┐
│  ☰        ▭           ✎         ?      │
│ Wissen  Lernkarten  Übungen    Quiz    │
└────────────────────────────────────────┘
```
```
nav.bottombar                               fest unten (position; `left: 0; right: 0`, volle Breite), Raster (gleich breite Spalten: `repeat(var(--columns), 1fr)`, JS setzt `--columns` = Zahl der Tabs)
  button.bottombar__tab.accent-<x>  (je Tab) Spalte, mittig
    svg (Icon)
    span (Name)
```
**Einträge:** zuerst die Seite selbst („Wissen“, im Periodensystem „PSE“) in Fachfarbe, dann je vorhandenem Panel einer mit vollem Namen („Lernkarten“, „Übungen“, „Quiz“, „Spiele“) in seiner festen Farbe. Gebaut von `buildBottombar` (`js/parts/bottombar.js`).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.bottombar` | `--bottombar-fill` | background | – | `--surface` |
| `.bottombar` | `--bottombar-line` | border-top | – | 1px solid `--sidebar-edge` |
| `.bottombar` | `--bottombar-shadow` | box-shadow | – | `--shadow-bottombar` |
| `.bottombar__tab` | `--tab-height` | min-height | – | `--control-height` |
| `.bottombar__tab` | `--tab-icon` | width und height des SVG | – | 24px |
| `.bottombar__tab` | `--tab-size` | font-size (Gewicht 700) | – | `--fs-xs` |
| `.bottombar__tab` | `--tab-radius` | border-radius | – | `--r-md` |
| `.bottombar__tab` | `--tab-font` | color | – | `--text-muted` |
| `.bottombar__tab` | `--tab-fill` | background | – | transparent |
| `.bottombar__tab[aria-current]` | `--tab-font` | | – | `--accent-text` |
| `.bottombar__tab[aria-current]` | `--tab-fill` | | – | Akzent 18 % |

**Ansicht** (Handy): Die Leiste setzt `.overlay--view` auf das Overlay eines Panels und nimmt es wieder weg. Fenster, die auf dem Handy immer Ansicht sind, haben `.overlay--view-fixed` im HTML (heute nur `#bondOverlay` im Periodensystem); für sie gilt dieselbe Tabelle. Das Overlay ist das eigene Overlay des Fensters (Lern-Fenster, Spielauswahl); es bekommt nur die Klasse dazu, der Aufbau darin bleibt wie am PC.
```
div.overlay.overlay--view             liegt über (zwischen Handy-Kopf und Leiste: top --topic-head-h, bottom --bottombar-h), Spalte
  div.dialog                             füllt den Rest; Aufbau wie das Fenster am PC, × nur PC
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.overlay--view, .overlay--view-fixed` | `--overlay-veil` | | – | `--bg` |
| `.overlay--view, .overlay--view-fixed` | `--overlay-blur` | | – | none |
| `.overlay--view, .overlay--view-fixed` | `--overlay-position` | align-items (das Fenster füllt die Ansicht; `.overlay:has(> .learn-window)` bleibt oben verankert) | – | stretch |
| `.overlay--view, .overlay--view-fixed` | `--overlay-layer` | z-index | – | `--z-sidebar` |
| `.overlay--view, .overlay--view-fixed` | `--overlay-top` | top (unter dem Handy-Kopf; Ruhewert am `.overlay`: 0) | – | `--topic-head-h` |
| `.overlay--view, .overlay--view-fixed` | `--overlay-bottom` | bottom (über der Leiste; Ruhewert am `.overlay`: 0) | – | `--bottombar-h` |
| `:is(.overlay--view, .overlay--view-fixed) > .dialog` | `--window-width` | | – | 100% |
| `:is(.overlay--view, .overlay--view-fixed) > .dialog` | `--window-height` | | – | 100% |
| `:is(.overlay--view, .overlay--view-fixed) > .dialog` | `--dialog-fill` | | – | transparent |
| `:is(.overlay--view, .overlay--view-fixed) > .dialog` | `--dialog-radius` | | – | 0 |
| `:is(.overlay--view, .overlay--view-fixed) > .dialog` | `--dialog-shadow` | | – | none |
| `:is(.overlay--view, .overlay--view-fixed) > .dialog` | `--dialog-entrance` | | – | none |

**Verhalten**
- Ein Tab öffnet das Panel als Ansicht.
- Lernkarten: kein Overlay; zu sehen sind nur der Panel-Titel mit seiner Linie und darunter der Kasten, der Tab „Lernkarten“ ist `aria-current`. Ohne offene Ansicht trägt „Wissen“ `aria-current`; ist Übungen, Quiz oder Spiele offen, trägt es der Tab dieser Ansicht (`data-view` des Tabs = `data-block` des Panels), immer genau einer. Die Seitenleiste selbst wird zur Ansicht (`data-view="flashcards"` an `<html>`, setzt `js/parts/bottombar.js`; die Panels tragen `data-block`, sichtbar bleibt nur `.panel[data-block="flashcards"]` mit Titel (die anderen: `display: none`); der Griff liegt außerhalb des Bilds): `.sidebar` zwischen Handy-Kopf und Leiste über die volle Breite, Fläche `--bg`, ohne Rand und Schatten, nur das Panel „Lernkarten“ mit dem Kasten; `main.container` fällt weg (samt `p.pages-notice`; `:root[data-view="flashcards"]` stellt `container-display: none`); `.sidebar__content` trägt den Rand Seitenleiste am Handy. Spiele zeigen ihre Liste, Übungen und Quiz das Lern-Fenster ([Lern-Fenster](learning-window.md)).
- „Wissen“ schließt die Ansicht, nochmal „Wissen“ scrollt nach oben.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.sidebar`, `.sidebar__toggle` | fest rechts; Griff `position: absolute; right: 100%; top: 0; bottom: 0; margin-block: auto` (feste Höhe, dadurch senkrecht mittig, ohne `transform`) |
| `.bottombar` | fest unten |
| `.topic-head` (Handy) | `sticky` oben, `--z-back` |
| `.rule-section__head` (Handy) | `sticky` unter dem Handy-Kopf (`top: var(--topic-head-h)`), `--z-raised` |
| `.rule-card__corner` | oben rechts auf der Lochkarte, ragt je ein Viertel von `--corner-size` oben und rechts hinaus (`top` und `right`: `calc(var(--corner-size) / -4)`), Größe 1,5 × `--corner-size`; `pointer-events: none` |
| `.rule-card__paper` | `position: absolute; inset: 0` in `.rule-card__sheet`, unter dem Inhalt |
| `.rule-card-sprite` | `position: absolute`, Größe 0 (nur Vorrat für `<use>`) |

## Weitere Werte (Kopf, Holzschilder, Kapitel)

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.nav-buttons` | `--nav-buttons-top` | top | `--sp-4` | – (im Fluss) |
| `.nav-buttons` | `--nav-buttons-left` | left | `--sp-4` | – |
| `.page--hub[data-state="unavailable"] .nav-buttons` | `--nav-buttons-self-vertical` | align-self (Meldung „nicht freigeschaltet“: Schild links oben, nicht mittig) | – | flex-start |
| `.page--hub[data-state="unavailable"] .nav-buttons` | `--nav-buttons-gap-bottom` | margin-bottom (keine Beziehung passt) | – | `--sp-4` |
| `.nav-buttons` | `--sign-face` | fill `.sign-face` | `--wood-face` | wie PC |
| `.nav-buttons` | `--sign-edge` | fill `.sign-edge` | `--wood-edge` | wie PC |
| `.nav-buttons` | `--sign-door` | fill `.sign-door` | `--wood-edge` | wie PC |
| `.nav-buttons` | `--sign-grain` | stroke `.sign-grain` | `--wood-line` | wie PC |
| `.nav-buttons` | `--sign-grain-width` | stroke-width `.sign-grain` | 3.5 | wie PC |
| `.nav-buttons` | `--sign-outline` | stroke von `.sign-face`, `.sign-edge`, `.sign-door`, `.sign-nail`; fill `.sign-text` | `--ink` | wie PC |
| `.nav-buttons` | `--sign-outline-width` | stroke-width `.sign-face`, `.sign-edge` | 5 | wie PC |
| `.nav-buttons` | `--sign-door-outline-width` | stroke-width `.sign-door` | 4.5 | wie PC |
| `.nav-buttons` | `--sign-nail` | fill `.sign-nail` | `--wood-grain` | wie PC |
| `.nav-buttons` | `--sign-nail-outline-width` | stroke-width `.sign-nail` | 3 | wie PC |
| `.nav-buttons` | `--sign-text-size` | font-size `.sign-text` (`--font-hand`, 700, im viewBox) | 46px | wie PC |
| `.topbar` | `--topbar-text` | text-align | center | left |
| `.rule-section__row` | `--chapter-row-inner` | padding | 0 | `pad-card` |
| `.rule-section__arrow` | `--arrow-stroke` | stroke-width (viewBox 0 0 24 24, runde Enden) | – | 2.2 |

## Ergänzungen: Text auf der Vorderseite, Entwurf, fehlende Inhalte

**Text statt Formel (`cardText`).** Hat eine Lochkarte `cardText` statt `card` (Chemie, Physik), steht der Text im selben `span.rule-card__formula`, mit der Zusatzklasse `rule-card__formula--text`. Jede Zeile der Daten (`\n`) beginnt eine neue Zeile. Der Text ist reiner Text ohne HTML (als Text setzen, Zeilen mit `<br>` oder je Zeile ein Element). Nur Formeln in `$…$` setzt KaTeX (Chemie-Formeln nach [Chemie-Notation](chemistry.md#schreibweise)); eine solche Zeile steht in einem eigenen `span`. Gibt es beide Felder, gilt `cardText`.

```
span.rule-card__formula.rule-card__formula--text   füllt den Rest; Spalte, links, senkrecht mittig; bricht um, scrollt nie
  (Zeile 1) <br> (Zeile 2) …
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-card__formula--text` | `--formula-size` | font-size (Gewicht 400) | `--fs-lg` | wie PC |
| `.rule-card__formula--text` | `--formula-row` | line-height | 1.35 | wie PC |
| `.rule-card__formula--text` | `--rule-card-formula-direction` | flex-direction (Zeilen untereinander, links, senkrecht mittig) | column | wie PC |
| `.rule-card__formula--text` | `--rule-card-formula-overflow` | overflow (bricht um statt zu scrollen) | visible | wie PC |


**Entwurf (`draft: true`).** Ein Entwurf ist nur für Profile mit `"*"` (Lehrer) sichtbar, auch wenn er in der Liste eines Schülers steht. Startseite: Das Fach erscheint, sobald eines seiner Module sichtbar ist, ohne Badge. Fachseite: Die Karteikarte des Entwurfs trägt das Badge „Entwurf“ (`card.draft`); die Fachseite lädt keine Inhalte und sieht deshalb gleich aus, ob die Inhaltsdateien da sind oder nicht. Sieht ein Profil auf der Fachseite kein Modul, oder öffnet es ein Thema, das es nicht sehen darf: Meldung „nicht freigeschaltet“. Sie gilt auch für ein unbekanntes Fach, ein unbekanntes Modul und einen unbekannten `view`. Aufbau: `body.page.page--hub`, oben links `div.nav-buttons > a.back` (Holzschild zur Startseite, ohne Haus), dann `header.hero` mit `h1.hero__title` (`start.title`) und `p.hero__subtitle` (`unavailable.text`), Template `unavailable`, `body[data-state="unavailable"]`; Titel und Satz senkrecht und waagerecht mittig wie die [Fehleranzeige](start-and-subject-pages.md#fehleranzeige-ladefehler-csspagescss) (dieselbe Regel, beide Zustände), das Holzschild steht oben links wie auf der Fachseite. Die Fehleranzeige bleibt für echte Ladefehler, z. B. fehlende Inhaltsdateien.

**Fehlen Inhaltsdateien** eines Themas (z. B. ein Entwurf, der erst im Katalog steht), kann die Themenseite nicht gebaut werden: Sie zeigt die Fehleranzeige ([Fehleranzeige](start-and-subject-pages.md#fehleranzeige-ladefehler-csspagescss)), wie bei jedem Ladefehler. Eine eigene Ansicht „noch leer“ gibt es nicht.
