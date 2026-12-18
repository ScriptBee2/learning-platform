# Themenseite

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [grundbausteine.md](grundbausteine.md), [karten.md](karten.md).
Beschreibt: `css/base.css` (Kopf, Seitenleiste, Leiste), `css/engine/regelkarten.css`.
**Inhalte:** Lochkarten aus `data/content/<fach>/<stufe>/<thema>/regelkarten.json`, Texte unter `<fach>.<thema>.lochkarte.…`; Bilder in `assets/bilder/<fach>/`. Leiste und Seitenleiste: `leiste.…`, `sidebar.…`. Aufbau der Datei: `docs/architektur.md`, „Inhalte“.

Abstände nach [Abstände](../DESIGN.md#abstände) (Beziehung in Klammern, wo sie nicht offensichtlich ist).

## Themenseite: Kopf

**PC**
```
┌───────────────────────────────────────────────────────┬──────────┐
│ [zurück][⌂]  Mathematik Grundlagen 👉 Karte antippen    │ Seiten-  │   ← Schilder liegen fest oben links; Titel und Hinweis stehen als Gruppe mittig über der Fläche links der Seitenleiste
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
body.page.page--scroll.page--thema.page--with-sidebar   Spalte
  div.thema-kopf                         PC: keine eigene Box (display: contents)
                                         Handy: Zeile, bleibt oben stehen (sticky)
    div.nav-buttons                      Zeile · PC: fest oben links (position)
      a.back
      a.home
    header.topbar                        PC: Text mittig (über die ganze Fläche links der Seitenleiste) · Handy: füllt den Rest, Text links
      div.topbar__row                    Zeile mit Umbruch, Grundlinie (PC mittig)
        h1.topbar__title
        span.topbar__hint                nur PC
  main.container                         Spalte, steht mittig (max-width `--content-max`)
    p.seiten-hinweis                     nur Handy, Text mittig
    section.rule-section (je Kapitel)    → „Kapitel und Lochkarten“
  aside.sidebar                          → „Seitenleiste“ (nur PC; Handy: nur als Lernkarten-Ansicht)
  nav.leiste                             → „Untere Leiste“ (nur Handy)
  div.hamster-tip                        Tipp-Maskottchen (fertiger Baustein, [Maskottchen](maskottchen.md)), letztes Kind des `body`
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.nav-buttons` | `--schild-hoehe` | Höhe des Holz-Bilds im Feld | 40px | 36px |
| `.page--thema .topbar` | `--topbar-seite` | padding links und rechts (hält am schmalen PC die festen Schilder frei; beidseitig, damit der Titel mittig bleibt; `--schilder-breite` 128px an `:root` = Zurück- und Haus-Schild, längste Sprache) | 0; 601–900 px: calc(var(--schilder-breite) + var(--sp-3)) | 0 |
| `.topbar__title` | `--topbar-titel` | font-size | `--fs-3xl` | `--fs-xl` |
| `.topbar__title` | `--topbar-zeilen` | -webkit-line-clamp (`-webkit-box-orient: vertical` und `.topbar` `min-width: 0` stehen immer; das Handy stellt nach dem Schema `topbar-title-anzeige: -webkit-box` und `topbar-title-ueberlauf: hidden` um) | none | 2 |
| `.topbar__title` | `--topbar-gewicht` | font-weight | 800 | wie PC |
| `.topbar__title` | `--topbar-farbe` | color | `--text` | wie PC |
| `.topbar__hint, .seiten-hinweis` | `--hinweis-groesse` | font-size | `--fs-sm` | wie PC |
| `.topbar__hint, .seiten-hinweis` | `--hinweis-farbe` | color | `--text-muted` | wie PC |
| `.container` | `--inhalt-breite` | max-width | `--content-max` | none |
| `.container` | `--container-innen` | padding oben und seitlich (unten trägt `body` den Platz unten) | 0 | `var(--rand-seite-thema)` |
| `.page--with-sidebar` | `--platz-rechts` | padding-right | calc(var(--page-pad) + var(--sidebar-w)); 601–900 px: var(--page-pad) (die Seitenleiste hält keinen Platz frei, aufgeklappt liegt sie über dem Inhalt) | 0 (am Handy trägt nur `.container` den Rand) |
| `.page--thema` | `--seite-rand` | padding oben, links (die Regel: `padding: var(--seite-rand) var(--platz-rechts) var(--platz-unten) var(--seite-rand)`, ersetzt das `padding` von `.page`) | var(--page-pad) | 0 |
| `.page--with-sidebar:has(.sidebar--collapsed)` | `--platz-rechts` | | var(--page-pad) | 0 |
| `.thema-kopf` | `--kopf-flaeche` | background | – | `--bg` 94 % |
| `.thema-kopf` | `--kopf-unschaerfe` | backdrop-filter | – | blur(6px) |
| `.thema-kopf` | `--kopf-linie` | border-bottom | – | 1px solid `--border` |

**Kopf am PC:** `.nav-buttons` liegt über (fest, oben `--sp-4`, links `--sp-4`) und hält keinen Platz frei; der Titel steht über den Rand Seite oben mittig, unabhängig davon. **Holzschilder** `a.back` (Pfeilform, „zurück“) und `a.home` (Haus): fertiger Baustein aus `js/page/back-arrow.js`, je in einem Feld in `--bedienhoehe` (das `a` selbst ist das Feld: Zeile, `height: var(--bedienhoehe)`, das Bild senkrecht mittig). Breite des Felds = Breite des Bilds (SVG mit `width: auto`, Seitenverhältnis aus seiner `viewBox`; Haus 124 × 124, „zurück“ je nach Wortlänge; bei 36 px Höhe etwa: zurück 64 px, Haus 36 px). Die Fachseite hat nur das Schild, die Startseite keins.

## Themenseite: Kapitel und Lochkarten (`css/engine/regelkarten.css`)

**PC**
```
  ● Rechenregeln
  ┌─┬──────────────────┐◣ ┌─┬──────────────────┐◣ ┌─┬──────────────────┐◣
  │○│ PUNKT VOR STRICH │  │○│ KLAMMERN ZUERST  │  │○│ VORZEICHEN       │    ← Lochstreifen | Inhalt, Eselsohr oben rechts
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
  header.rule-section__head                        Spalte · Handy: Knopf, bleibt oben stehen (role="button" und aria-expanded setzt `js/engine/regelkarten.js` nur am Handy)
    span.rule-section__streifen                    nur Handy
    div.rule-section__zeile                        Zeile · Handy: trägt den Rand Karte
      span.rule-section__punkt                     nur PC
      h2.rule-section__title                       füllt den Rest (Punkt → Titel und Titel → Anzahl: `abstand-daneben`, als `gap` der Zeile)
      span.rule-section__anzahl                    nur Handy: „4 Karten“
      svg.rule-section__pfeil                      nur Handy
  div.rule-grid                                    Raster (Spalten aus der Tabelle) · Handy: fällt weg, wenn zu (.is-zu)
    button.rule-card  (je Karte)                   Spalte; Umriss und Höhe (Tabelle)
      span.rule-card__blatt                        Raster (Spalten 22px 1fr), füllt den Rest; Ecke abgeschnitten (Tabelle)
        span.rule-card__streifen                   Spalte, gleich verteilt (`space-evenly`; die Mitten liegen dadurch etwa bei 25 / 50 / 75 % der Höhe), mittig
          span.rule-card__loch  (3×)
        span.rule-card__inhalt                     Spalte; trägt den Rand Karte
          span.eyebrow.rule-card__label
          span.rule-card__formula                  füllt den Rest (die Fläche unter der Eyebrow bis unten), Zeile: die Formel steht darin senkrecht mittig
      span.rule-card__ecke                         liegt über (oben rechts): die umgeknickte Hälfte, ein Dreieck
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.rule-section__head` | `--kapitel-flaeche` | background | transparent | Akzent 30 % auf `--paper` |
| `.rule-section__head` | `--kapitel-radius` | border-radius | 0 | 2px |
| `.rule-section__head` | `--kapitel-ueberstand` | overflow (Klebestreifen folgt der Rundung) | visible | hidden |
| `.rule-section__head` | `--kapitel-schatten` | box-shadow | none | `--shadow-strip` |
| `.rule-section__head` | `--kapitel-hoehe` | min-height (Knopf am Handy; Fokusring wie überall) | auto | `--bedienhoehe` |
| `.rule-section__streifen` | `--streifen-hoehe` | height | – | 10px |
| `.rule-section__streifen` | `--streifen-flaeche` | background | – | Akzent 42 % auf `--paper` |
| `.rule-section__punkt` | `--punkt-groesse` | width und height, Kreis | 10px | – |
| `.rule-section__punkt` | `--punkt-flaeche` | background | `--accent` | – |
| `.rule-section__title` | `--kapitel-titel` | font-size | `--fs-xl` | 1.45rem |
| `.rule-section__title` | `--kapitel-schrift` | font-family | `--font` | 'Kalam', cursive |
| `.rule-section__title` | `--kapitel-gewicht` | font-weight | 800 | 700 |
| `.rule-section__title` | `--kapitel-farbe` | color | `--text` | `--ink` |
| `.rule-section__title` | `--kapitel-zeile` | line-height | `--lh-tight` | erbt (`--lh-normal`) |
| `.rule-section__anzahl` | `--anzahl-groesse` | font-size (Gewicht 700) | – | `--fs-sm` |
| `.rule-section__anzahl, .rule-section__pfeil` | `--anzahl-farbe` | color | – | `--ink` 55 % |
| `.rule-section__pfeil` | `--pfeil-groesse` | width und height | – | 20px |
| `.rule-section.is-zu .rule-section__pfeil` | `--pfeil-dreh` | transform | – | rotate(-90deg) |
| `.rule-grid` | `--raster-spalten` | grid-template-columns | repeat(auto-fill, 260px) | 1fr |
| `.rule-card` | `--lochkarte-hoehe` | min-height | 108px | `--bedienhoehe` |
| `.rule-card` | `--lochkarte-knopf` | background und border des Knopfs (Fläche und Rand trägt `.rule-card__blatt`; `text-align: left` steht fest in der Regel) | none | wie PC |
| `.rule-card` | `--lochkarte-rand` | Farbe des Umrisses (`filter: drop-shadow` 1px in vier Richtungen, folgt der Ecke) | `--rule-card-edge` | wie PC |
| `.rule-card:hover, .rule-card:focus-visible` | `--lochkarte-rand` | (am Handy nur `:focus-visible`; Hover gibt es dort nicht) | `--accent` | wie PC |
| `.rule-card` | `--lochkarte-heben` | transform bei :hover | translateY(-3px) | – |
| `.rule-card` | `--lochkarte-schatten` | letzter Eintrag der `filter`-Liste nach den vier Umriss-Schatten | drop-shadow(0 0 0 transparent) | wie PC |
| `.rule-card:hover` | `--lochkarte-schatten` | | drop-shadow(var(--shadow-md)) (`0 8px 20px` schwarz 18 %) | – |
| `.rule-card__blatt` | `--lochkarte-flaeche` | background | `--surface` | wie PC |
| `.rule-card__blatt` | `--lochkarte-radius` | border-radius | 10px 0 10px 10px | wie PC |
| `.rule-card__blatt` | `--lochkarte-ueberstand` | overflow (der Streifen folgt der Rundung links) | hidden | wie PC |
| `.rule-card__blatt` | `--lochkarte-ecke` | clip-path | polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%) | wie PC |
| `.rule-card__streifen` | `--lochstreifen-flaeche` | background | Akzent 18 % auf `--surface` | wie PC |
| `.rule-card__loch` | `--loch-groesse` | width und height, Kreis | 10px | wie PC |
| `.rule-card__loch` | `--loch-flaeche` | background | `--bg` | wie PC |
| `.rule-card__loch` | `--loch-rand` | box-shadow (innen) | inset 0 0 0 1px `--rule-card-edge` | wie PC |
| `.rule-card__ecke` | `--ecke-groesse` | width und height (Schnitt 22px plus 1px Umriss je Seite) | 24px | wie PC |
| `.rule-card__ecke` | `--ecke-form` | clip-path (untere linke Hälfte und 8 px darüber hinaus nach links und unten, damit der Schatten stehen bleibt; nichts jenseits der Schräge) | polygon(0 0, 100% 100%, 100% calc(100% + 8px), -8px calc(100% + 8px), -8px 0) | wie PC |
| `.rule-card__ecke` | `--ecke-flaeche` | background (Verlauf: Knick dunkler, zur Ecke heller) | linear-gradient(225deg, transparent 50%, var(--rule-card-fold-shade) 50%, color-mix(in srgb, var(--bg) 57%, transparent) 62%) | wie PC |
| `.rule-card__ecke` | `--ecke-radius` | border-radius | 0 0 0 4px | wie PC |
| `.rule-card__ecke` | `--ecke-schatten` | box-shadow (sehr sanft nach links unten; die Form `--ecke-form` lässt ihn stehen) | `--rule-card-fold-shadow` | wie PC |
| `.rule-card__label` | `--eyebrow-schrift` | | `--accent-text` | wie PC |
| `.rule-card__formula` | `--formel-groesse` | font-size | `--fs-lg` | wie PC |
| `.rule-card__formula` | `--formel-farbe` | color | `--text-strong` | wie PC |

