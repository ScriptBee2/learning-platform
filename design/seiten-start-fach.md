# Start- und Fachseite

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: `css/seiten.css`.
**Inhalte:** Fächer und Module aus `data/catalog.json`, sichtbar nach `profiles/<id>.json` (Aufbau: `docs/architektur.md`, „Katalog“ und „Profile“). Texte unter `start.…`, `hub.…` und den Katalog-Schlüsseln in `i18n/`.

Abstände nach [Abstände](../DESIGN.md#abstände) (Beziehung in Klammern, wo sie nicht offensichtlich ist).

## Startseite (`css/seiten.css`)

**PC** (das Bild zeigt nur die Reihenfolge; im Fenster steht der Inhalt senkrecht mittig, `--seite-hoehe` 100dvh)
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
    div.stack.accent-<fach>  (je Fach)   Block im Fluss, Bezugsrahmen der Blätter (`position: relative`), Größe aus dem Post-it (PC 220 px, Handy volle Breite), gedreht (`--dreh` × `--dreh-faktor`)
      span.stack__sheet  (2×)            liegt über (hinter dem Post-it)
      a.choice.choice--postit            Spalte
        span.choice__streifen            Klebestreifen: liegt über, oben, volle Breite
        span.choice__inhalt              Spalte, mittig, füllt den Rest (Handy: Zeile, ohne „mittig“: Icon und Titel links); trägt den Rand Karte, oben gezählt ab der Unterkante des Klebestreifens (Streifenhöhe + Rand Karte)
          div.choice__icon
          h2.choice__title
  div.hamster-tip                        Tipp-Maskottchen (fertiger Baustein, [Maskottchen](maskottchen.md)), letztes Kind des `body`
```
| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.page--hub` | `--seite-hoehe` | min-height | 100dvh | auto |
| `.hero__logo` | `--logo-hoehe` | height | clamp(120px, 20vw, 190px) | 72px |
| `.choices` | `--choices-breite` | max-width | calc(4 * 220px + 3 * var(--abstand-zettel)), 601–1180 px nur an `.choices:not(.choices--cards)`: calc(2 * 220px + var(--abstand-zettel)) | 360px |
| `.choice--postit` | `--postit-breite` | width | 220px | 100% |
| `.choice--postit` | `--postit-hoehe` | height | 220px | auto |
| `.choice--postit` | `--postit-flaeche` | background | Akzent 30 % auf `--paper` | wie PC |
| `.choice--postit` | `--postit-radius` | border-radius | 2px | wie PC |
| `.choice--postit` | `--postit-schatten` | box-shadow | `--shadow-postit` | wie PC |
| `.choice--postit` | `--postit-heben` | transform bei :hover/:focus-within des Stapels | translate(-4px, -4px) rotate(-2deg) | none |
| `.choice--postit` | `--streifen-hoehe` | height von `.choice__streifen`, oben im Rand von `.choice__inhalt` | 18px | wie PC |
| `.choice__streifen` | `--streifen-flaeche` | background | Akzent 42 % auf `--paper` | wie PC |
| `.choice--postit .choice__inhalt` | `--inhalt-text` | text-align | center | left |
| `.choice--postit .choice__icon` | `--postit-icon` | width und height des SVG | 46px | 36px |
| `.choice__icon` | `--icon-farbe` | color | `--accent-text` | wie PC |
| `.choice__title` | `--titel-familie` | font-family (Gewicht 700) | 'Kalam', cursive | wie PC |
| `.choice__title` | `--titel-farbe` | color | `--ink` | wie PC |
| `.choice__title` | `--titel-zeile` | line-height | 1.15 | wie PC |
| `.choice--postit .choice__title` | `--postit-titel` | font-size | `--fs-2xl` | wie PC |
| `.stack` | `--dreh` | rotate, setzt JS als `style` (`TILT` in `js/page/cards.js`, reihum: −1.5, 0.8, −0.5, 1.2, −1, 0.6; JS setzt den Wert mit Einheit, z. B. `--dreh: -1.5deg`) | aus JS (Ruhewert 0deg) | wie PC |
| `.stack` | `--dreh-faktor` | Faktor auf `--dreh` | 1 | 0.4 |
| `.stack__sheet` | `--stapel-schatten` | box-shadow | `--shadow-sheet` | wie PC |
| `.stack__sheet` | `--stapel-radius` | border-radius | 2px | wie PC |
| `.stack__sheet:first-child` | `--stapel-flaeche` | background (hinteres Blatt) | Akzent 10 % auf `--paper` | wie PC |
| `.stack__sheet:first-child` | `--stapel-lage` | transform | translate(9px, 8px) rotate(2deg) | wie PC |
| `.stack__sheet:first-child` | `--stapel-lage-hover` | transform bei `.stack:is(:hover, :focus-within)` | translate(30px, 6px) rotate(9deg) | – |
| `.stack__sheet:nth-child(2)` | `--stapel-flaeche` | background (vorderes Blatt) | Akzent 18 % auf `--paper` | wie PC |
| `.stack__sheet:nth-child(2)` | `--stapel-lage` | transform | translate(4px, 4px) rotate(1deg) | wie PC |
| `.stack__sheet:nth-child(2)` | `--stapel-lage-hover` | transform bei `.stack:is(:hover, :focus-within)` | translate(15px, 2px) rotate(4.5deg) | – |

Logo `assets/logo/nubnub.svg`.

## Fachseite (`css/seiten.css`)

**PC** (das Bild zeigt nur die Reihenfolge; im Fenster steht der Inhalt senkrecht mittig, `--seite-hoehe` 100dvh)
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
body.page.page--hub.page--fach           Spalte, mittig (Handy: Raster, `align-content: start`, Zeilen nicht gestreckt)
                                         Handy: Raster (Spalten auto 1fr; Bereiche "schild titel" / "karten karten"; align-items: center)
  div.nav-buttons                        PC: liegt über (fest oben links) · Handy: Bereich schild
    a.back                               nur das Schild „zurück“, kein Haus
  header.hero                            Text mittig (Handy: Bereich titel, links)
    h1.hero__title
  main.choices.choices--cards            Zeile mit Umbruch, mittig (Handy: Bereich karten, Spalte)
    a.choice.choice--card.accent-<fach>
        PC:    Raster (Zeilen 56px 1.5px auto auto auto; Bereiche "kopf" / "linie" / "icon" / "text" / "badge"), Text mittig
        Handy: Raster (Spalten 64px 1.5px 1fr; Zeilen auto; Bereiche "kopf linie titel" / "kopf linie text" / "kopf linie badge"),
               Inhalt der Zellen senkrecht mittig und links (align-items: center; justify-items: start; align-content: center), Text links
               PC: align-content: start (die Karofläche bleibt unter dem Text frei)
      span.choice__band                  PC: Bereich kopf, füllt die Zelle (`align-self: stretch; justify-self: stretch`) · Handy: liegt über (links an der Kante, oben und unten 0, Breite der Spalte kopf, `grid-area: auto`), damit es bei `align-content: center` die volle Kartenhöhe hat; liegt unter dem Symbol (das Symbol steht danach im HTML und hat `position: relative`)
      span.choice__linie                 PC: Bereich linie, füllt die Zelle (`align-self: stretch; justify-self: stretch`) · Handy: liegt über (rechts neben dem Band, oben und unten 0, `grid-area: auto`)
      div.choice__icon                   PC: Bereich icon, steht mittig · Handy: Bereich kopf, steht mittig, senkrecht mittig (über dem Band)
      h2.choice__title                   PC: Bereich kopf, steht mittig, senkrecht mittig (über dem Band) · Handy: Bereich titel
      p.choice__text                     Bereich text
      span.badge                         nur Entwürfe · Bereich badge · PC: steht mittig
```
Titel, Text und Badge tragen den Rand Karte zur Kartenkante (als `margin`); Band und Linie liegen an der Kante. Das Icon steht am PC mit Rand Karte nur oben (Icon → Text: `abstand-darunter`), am Handy im Band nur mittig (ohne Rand). Am Handy trägt die Karte selbst den Rand Karte oben, rechts und unten (Schema `choice-card-innen`, links 0), Titel, Text und Badge haben dort keinen `margin` außer links `abstand-linie-links` (Schema `choice-title-abstand-links` usw.).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.page--fach .hero__title` | `--hero-titel` | font-size | `--fs-hero` | `--fs-3xl` |
| `.hero__title` | `--hero-titel` | font-size (Startseite: darin nur das Logo) | `--fs-hero` | wie PC |
| `.hero__title` | `--titel-familie` | font-family (Gewicht 700, Zeilenhöhe 1.1) | 'Kalam', cursive | wie PC |
| `.hero__title` | `--titel-farbe` | color | `--ink` | wie PC |
| `.choice--card` | `--karte-breite` | width | 250px | 100% |
| `.choice--card` | `--karte-hoehe` | min-height (Karofläche bleibt unter dem Text frei) | 230px | 96px |
| `.choice--card` | `--karte-radius` | border-radius | 4px | wie PC |
| `.choice--card` | `--karte-ueberstand` | overflow (Band folgt der Rundung) | hidden | wie PC |
| `.choice--card` | `--karte-rand` | border | 1.5px solid `--sidebar-edge` | wie PC |
| `.choice--card` | `--karte-schatten` | box-shadow | `--shadow-sm` | wie PC |
| `.choice--card` | `--karte-flaeche` | background | `--karo-quer`, `--karo-laengs`, `--paper` | wie PC |
| `.choice--card` | `--karte-heben` | transform bei :hover/:focus-visible | translateY(-5px) | none |
| `.choice--card` | `--karte-schatten-hover` | box-shadow bei :hover/:focus-visible | `--shadow-md` | `--shadow-sm` |
| `.choice--card` | `--dreh` | rotate, setzt JS als `style` an der Karteikarte selbst (gleiche `TILT`-Reihe) | aus JS | wie PC |
| `.choice--card` | `--dreh-faktor` | Faktor auf `--dreh` | 1 | 0.5 |
| `.choices--cards` | `--choices-breite` | max-width (zwei Karten je Reihe) | calc(2 * 250px + var(--abstand-zettel)) | none |
| `.choice__band` | `--band-flaeche` | background | Akzent 30 % auf `--paper` | wie PC |
| `.choice__linie` | `--linie-flaeche` | background | `--paper-red` | wie PC |
| `.choice--card .choice__icon` | `--karte-icon` | width und height des SVG | 46px | 34px |
| `.choice--card .choice__title` | `--karte-titel` | font-size | `--fs-2xl` | wie PC |
| `.choice__text` | `--text-farbe` | color | `--text-muted` | wie PC |
| `.choice__text` | `--text-groesse` | font-size | `--fs-sm` | wie PC |
| `.choice__text` | `--text-zeile` | line-height | 1.4 | 1.35 |

Badge `.badge` „Entwurf“ (nur Lehrer-Profil). Holzschild „zurück“: fertiger Baustein.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.stack__sheet` | hinter dem Post-it, gleich groß |
| `.choice--postit` | im Fluss mit `position: relative`, liegt vor den Blättern (steht im HTML nach ihnen) |
| `.choice__streifen` | `position: absolute`, oben, volle Breite des Post-its |
| `.choice__band`, `.choice__linie` (Handy) | `position: absolute` in der Karteikarte (`position: relative`), oben und unten 0; das Band links an der Kante, die Linie rechts neben dem Band; `.choice__icon` darüber mit `position: relative` |
