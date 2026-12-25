# Start- und Fachseite

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [mascot.md](mascot.md).
Beschreibt: `css/pages.css`.
**Werte:** `css/values/start-and-subject-pages.css`.
**Inhalte:** Fächer und Module aus `data/catalog.json`, sichtbar nach `profiles/<id>.json` (Aufbau: [data.md](data.md#katalog) und [data.md](data.md#profile)). Texte unter `start.…`, `hub.…` und den Katalog-Schlüsseln in `i18n/`.

Abstände nach [Abstände](../DESIGN.md#abstände) (Beziehung in Klammern, wo sie nicht offensichtlich ist).

## Startseite (`css/pages.css`)

**PC** (das Bild zeigt nur die Reihenfolge; im Fenster steht der Inhalt senkrecht mittig, `--page-height` 100dvh)
```
┌──────────────────────────────────────────────────────┐
│                      [ Logo ]                        │
│                                                      │
│   ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐     │
│   │▓▓▓▓▓▓▓▓│  │▓▓▓▓▓▓▓▓│  │▓▓▓▓▓▓▓▓│  │▓▓▓▓▓▓▓▓│     │  ← Klebestreifen
│   │        │  │        │  │        │  │        │     │
│   │  Icon  │  │  Icon  │  │  Icon  │  │  Icon  │     │  ← senkrecht mittig
│   │ Mathe  │  │ Chemie │  │Deutsch │  │Englisch│     │
│   │        │  │        │  │        │  │        │     │
│   └────────┘  └────────┘  └────────┘  └────────┘     │
└──────────────────────────────────────────────────────┘
```
**Handy**
```
┌────────────────────┐
│      [ Logo ]      │
│ ┌────────────────┐ │
│ │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│ │
│ │ Icon  Mathe    │ │
│ └────────────────┘ │
│ ┌────────────────┐ │
│ │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│ │
│ │ Icon  Chemie   │ │
│ └────────────────┘ │
└────────────────────┘
```
```
body.page.page--hub.page--start          Spalte, mittig (Handy: Spalte, oben, Text mittig; `align-items: stretch`, `.choices` steht mittig mit höchstens 360 px)
  header.hero                            Text mittig (der `body` der Startseite hat am PC keine Textausrichtung, Ruhewert `start`)
    h1.hero__title
      img.hero__logo                     Block (`display: block`), steht mittig
  main.choices                           Zeile mit Umbruch, mittig, steht mittig (Handy: Spalte, Kinder volle Breite (`align-items: stretch`), oben; die Spalte steht mittig mit höchstens 360 px)
    div.stack.accent-<subject>  (je Fach)   Block im Fluss, Bezugsrahmen der Blätter (`position: relative`), Größe aus dem Post-it (PC 220 px, Handy volle Breite), gedreht (`--tilt` × `--tilt-factor`)
      span.stack__sheet  (2×)            liegt über (hinter dem Post-it)
      a.choice.choice--postit            Spalte
        span.choice__strip            Klebestreifen: liegt über, oben, volle Breite
        span.choice__content              Spalte, mittig, füllt den Rest (Handy: Zeile, ohne „mittig“: Icon und Titel links); trägt den Rand Karte, oben gezählt ab der Unterkante des Klebestreifens (Streifenhöhe + Rand Karte)
          div.choice__icon
          h2.choice__title
  div.hamster-tip                        Tipp-Maskottchen (fertiger Baustein, [Maskottchen](mascot.md)), letztes Kind des `body`
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.page--hub` | `--page-height` | min-height | 100dvh | auto |
| `.hero__logo` | `--logo-height` | height | clamp(120px, 20vw, 190px) | 72px |
| `.choices` | `--choices-width` | max-width | calc(4 * 220px + 3 * var(--gap-note)), 601–1180 px nur an `.choices:not(.choices--cards)`: calc(2 * 220px + var(--gap-note)) | 360px |
| `.choice--postit` | `--postit-width` | width | 220px | 100% |
| `.choice--postit` | `--postit-height` | height | 220px | auto |
| `.choice--postit` | `--postit-fill` | background | Akzent 30 % auf `--paper` | wie PC |
| `.choice--postit` | `--postit-radius` | border-radius | 2px | wie PC |
| `.choice--postit` | `--choice-border` | border (kein Rand aus `.choice`) | none | wie PC |
| `.choice--postit` | `--postit-shadow` | box-shadow | `--shadow-postit` | wie PC |
| `.choice--postit` | `--postit-lift` | transform bei :hover/:focus-within des Stapels | translate(-4px, -4px) rotate(-2deg) | none |
| `.choice--postit` | `--strip-height` | height von `.choice__strip`, oben im Rand von `.choice__content` | 18px | wie PC |
| `.choice__strip` | `--strip-fill` | background | Akzent 42 % auf `--paper` | wie PC |
| `.choice--postit .choice__content` | `--content-text` | text-align | center | left |
| `.choice--postit .choice__icon` | `--postit-icon` | width und height des SVG | 46px | 36px |
| `.choice--postit .choice__icon` | `--icon-marker` | fill von `.icon-marker` (Marker auf dem Zettel) | `--accent` | wie PC |
| `.choice--postit .choice__icon` | `--icon-cutout` | fill von `.icon-cutout` | `--postit-fill` | wie PC |
| `.choice__icon` | `--icon-color` | color (Linien) | `--text` | wie PC |
| `.choice__icon` | `--icon-marker` | fill von `.icon-marker` (Marker auf der Karteikarte) | Akzent 45 % auf `--paper` | wie PC |
| `.choice__icon` | `--icon-cutout` | fill von `.icon-cutout` (Flächen, die den Grund zeigen) | `--paper` | wie PC |
| `.choice__title` | `--title-family` | font-family (Gewicht 700) | `--font-hand` | wie PC |
| `.choice__title` | `--title-color` | color | `--ink` | wie PC |
| `.choice__title` | `--title-row` | line-height | 1.15 | wie PC |
| `.choice--postit .choice__title` | `--postit-title` | font-size | `--fs-2xl` | wie PC |
| `.stack` | `--tilt` | rotate, setzt JS als `style` (`TILT` in `js/parts/cards.js`, reihum: −1.5, 0.8, −0.5, 1.2, −1, 0.6; JS setzt den Wert mit Einheit, z. B. `--tilt: -1.5deg`) | aus JS (Ruhewert 0deg) | wie PC |
| `.stack` | `--tilt-factor` | Faktor auf `--tilt` | 1 | 0.4 |
| `.stack__sheet` | `--stack-shadow` | box-shadow | `--shadow-sheet` | wie PC |
| `.stack__sheet` | `--stack-radius` | border-radius | 2px | wie PC |
| `.stack__sheet:first-child` | `--stack-fill` | background (hinteres Blatt) | Akzent 10 % auf `--paper` | wie PC |
| `.stack__sheet:first-child` | `--stack-position` | transform | translate(9px, 8px) rotate(2deg) | wie PC |
| `.stack__sheet:first-child` | `--stack-position-hover` | transform bei `.stack:is(:hover, :focus-within)` | translate(30px, 6px) rotate(9deg) | – |
| `.stack__sheet:nth-child(2)` | `--stack-fill` | background (vorderes Blatt) | Akzent 18 % auf `--paper` | wie PC |
| `.stack__sheet:nth-child(2)` | `--stack-position` | transform | translate(4px, 4px) rotate(1deg) | wie PC |
| `.stack__sheet:nth-child(2)` | `--stack-position-hover` | transform bei `.stack:is(:hover, :focus-within)` | translate(15px, 2px) rotate(4.5deg) | – |

Logo `assets/logo/nubnub.svg`.

**Icons** (`assets/icons/*.svg`, Fach und Thema, eingesetzt als Inline-SVG) sind im Kritzel-Stil: Viewbox 24 × 24 (`overflow="visible"`, der Marker ragt seitlich über das Icon hinaus), Linien in `currentColor` (1.6, rund), darunter ein Marker-Strich `path.icon-marker` (Fläche wie ein Textmarker mit Keilspitze: schräg abgeschnittene Enden, Filter `#marker` für unruhige Kanten), die Linien in einer Gruppe mit Filter `#kritzel` (feTurbulence + feDisplacementMap, leicht zittrig). Schrift im Icon: `Kalam` 700. Farben kommen aus der CSS (`--icon-color`, `--icon-marker`, `--icon-cutout`), nie fest im SVG.

## Fehleranzeige (Ladefehler, `css/pages.css`)

Kann eine Seite ihre Daten nicht laden (z. B. `data/catalog.json` oder ein Profil fehlt), zeigt sie statt des Inhalts eine schlichte Meldung (`js/parts/error.js`, `showError`); `body[data-state="error"]` bleibt gesetzt, der Fehler geht zusätzlich nach `console.error`. Aufbau wie die Willkommensseite ohne Bilder: Titel in Handschrift (`.hero__title`, Text `common.error.title`) und darunter ein Satz (`.hero__subtitle`, Text `common.error.text`; Wortlaut de: Titel „Hier fehlt etwas“, Satz „Die Seite konnte nicht geladen werden. Lade sie neu oder versuch es später noch einmal.“; en: „Something is missing“, „The page could not be loaded. Reload it or try again later.“), mittig auf dem Papierhintergrund. Kein Link, kein Maskottchen. Keine eigenen Variablen: es gelten die Werte von `.hero__title` und `.hero__subtitle`.

## Willkommensseite (ohne `id`, `css/pages.css`)

Erscheint auf der Startseite, wenn die Adresse kein Profil hat oder die `id` zu keinem Profil gehört (`js/parts/welcome.js`, `showWelcome`; Gerüst `html/templates/welcome.html`). Sie zeigt kurz, was die Lernplattform bietet. **Nichts darauf ist ein Link**, es gibt kein Tipp-Maskottchen. Texte unter `welcome.…`, Titel des Tabs `start.documentTitle`. Alle Größen und Abstände wachsen mit der Fensterhöhe (`clamp` mit `vh`), damit die Seite am PC ohne Scrollen passt.

**PC** (ab 901 px: zwei Spalten; der Inhalt steht senkrecht mittig)
```
┌──────────────────────────────────────────────────────────────┐
│                            ┌───────────────────────────────┐ │
│        [ Logo ]            │ ┃ Das wartet auf dich:        │ │  ← kariertes Blatt, rote Randlinie links
│                            │ ┃ [■] Lochkarten              │ │
│   Individuelles Lernen     │ ┃     Alle Regeln auf …       │ │
│                            │ ┃ [■] Lernkarten              │ │
│  ┌─▓▓▓▓──────────────┐     │ ┃     Das Wissen im …         │ │
│  │ (o) Dein Lieblings│     │ ┃ [■] Spiele & Quiz           │ │
│  │ tier … Wünsch es! │     │ ┃ [■] Dein Begleiter          │ │
│  └───────────────────┘     │ ┃                             │ │
│   ← gelber Zettel          └─┸──🐹───🐱───🐟───🐢──────────┘ │  ← vier Figuren auf der Blattkante
└──────────────────────────────────────────────────────────────┘
```
**Schmaler PC** (601–900 px): eine Spalte, Kopf (Logo, Satz, Zettel) über dem Blatt, höchstens 560 px breit.

**Handy**
```
┌────────────────────┐
│      [ Logo ]      │
│ Individuelles Lernen│
│ ┌────────────────┐ │
│ │┃ Das wartet …  │ │
│ │┃ [■] Lochkarten│ │
│ │┃ …             │ │
│ └┸─🐹─🐱─🐟─🐢───┘ │
│   ┌────────────┐   │
│   │ (o) Wunsch │   │  ← Zettel unter dem Blatt
│   └────────────┘   │
└────────────────────┘
```
```
body.page.page--hub.page--welcome        Spalte, mittig
  div.welcome                         PC: Raster, zwei Spalten (0.9fr | 1.1fr), senkrecht mittig · bis 900 px: eine Spalte
    header.welcome__head              Spalte, mittig, Text mittig (Handy: `display: contents`, die Kinder stehen direkt im Raster)
      h1.welcome__title
        img.welcome__logo             Block (`display: block`), steht mittig
        span.sr-only                     Titel für Vorleser (`start.title`)
      p.welcome__sentence                 Text mittig
      p.wish-note                    Zeile, senkrecht mittig, gedreht (Handy: unter dem Blatt, steht mittig)
        span.wish-note__strip     Klebestreifen: liegt über, oben mittig, ragt 9 px über die Kante
        svg                              Sprechblase, nicht vorgelesen
        span                             Text (`welcome.wish`)
    main.sheet                           Spalte, Bezugsrahmen (`position: relative`), gedreht (Handy: nicht gedreht)
      span.sheet__line                  rote Randlinie: liegt über, oben bis unten, links bei `--sheet-border`
      h2.sheet__title
      ul.sheet__list                    Spalte
        li.accent-<farbe>  (4×)          Raster, zwei Spalten (Bild | Text), senkrecht mittig; Farben der Reihe nach blue, yellow, red, green
          span.sheet__image               über zwei Zeilen, Quadrat, Inhalt mittig, nicht vorgelesen
            svg                          Symbol, 62 % der Fläche
          b.sheet__name                  Name
          span.sheet__text               Satz
      div.sheet__figures                 liegt über: Zeile, gleich verteilt, unten bündig; nicht vorgelesen
        div  (je Figur, 4×)              Platz in Figurgröße; darin die Figur ([Maskottchen](mascot.md), „Wo welche Figur was tut“)
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.page--welcome` | `--welcome-max` | max-width an `.welcome` | 1120px; 601–900 px: 560px | 560px |
| `.page--welcome` | `--welcome-logo` | height an `.welcome__logo` | clamp(110px, 24vh, 240px); 601–900 px: clamp(90px, 15vh, 160px) | 72px |
| `.page--welcome` | `--sheet-border` | left der Randlinie, links-Rand des Blatts, left der Figurenzeile | clamp(36px, 4vw, 54px) | 32px |
| `.page--welcome` | `--mascot-size` | Größe der Figuren, Platz unten im Blatt (0.95 × Figur), Überstand der Figurenzeile (0.45 × Figur) | clamp(66px, 12vh, 118px) | 64px |
| `.welcome__sentence` | `--welcome-sentence-size` | font-size (Kalam, Zeilenhöhe 1.25, `text-wrap: balance`, Farbe `--ink`) | clamp(1.5rem, 3.8vh, 2.3rem) | 1.35rem |
| `.wish-note` | `--wish-fill` | background | `--yellow` 40 % auf `--paper` | wie PC |
| `.wish-note` | `--wish-shadow` | box-shadow | `--shadow-postit` | wie PC |
| `.wish-note` | `--wish-rotation` | rotate | -1.2deg | wie PC |
| `.wish-note` | `--wish-width` | max-width | 30ch | 340px |
| `.wish-note` | `--wish-font` | font-size (Gewicht 600, Farbe `--text-strong`) | `--fs-md` | `--fs-sm` |
| `.wish-note svg` | `--wish-symbol` | width und height (Farbe `--yellow-text`) | 26px | wie PC |
| `.wish-note__strip` | `--strip-fill` | background | `--surface` 70 % auf transparent | wie PC |
| `.wish-note__strip` | `--strip-shadow` | box-shadow | `--shadow-sm` | wie PC |
| `.wish-note__strip` | `--strip-rotation` | rotate | 2deg | wie PC |
| `.sheet` | `--sheet-fill` | background | `--checks` über `--paper` | wie PC |
| `.sheet` | `--sheet-radius` | border-radius | 4px | wie PC |
| `.sheet` | `--sheet-shadow` | box-shadow | `--shadow-paper` | wie PC |
| `.sheet` | `--sheet-rotation` | rotate | 0.6deg | 0deg |
| `.sheet__line` | `--line-color` | border-left (2px) | `--paper-red` | wie PC |
| `.sheet__title` | `--sheet-title-size` | font-size (Kalam, Farbe `--ink`) | clamp(1.5rem, 3.6vh, 2.1rem) | 1.4rem |
| `.sheet__list li` | `--image-size` | Breite der ersten Spalte (das Bild ist quadratisch) | clamp(40px, 5.5vh, 52px) | 40px |
| `.sheet__image` | `--image-fill` | background (Farbe des Symbols `--text`) | Akzent 30 % auf `--paper` | wie PC |
| `.sheet__image` | `--image-radius` | border-radius | `--r-md` | wie PC |
| `.sheet__name` | `--name-size` | font-size (Kalam, Zeilenhöhe 1.1, Farbe `--ink`) | clamp(1.25rem, 2.8vh, 1.6rem) | 1.2rem |
| `.sheet__text` | `--text-size` | font-size (Farbe `--text`) | clamp(14px, 1.9vh, 17px) | `--fs-sm` (Zeilenhöhe 1.4) |

Abstände: [Abstände](../DESIGN.md#abstände), Zeilen „Willkommensseite“. Die vier Figuren sind alle Figuren der Plattform und stehen ruhig (`idleCalm`); hüpfend würden sie über den Text springen.

## Fachseite (`css/pages.css`)

**PC** (das Bild zeigt nur die Reihenfolge; im Fenster steht der Inhalt senkrecht mittig, `--page-height` 100dvh)
```
┌──────────────────────────────────────────────────────┐
│ [zurück]                                             │
│                      Mathe                           │
│        ┌────────────┐      ┌─────────────┐           │
│        │▓Grundlagen▓│      │▓Termumform.▓│           │  ← Kopfband mit Titel
│        │════════════│      │═════════════│           │  ← rote Linie
│        │    Icon    │      │    Icon     │           │
│        │    Text    │      │    Text     │           │
│        └────────────┘      └─────────────┘           │
└──────────────────────────────────────────────────────┘
```
**Handy**
```
┌────────────────────────┐
│ [zurück]  Mathe        │
│ ┌─────╥──────────────┐ │
│ │▓▓▓▓▓║ Grundlagen   │ │  ← Band links mit Icon, rote Linie
│ │▓Icon║ Text …       │ │  ← Icon senkrecht mittig über die ganze Kartenhöhe
│ │▓▓▓▓▓║ … Text       │ │
│ └─────╨──────────────┘ │
└────────────────────────┘
```
```
body.page.page--hub.page--subject           Spalte, mittig (Handy: Raster, `align-content: start`, Zeilen nicht gestreckt)
                                         Handy: Raster (Spalten auto 1fr; Bereiche "sign title" / "cards cards"; align-items: center)
  div.nav-buttons                        PC: liegt über (fest oben links) · Handy: Bereich sign
    a.back                               nur das Schild „zurück“, kein Haus
  header.hero                            Text mittig (Handy: Bereich title, links)
    h1.hero__title
  main.choices.choices--cards            Zeile mit Umbruch, mittig (Handy: Bereich cards, Spalte)
    a.choice.choice--card.accent-<subject>
        PC:    Raster (Zeilen 56px 1.5px auto auto auto; Bereiche "head" / "line" / "icon" / "text" / "badge"), Text mittig
        Handy: Raster (Spalten 64px 1.5px 1fr; Zeilen auto; Bereiche "head line title" / "head line text" / "head line badge"),
               Inhalt der Zellen senkrecht mittig und links (align-items: center; justify-items: start; align-content: center), Text links
               PC: align-content: start (die Karofläche bleibt unter dem Text frei)
      span.choice__band                  PC: Bereich head, füllt die Zelle (`align-self: stretch; justify-self: stretch`) · Handy: liegt über (links an der Kante, oben und unten 0, Breite der Spalte kopf, `grid-area: auto`), damit es bei `align-content: center` die volle Kartenhöhe hat; liegt unter dem Symbol (das Symbol steht danach im HTML und hat `position: relative`)
      span.choice__line                 PC: Bereich line, füllt die Zelle (`align-self: stretch; justify-self: stretch`) · Handy: liegt über (rechts neben dem Band, oben und unten 0, `grid-area: auto`)
      div.choice__icon                   PC: Bereich icon, steht mittig · Handy: Bereich head, steht mittig, senkrecht mittig (über dem Band)
      h2.choice__title                   PC: Bereich head, steht mittig, senkrecht mittig (über dem Band) · Handy: Bereich title
      p.choice__text                     Bereich text · `text-wrap: pretty` (kein einzelnes Wort allein in der letzten Zeile)
      span.choice__badges                nur Lehrer-Profil · Bereich badge · eine Zeile Badges, Badge → Badge `gap-beside` · PC: steht mittig
        span.badge.badge--level          Klasse des Moduls (`level.<level>`: „Klasse 5“, „Klasse 6“, „Sek II“)
        span.badge.badge--draft          nur Entwürfe („Entwurf“)
```
Titel, Text und Badge tragen den Rand Karte zur Kartenkante (als `margin`); Band und Linie liegen an der Kante. Das Icon steht am PC mit Rand Karte nur oben (Icon → Text: `gap-below`), am Handy im Band nur mittig (ohne Rand). Am Handy trägt die Karte selbst den Rand Karte oben, rechts und unten (Schema `choice-card-inner`, links 0), Titel, Text und Badge haben dort keinen `margin` außer links `gap-line-left` (Schema `choice-title-gap-left` usw.).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.page--subject .hero__title` | `--hero-title` | font-size | `--fs-hero` | `--fs-3xl` |
| `.hero__title` | `--hero-title` | font-size (Startseite: darin nur das Logo) | `--fs-hero` | wie PC |
| `.hero__title` | `--title-family` | font-family (Gewicht 700, Zeilenhöhe 1.1) | `--font-hand` | wie PC |
| `.hero__title` | `--title-color` | color | `--ink` | wie PC |
| `.hero__subtitle` | `--subtitle-size` | font-size | `--fs-lg` | wie PC |
| `.hero__subtitle` | `--subtitle-color` | color | `--text-muted` | wie PC |
| `.hero__subtitle` | `--subtitle-top` | margin-top (Titel → Satz) (keine Beziehung passt) | `--sp-2` | wie PC |
| `.choice--card` | `--card-width` | width | 250px | 100% |
| `.choice--card` | `--card-height` | min-height (Karofläche bleibt unter dem Text frei) | 230px | 96px |
| `.choice--card` | `--card-radius` | border-radius | 4px | wie PC |
| `.choice--card` | `--card-overhang` | overflow (Band folgt der Rundung) | hidden | wie PC |
| `.choice--card` | `--card-border` | border | 1.5px solid `--sidebar-edge` | wie PC |
| `.choice--card` | `--card-shadow` | box-shadow | `--shadow-sm` | wie PC |
| `.choice--card` | `--card-fill` | background | `--checks-cross`, `--checks-long`, `--paper` | wie PC |
| `.choice--card` | `--card-lift` | transform bei :hover/:focus-visible | translateY(-5px) | none |
| `.choice--card` | `--card-shadow-hover` | box-shadow bei :hover/:focus-visible | `--shadow-md` | `--shadow-sm` |
| `.choice--card` | `--tilt` | rotate, setzt JS als `style` an der Karteikarte selbst (gleiche `TILT`-Reihe) | – (setzt JS) | wie PC |
| `.choice--card` | `--tilt-factor` | Faktor auf `--tilt` | 1 | 0.5 |
| `.choices--cards` | `--choices-width` | max-width (zwei Karten je Reihe) | calc(2 * 250px + var(--gap-index-card)) | none |
| `.choice__band` | `--band-fill` | background | Akzent 30 % auf `--paper` | wie PC |
| `.choice__line` | `--line-fill` | background | `--paper-red` | wie PC |
| `.choice--card .choice__icon` | `--card-icon` | width und height des SVG | 46px | 34px |
| `.choice--card .choice__icon` | `--icon-marker` | fill von `.icon-marker` (Handy: Icon liegt auf dem Band) | – | `--accent` |
| `.choice--card .choice__icon` | `--icon-cutout` | fill von `.icon-cutout` | – | Akzent 30 % auf `--paper` (Farbe des Bands) |
| `.choice--card .choice__title` | `--card-title` | font-size | `--fs-2xl` | wie PC |
| `.choice__text` | `--text-color` | color | `--text-muted` | wie PC |
| `.choice__text` | `--text-size` | font-size | `--fs-sm` | wie PC |
| `.choice__text` | `--text-row` | line-height | 1.4 | 1.35 |

Badges `.badge` nur im Lehrer-Profil: Klasse des Moduls und bei Entwürfen „Entwurf“. Schüler sehen keine Badges. Holzschild „zurück“: fertiger Baustein.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.stack__sheet` | hinter dem Post-it, gleich groß |
| `.choice--postit` | im Fluss mit `position: relative`, liegt vor den Blättern (steht im HTML nach ihnen) |
| `.choice__strip` | `position: absolute`, oben, volle Breite des Post-its |
| `.choice__band`, `.choice__line` (Handy) | `position: absolute` in der Karteikarte (`position: relative`), oben und unten 0; das Band links an der Kante, die Linie rechts neben dem Band; `.choice__icon` darüber mit `position: relative` |
| `.wish-note__strip` | `position: absolute` im Zettel (`position: relative`), oben mittig, 9 px über der Oberkante |
| `.sheet__line` | `position: absolute` im Blatt, oben und unten 0, links `--sheet-border` |
| `.sheet__figures` | `position: absolute` im Blatt, links `--sheet-border`, rechts 0, unten 0.45 × Figurgröße unter der Blattkante |

## Weitere Werte (Start-, Fach- und Willkommensseite)

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.page--start` | `--page-start-text` | text-align | start | wie PC |
| `.hero` | `--hero-text` | text-align | center | wie PC |
| `.page--subject .hero` | `--hero-text` | | – | left |
| `.choices` | `--choices-gutter` | gap (Post-its) (keine Beziehung passt) | `--sp-12` `--sp-18` | `--sp-6` |
| `.choices--cards` | `--choices-gutter` | gap (Karteikarten) | `gap-index-card` | `gap-index-card` |
| `.choice__content` | `--choice-content-gutter` | gap (Icon → Titel auf dem Post-it) | `gap-below` | `gap-beside` |
| `.choice--card` | `--choice-card-text` | text-align | center | left |
| `.choice__band` | `--choice-band-width` | width | auto | 64px |
| `.choice__line` | `--choice-line-left` | left | 0 | 64px |
| `.choice__line` | `--choice-line-width` | width | auto | 1.5px |
| `.choice--card .choice__icon` | `--choice-icon-gap` | margin-top (Linie → Icon) | `pad-card` | 0 |
| `.choice--card .choice__title` | `--choice-title-gap-right` | margin-right | `pad-card` | 0 |
| `.choice__text` | `--choice-text-gap` | margin-top | `gap-below` | `gap-title-content` |
| `.choice__text` | `--choice-text-gap-left` | margin-left | `pad-card` | `gap-line-left` |
| `.choice__text` | `--choice-text-gap-right` | margin-right | `pad-card` | 0 |
| `.choice__text` | `--choice-text-gap-bottom` | margin-bottom (als letztes Kind; vor dem Badge 0) | `pad-card` | 0 |
| `.choice__text:has(+ .choice__badges)` | `--choice-text-gap-bottom` | | 0 | wie PC |
| `.choice__badges` | `--choice-badges-gutter` | gap (Badge → Badge) | `gap-beside` | wie PC |
| `.choice__badges` | `--choice-badges-gap` | margin-top | `gap-text-text` | wie PC |
| `.choice__badges` | `--choice-badges-gap-left` | margin-left | `pad-card` | `gap-line-left` |
| `.choice__badges` | `--choice-badges-gap-right` | margin-right | `pad-card` | 0 |
| `.choice__badges` | `--choice-badges-gap-bottom` | margin-bottom | `pad-card` | 0 |
| `.page--subject` | `--page-subject-gutter` | gap (Zeile · Spalte) | 0 | 0 `gap-button` |
| `.welcome` | `--welcome-gutter` | gap | `gap-welcome-columns` | 0 (am Handy tragen die Einzelabstände) |
| `.sheet` | `--sheet-gap` | margin-top | 0 | `gap-welcome-columns` |
| `.welcome__sentence` | `--welcome-sentence-row` | line-height | 1.25 | wie PC |
| `.welcome__sentence` | `--welcome-sentence-color` | color | `--ink` | wie PC |
| `.wish-note` | `--wish-color` | color | `--text-strong` | wie PC |
| `.wish-note svg` | `--wish-symbol-color` | color | `--yellow-text` | wie PC |
| `.wish-note__strip` | `--strip-size-width` | width | 80px | wie PC |
| `.wish-note__strip` | `--strip-size-height` | height | 18px | wie PC |
| `.wish-note__strip` | `--wish-note-strip-top` | top | -9px | wie PC |
| `.sheet__line` | `--sheet-line-width` | border-left-width | 2px | wie PC |
| `.sheet__title` | `--sheet-title-color` | color | `--ink` | wie PC |
| `.sheet__image` | `--image-color` | color | `--text` | wie PC |
| `.sheet__image` | `--sheet-image-symbol` | width und height des `svg` darin | 62% | wie PC |
| `.sheet__name` | `--name-row` | line-height | 1.1 | wie PC |
| `.sheet__name` | `--name-family` | font-family | `--font-hand` | wie PC |
| `.sheet__title` | `--sheet-title-family` | font-family | `--font-hand` | wie PC |
| `.welcome__sentence` | `--welcome-sentence-family` | font-family | `--font-hand` | wie PC |
| `.sheet__figures` | `--sheet-figures-bottom` | bottom | calc(-0.45 * var(--mascot-size)) | wie PC |