**Verhalten**
- Karten einer Reihe sind gleich hoch. Zu lange Formeln verkleinert der Inhalt selbst (in den Daten ohne `\displaystyle` geschrieben), das CSS tut nichts; im Text-Modus brechen sie um; nie abgeschnitten, nie Scrollbalken.
- Fokus: derselbe Umriss wie Hover statt Fokusring. Klick öffnet die Rückseite ([Karten](karten.md)).
- Handy: alle Kapitel starten zu (`.is-zu`); jedes klappt für sich auf. Der Streifen bleibt unter dem Handy-Kopf stehen (`top: var(--thema-kopf-h)`).

## Seitenleiste (PC)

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
    span.sidebar__griff-ico              Symbol (Maske, Fläche `background: currentColor`)
  div.sidebar__content                   Spalte, füllt den Rest, scrollt
    section.panel.accent-<x>  (je Panel; Lernkarten ohne `.accent-<x>`; `data-baustein` = lernkarten | uebungen | quiz | spiele) Spalte; Reihenfolge wie die Leiste: Lernkarten, Übungen, Quiz, Spiele
      h2.panel__title                    Zeile
        svg (Icon)
        (Name)
      (Inhalt des Panels)
```
**Inhalt der Panels**
- Lernkarten: der Lernkarten-Kasten ([Karten](karten.md)).
- Übungen, Quiz: ein `button.btn.btn--primary.btn--block` („Übung starten“, „Quiz starten“) in der festen Farbe.
- Spiele: ein `button.btn.btn--primary.btn--block` „Spiele öffnen“; er öffnet die Spiele-Auswahl (eigener Dialog `.spiel-choose`, `js/engine/spiele.js`; Spiele-Auswahl und Spielrahmen: [Spiele](spiele.md)).
- Ein Panel gibt es nur, wenn das Modul den Inhalt hat. Nur Titel und Inhalt, kein Beschreibungssatz.

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `:root` | `--sidebar-w` | width von `.sidebar` (an `:root`, weil auch `--platz-rechts` am `body` sie liest) | 260px | – |
| `.sidebar` | `--sidebar-anzeige` | display | flex | none |
| `.sidebar` | `--sidebar-oben` | top | 0 | – |
| `.sidebar` | `--sidebar-unten` | bottom | 0 | – |
| `.sidebar` | `--sidebar-lage` | transform | none | – |
| `.sidebar` | `--sidebar-flaeche` | background | `--surface` | – |
| `.sidebar` | `--sidebar-rand` | border-left | 1px solid `--sidebar-edge` | – |
| `.sidebar` | `--sidebar-schatten` | box-shadow | `--shadow-sidebar` | – |
| `.sidebar__toggle` | `--griff-breite` | width | 35px | – |
| `.sidebar__toggle` | `--griff-hoehe` | height | 64px | – |
| `.sidebar__toggle` | `--griff-flaeche` | background | `--surface` | – |
| `.sidebar__toggle` | `--griff-rand` | border (rechts keiner) | 1px solid `--sidebar-edge` | – |
| `.sidebar__toggle` | `--griff-radius` | border-radius | `--r-md` 0 0 `--r-md` | – |
| `:root` | `--griff-symbol` | mask-image von `.sidebar__griff-ico` (Pfad unter „Icons“) | url("data:image/svg+xml,…") | – |
| `.sidebar__toggle` | `--griff-icon` | width und height von `.sidebar__griff-ico` | 18px | – |
| `.sidebar__toggle` | `--griff-farbe` | color | `--text` | – |
| `.sidebar__toggle` | `--griff-farbe-hover` | color bei :hover | `--text-strong` | – |
| `.sidebar--collapsed .sidebar__griff-ico` | `--griff-dreh` | transform | rotate(180deg) | – |
| `.sidebar--collapsed` | `--sidebar-lage` | transform (fährt nach rechts hinaus) | translateX(100%) | – |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-w` | | – | 100% |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-lage` | | – | none |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-flaeche` | background | – | `--bg` |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-oben` | top (unter dem Handy-Kopf; unten `--leiste-h`) | – | `--thema-kopf-h` |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-unten` | bottom | – | `--leiste-h` |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-anzeige` | display | – | flex |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-rand` | | – | none |
| `:root[data-ansicht="lernkarten"] .sidebar` | `--sidebar-schatten` | | – | none |
| `.sidebar__toggle` | `--griff-schatten` | box-shadow | `--shadow-handle` | – |
| `.panel__title` | `--panel-titel` | font-size | `--fs-lg` | wie PC |
| `.panel__title` | `--panel-icon` | width und height des SVG | 20px | wie PC |
| `.panel__title` | `--panel-gewicht` | font-weight | 800 | wie PC |
| `.panel__title` | `--panel-farbe` | color | `--text` | wie PC |
| `.panel__title svg` | `--panel-icon-farbe` | color | `--text-muted` | wie PC |
| `.panel__title` | `--panel-linie` | border-bottom | 1px solid `--border` | wie PC |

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
nav.leiste                               fest unten (position; `left: 0; right: 0`, volle Breite), Raster (gleich breite Spalten: `repeat(var(--spalten), 1fr)`, JS setzt `--spalten` = Zahl der Tabs)
  button.leiste__tab.accent-<x>  (je Tab) Spalte, mittig
    svg (Icon)
    span (Name)
```
**Einträge:** zuerst die Seite selbst („Wissen“, im Periodensystem „PSE“) in Fachfarbe, dann je vorhandenem Panel einer mit vollem Namen („Lernkarten“, „Übungen“, „Quiz“, „Spiele“) in seiner festen Farbe. Gebaut von `baueLeiste` (`js/page/leiste.js`).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.leiste` | `--leiste-flaeche` | background | – | `--surface` |
| `.leiste` | `--leiste-linie` | border-top | – | 1px solid `--sidebar-edge` |
| `.leiste` | `--leiste-schatten` | box-shadow | – | `--shadow-leiste` |
| `.leiste__tab` | `--tab-hoehe` | min-height | – | `--bedienhoehe` |
| `.leiste__tab` | `--tab-icon` | width und height des SVG | – | 24px |
| `.leiste__tab` | `--tab-groesse` | font-size (Gewicht 700) | – | `--fs-xs` |
| `.leiste__tab` | `--tab-radius` | border-radius | – | `--r-md` |
| `.leiste__tab` | `--tab-schrift` | color | – | `--text-muted` |
| `.leiste__tab` | `--tab-flaeche` | background | – | transparent |
| `.leiste__tab[aria-current]` | `--tab-schrift` | | – | `--accent-text` |
| `.leiste__tab[aria-current]` | `--tab-flaeche` | | – | Akzent 18 % |

**Ansicht** (Handy): Die Leiste setzt `.overlay--ansicht` auf das Overlay eines Panels und nimmt es wieder weg. Fenster, die auf dem Handy immer Ansicht sind, haben `.overlay--ansicht-fest` im HTML (heute nur `#bondOverlay` im Periodensystem); für sie gilt dieselbe Tabelle. Das Overlay ist das eigene Overlay des Fensters (Lern-Fenster, Spielauswahl); es bekommt nur die Klasse dazu, der Aufbau darin bleibt wie am PC.
```
div.overlay.overlay--ansicht             liegt über (zwischen Handy-Kopf und Leiste: top --thema-kopf-h, bottom --leiste-h), Spalte
  div.dialog                             füllt den Rest; Aufbau wie das Fenster am PC, × nur PC
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.overlay--ansicht, .overlay--ansicht-fest` | `--overlay-schleier` | | – | `--bg` |
| `.overlay--ansicht, .overlay--ansicht-fest` | `--overlay-unschaerfe` | | – | none |
| `.overlay` | `--overlay-ebene` | z-index | `--z-overlay` | wie PC |
| `.overlay--ansicht, .overlay--ansicht-fest` | `--overlay-ebene` | z-index | – | `--z-sidebar` |
| `.overlay--ansicht, .overlay--ansicht-fest` | `--overlay-oben` | top (unter dem Handy-Kopf; Ruhewert am `.overlay`: 0) | – | `--thema-kopf-h` |
| `.overlay--ansicht, .overlay--ansicht-fest` | `--overlay-unten` | bottom (über der Leiste; Ruhewert am `.overlay`: 0) | – | `--leiste-h` |
| `:is(.overlay--ansicht, .overlay--ansicht-fest) > .dialog` | `--fenster-breite` | | – | 100% |
| `:is(.overlay--ansicht, .overlay--ansicht-fest) > .dialog` | `--fenster-hoehe` | | – | 100% |
| `:is(.overlay--ansicht, .overlay--ansicht-fest) > .dialog` | `--dialog-flaeche` | | – | transparent |
| `:is(.overlay--ansicht, .overlay--ansicht-fest) > .dialog` | `--dialog-radius` | | – | 0 |
| `:is(.overlay--ansicht, .overlay--ansicht-fest) > .dialog` | `--dialog-schatten` | | – | none |
| `:is(.overlay--ansicht, .overlay--ansicht-fest) > .dialog` | `--dialog-auftritt` | | – | none |

**Verhalten**
- Ein Tab öffnet das Panel als Ansicht.
- Lernkarten: kein Overlay; zu sehen sind nur der Panel-Titel mit seiner Linie und darunter der Kasten, der Tab „Lernkarten“ ist `aria-current`. Ohne offene Ansicht trägt „Wissen“ `aria-current`; ist Übungen, Quiz oder Spiele offen, trägt es der Tab dieser Ansicht (`data-ansicht` des Tabs = `data-baustein` des Panels), immer genau einer. Die Seitenleiste selbst wird zur Ansicht (`data-ansicht="lernkarten"` an `<html>`, setzt `js/page/leiste.js`; die Panels tragen `data-baustein`, sichtbar bleibt nur `.panel[data-baustein="lernkarten"]` mit Titel (die anderen: `display: none`); der Griff liegt außerhalb des Bilds): `.sidebar` zwischen Handy-Kopf und Leiste über die volle Breite, Fläche `--bg`, ohne Rand und Schatten, nur das Panel „Lernkarten“ mit dem Kasten; `main.container` fällt weg (samt `p.seiten-hinweis`; `:root[data-ansicht="lernkarten"]` stellt `container-anzeige: none`); `.sidebar__content` trägt den Rand Seitenleiste am Handy. Spiele zeigen ihre Liste, Übungen und Quiz das Lern-Fenster ([Lern-Fenster](lernfenster.md)).
- „Wissen“ schließt die Ansicht, nochmal „Wissen“ scrollt nach oben.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.sidebar`, `.sidebar__toggle` | fest rechts; Griff `position: absolute; right: 100%; top: 0; bottom: 0; margin-block: auto` (feste Höhe, dadurch senkrecht mittig, ohne `transform`) |
| `.leiste` | fest unten |
| `.thema-kopf` (Handy) | `sticky` oben, `--z-back` |
| `.rule-section__head` (Handy) | `sticky` unter dem Handy-Kopf (`top: var(--thema-kopf-h)`), `--z-raised` |
| `.rule-card__ecke` | oben rechts auf der Lochkarte, `top: -1px; right: -1px` (deckt den Umriss am Schnitt) |
