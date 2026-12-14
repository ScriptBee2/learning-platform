# Design-Richtlinien – NUBNUB

Verbindliche Regeln für Aussehen, CSS, Formeln und Texte. Wer eine Seite baut oder ändert, hält sich daran.
Die Umsetzung steht in `css/theme.css` (Farben) und `css/base.css` (Maße und gemeinsame Bausteine). Wenn dieses Dokument und der Code sich widersprechen, wird einer von beiden korrigiert.

## 1. Grundsätze

1. **Statisch, ohne Build-Schritt.** Die Seite läuft auf GitHub Pages, lokal mit `npm run serve` (Python-Server auf Port 8087). `file://` wird nicht unterstützt: Inhalte kommen per `fetch()`, Code ist in ES-Modulen. Keine npm-Abhängigkeiten.
2. **Eine Quelle für Design.** Farben (auch Schatten) stehen nur als Variablen in `css/theme.css`; Abstände, Schriftgrößen, Formen und Bausteine, die überall vorkommen, in `css/base.css`. Was nur ein Teil braucht, steht in seiner Datei (`seiten.css`, `lernfenster.css`, `css/engine/<engine>.css`, `spiele/<id>/`). Eigene Farbwerte nur in gezeichneten Bühnen und Figuren, dann als Variablen oben in der Datei. Kein `!important`, keine ID-Selektoren, um Regeln zu gewinnen.
3. **Inhalt getrennt von Logik.** Formeln, Aufbau und Quizfragen stehen als JSON in `data/content/`, **alle Texte zentral in `i18n/`** (siehe 10a), das Verhalten in `js/`. Was es gibt und wer es sieht, regeln `data/catalog.json` und `profiles/` (siehe `docs/architektur.md`).
4. **Formeln immer mit KaTeX.** Keine selbstgebauten Brüche, keine Unicode-Hochzahlen in Mathe-Formeln (siehe Abschnitt 7).
5. **Helles Papier-Design, ruhige Flächen, eine Akzentfarbe pro Baustein.**

## 2. Dateistruktur

```
index.html               Startseite (Fächer aus Katalog + Profil)
html/page.html           eine Hülle für Fach-Übersichten und Themen mit Engines
html/<thema>.html        eigene Seiten (Typ custom), z. B. periodensystem.html
html/vorlagen/           feste Gerüste der Engines als <template> (Panel, Startschirm, Quiz, Übungen, Regelkarten)
css/theme.css            alle Farben und Schatten als Variablen, Akzent-Klassen   ← zuerst lesen
css/base.css             Maße (Abstände, Schrift, Formen, Ebenen), Grundlayout, Bausteine für alle Seiten
css/seiten.css           Start- und Fachseiten (Auswahl-Karten, Willkommen)
css/lernfenster.css      Fenster von Quiz und Übungen (Kopf, scrollender Inhalt) und ihr Startschirm
css/engine/<engine>.css  Styles einer Engine (regelkarten, lernkarten, uebungen, spiele, explainer)
spiele/<id>/               Spiel-Paket: <id>.html (Templates), <id>.css, <id>.js – lädt sich selbst (siehe docs/architektur.md)
css/<thema>.css          nur Styles einer eigenen Seite
js/core/                 gemeinsame Module (Katalog, Profil, Sprache, Navigation, Hamster, KaTeX …)
js/engine/               Engines: mount(slot, data, ctx)
js/page/                 Seitenaufbau: Start, Übersicht, Thema, Meldungen, Zugang eigener Seiten
js/explain/<id>.js       Schritt-für-Schritt-Erklärungen
js/chemie/               eigene Chemie-Seiten und Elementdaten
data/catalog.json        alle Fächer und Module
data/content/            Inhalte: <fach>/<stufe>/<thema>/<typ>.json (sprachneutral)
i18n/de.json, i18n/en.json  alle Texte der Seite, je Sprache genau eine Datei
profiles/<id>.json       ein Profil pro Schüler
lib/katex/               KaTeX (Fremdbibliothek, nicht ändern)
lib/hamster/             Hamster-Maskottchen (eigenes Modul, nicht hier ändern, siehe lib/hamster/README.md)
tests/                   node --test: unit/, integration/, harness/
```

## 3. Seitenvorlage

Themen mit Engines brauchen keine eigene HTML-Datei: `html/page.html?view=thema&modul=<id>` baut die Seite aus dem Katalog. Nur eigene Seiten (Typ `custom`) haben eine HTML-Datei:

```html
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Fach – Thema</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="../css/theme.css">
  <link rel="stylesheet" href="../css/base.css">
  <link rel="stylesheet" href="../lib/hamster/hamster.css">
  <link rel="stylesheet" href="../css/thema.css">             <!-- optional -->
</head>
<body class="page page--fit page--with-sidebar" hidden>    <!-- sichtbar erst nach Profilprüfung -->
  <a class="back" href="#">&#8592; Zurück</a>                <!-- Ziel setzt js/page/custom.js -->
  <header class="topbar"><h1 class="topbar__title">Thema</h1></header>
  <main class="container">…</main>
  <aside class="sidebar" id="sidebar">…</aside>

  <script src="../lib/hamster/hamster.js"></script>
  <script type="module" src="../js/<fach>/thema.js"></script> <!-- ruft runCustomPage("<modul-id>", start) -->
</body>
</html>
```

Reihenfolge der Stylesheets: KaTeX → `theme.css` → `base.css` → gemeinsame Teile (`seiten.css`, `lernfenster.css`) → `hamster.css` → Engine- bzw. Seiten-CSS. Klassische Bibliotheken (`lib/`) vor den Modulen ans Ende von `<body>`.

### Seitenrahmen (`body`-Klassen)

| Klasse | Wofür |
|---|---|
| `page` | immer |
| `page--hub` | Start- und Übersichtsseiten: Inhalt mittig, Auswahl-Karten |
| `page--scroll` | Lese- und Lernseiten, die normal scrollen |
| `page--fit` | Werkzeuge, die genau ins Fenster passen (Periodensystem) |
| `page--with-sidebar` | hält rechts Platz für die Seitenleiste frei |
| `page--thema` | Themenseite und eigene Seiten eines Themas (z. B. Periodensystem): auf dem Handy Kopfzeile oben, Leiste unten (siehe „Handy“ in Abschnitt 6) |

## 4. Tokens

Alle Werte sind CSS-Variablen auf `:root`: Farben und Schatten in `theme.css`, alles andere in `base.css`. **Im Seiten-CSS keine eigenen Hex-Farben, px-Abstände oder Schatten**, sondern nur Tokens. Ausnahmen sind fachliche Farbskalen, die als eigene Variablen oben im Seiten-CSS definiert werden (z. B. die Stoffgruppen im Periodensystem).

### Farben

| Token | Wert | Verwendung |
|---|---|---|
| `--bg` | `#e8e1d3` | Seitenhintergrund (Papier), bewusst dunkler als `--surface`, damit Karten sich abheben |
| `--surface` | `#fdfaf4` | Karten, Dialoge, Seitenleiste |
| `--surface-sunken` | braun 10 % | Kästen innerhalb von Karten |
| `--border` / `--border-strong` | grau 20 % / 40 % | Trennlinien / Rand von Karten und Seitenleiste. Kontur-Knöpfe nehmen `--neutral` voll, Eingabefelder `--text-muted` |
| `--neutral` | `#94a3b8` | neutrales Grau, Basis für Ränder, Hover und graue Flächen (`color-mix`) |
| `--backdrop` | dunkel 72 % | abgedunkelter Hintergrund hinter Dialogen |
| `--shine` | `#ffffff` | Glanzlichter, Weiß auf Farbe |
| `--paper-line` / `--paper-margin` | braun / rot, transparent | Heftlinien und Randlinie des Seitenhintergrunds |
| `--ink` | `#1a1310` | Tinte: Handschrift-Titel, Konturen der Holzschilder |
| `--wood-…` | beige | Holzschilder Zurück-Pfeil und Home (`face`, `edge`, `grain`, `line`) |
| `--text` | `#2c3440` | Fließtext |
| `--text-muted` | `#56637a` | Hinweise, Beschriftungen |
| `--text-strong` | `#1e293b` | Hervorhebungen, Formeln |
| `--on-accent` | `#0f172a` | Text auf farbigen Flächen |
| `--success` / `--danger` | hellgrün / hellrot | richtig / falsch als Fläche oder Linie |
| `--success-text` / `--danger-text` | `#065f46` / `#b91c1c` | richtig / falsch als Schrift |

Palette: `--blue`, `--cyan`, `--green`, `--amber`, `--yellow`, `--orange`, `--red`, `--purple`, `--indigo`. Die Palette ist hell: für Flächen, Streifen, Punkte und Icons.
Zu jeder Palettenfarbe gibt es eine dunkle Stufe für Schrift: `--blue-text`, `--cyan-text` … `--indigo-text` (auf Papier und Karten über 4,5:1). Schrift nie in der hellen Palettenfarbe.
Fächer: `--c-mathe` (blau), `--c-chemie` (gelb), `--c-deutsch` (rot), `--c-englisch` (grün), `--c-physik` (lila), jeweils mit `--c-…-text`.

Kontrast: Schrift mindestens 4,5:1 (ab 24 px oder 18,66 px fett 3:1), Ränder von Eingabefeldern 3:1.

Farben, die es als Token gibt, nie als Zahl schreiben, auch nicht in `color-mix()`: `color-mix(in srgb, var(--accent) 20%, var(--surface))`. Auch Variablen im Seiten-CSS verweisen auf Tokens, wenn der Wert gleich ist (z. B. `--c-halogen: var(--blue)`).

### Abstände (4-px-Raster)

`--sp-1` 4 · `--sp-2` 8 · `--sp-3` 12 · `--sp-4` 16 · `--sp-5` 20 · `--sp-6` 24 · `--sp-8` 32 · `--sp-10` 40 · `--sp-12` 48 · `--sp-16` 64 px

Faustregeln: innerhalb eines Bausteins `--sp-2` bis `--sp-4`, zwischen Bausteinen `--sp-4` bis `--sp-6`, zwischen Abschnitten `--sp-10`.

### Schrift

Schriftart `--font`: „Lern Sans“ = CMU Sans Serif aus `assets/fonts/cmu-sans-serif` (Computer Modern wie KaTeX, mit Umlauten; OFL). Formeln zeichnet KaTeX unverändert in seiner eigenen Schrift; auf Lochkarten nie Wörter in Formeln (dafür `cardText`), Rückfall Segoe UI / Systemschrift. Handschrift (Fachzettel, Hero, Schilder, Karteikasten) bleibt Kalam. Größen:

| Token | Größe | Verwendung |
|---|---|---|
| `--fs-xs` | 12 px | Eyebrow (Großbuchstaben-Label), Zähler |
| `--fs-sm` | 14 px | Hinweise, Bildunterschriften, Quiz-Rückmeldung |
| `--fs-md` | 16 px | Fließtext |
| `--fs-lg` | 18 px | Panel-Titel, hervorgehobener Text |
| `--fs-xl` | 20 px | Abschnittstitel |
| `--fs-2xl` | 24 px | Dialog- und Kartentitel, Quizfrage |
| `--fs-3xl` | 24–32 px | Seitentitel |
| `--fs-hero` | 32–56 px | Titel auf Übersichtsseiten |

Schriftgrößen in Bausteinen immer aus dieser Skala, nicht als `rem`/`px` dazwischen (Ausnahmen: Zeichnungen und SVG-Beschriftungen, große Zeichen wie ✕). Größe relativ zum Text drumherum (`em`) ist erlaubt.

Zeilenhöhe: `--lh-normal` (1.5) für UI, `--lh-relaxed` (1.65) für Erklärtexte.

### Maße und Handy

- Feste Maße, die mehrfach vorkommen oder auf dem Handy anders sein müssen, stehen als Variable: global in `base.css` (`--content-max`, `--text-measure`, `--sidebar-w` …), sonst oben im Baustein oder Paket (`--fenster-breite`, `--spiel-hoehe`, `--sb-band-oben`, `--ps-kachel` …). Fürs Handy wird die Variable umgestellt, nicht die Regel wiederholt.
- Abgeleitete Maße mit `calc()` aus der Variable bilden (z. B. Gestell = Bandoberkante + Bandhöhe), damit eine Änderung alles mitnimmt.
- Grenzen: **Handy bis 600 px** (`max-width: 600px`, in JS dieselbe Zahl), Seitenleiste zu unter 900 px, Tablet 601–1180 px nur für Seitenraster. Dazu **niedrige Handys** `(max-width: 600px) and (max-height: 760px)`: kleine Handys und jedes Handy mit eingeblendeten Browserleisten; dort nur Abstände und Größen enger, Aufbau gleich. Geprüft wird bei 390 × 844, 375 × 667 und 360 × 640. Keine weiteren Grenzen erfinden; Ausnahme ist der Erklär-Player mit seinen gezeichneten Bühnen.
- Nur-PC-Regeln stehen in `@media not (max-width: 600px)`, damit das Handy sie nicht wieder überschreiben muss.

### Formen, Schatten, Ebenen

Muster: `--karo` (Karo-Papier, 14-px-Kästchen; einzeln `--karo-quer`/`--karo-laengs`). Rahmen von Bedienelementen: `--line-control`.

Radien: `--r-sm` 8 · `--r-md` 12 (Knöpfe, Karten) · `--r-lg` 16 · `--r-xl` 20 (Dialoge) · `--r-2xl` 24 (große Auswahl-Karten) · `--r-pill`.
Schatten: `--shadow-sm` (aufliegendes Papier: Karten, Postits), `--shadow-md` (angehoben: Hover, Tooltip, schwebende Leisten), `--shadow-lg` (Dialoge), `--shadow-inset` (vertiefte Spielflächen). Farbige Leuchteffekte mit `color-mix()` aus `--accent` sind erlaubt.
Ebenen (`z-index`): `--z-raised` 2 · `--z-back` 5 · `--z-sidebar` 8 (auch Ansichten auf dem Handy) · `--z-float` 9 (Maskottchen, Banner) · `--z-leiste` 10 (untere Leiste auf dem Handy: das Maskottchen schaut dahinter hervor) · `--z-overlay` 11 · `--z-tooltip` 20 (auch die Rückfrage von unten). Keine anderen Zahlen verwenden; innerhalb eines Spiels sind kleine Zahlen für die eigene Bühne erlaubt.

## 5. Akzentfarbe

Jeder farbige Baustein liest **nur `--accent`** (Flächen, Streifen, Ränder) und **`--accent-text`** (Schrift). Beide werden immer zusammen gesetzt, am Baustein oder an einem Eltern-Element:

- Klasse: `accent-blue`, `accent-cyan`, `accent-green`, `accent-amber`, `accent-yellow`, `accent-orange`, `accent-red`, `accent-purple`, `accent-indigo`, `accent-mathe`, `accent-chemie`, `accent-deutsch`, `accent-englisch`, `accent-physik`
- aus JS: `setAccent(el, "blue")` aus `js/core/dom.js` (nimmt auch `"var(--blue)"`), nie `--accent` allein setzen und nie einen Hex-Wert
- im Periodensystem: `data-cat="halogen"` setzt `--accent` und `--accent-text` auf die Stoffgruppen-Farbe

Mathe-Abschnitte haben feste Farben: Rechenregeln blau, Brüche grün, Potenzen amber, Wurzeln lila, binomische Formeln rot.

## 6. Bausteine

Namen folgen BEM: `block`, `block__teil`, `block--variante`. Zustände per Modifier (`qz-opt--ok`) oder `[hidden]`.

| Baustein | Markup (Kurzform) | Hinweise |
|---|---|---|
| Zurück | `<a class="back" href="…">&#8592; Zurück</a>` | immer erstes Element im `body` |
| Kopf | `.topbar` > `.topbar__title`, optional `.topbar__hint` | Übersichtsseiten: `.hero` > `.hero__title` + `.hero__subtitle` |
| Auswahl-Karte | gebaut von `choiceCardHtml` (`js/page/cards.js`): Startseite `.stack.accent-…` > 2 × `.stack__sheet` + `a.choice.choice--postit` (Post-it-Stapel, fächert beim Hover auf); Fachseite `a.choice.choice--card.accent-<fach>` (karierte Karteikarte in Fachfarbe). Inhalt: `.choice__icon`, `.choice__title`, `.choice__text`, `.badge` | Schräglage `--r` reihum je Zettel; Entwurf: `.badge` „Entwurf“ (nur Lehrer-Profil) |
| Knopf | `.btn` (Kontur), `.btn--primary` (30 % `--accent`, Schrift `--accent-text`), `.btn--block`, `.btn--sm` | gilt auch für `<a>`. Pro Bereich höchstens **ein** `.btn--primary` |
| Knopfgruppen | `.btn-row` (nebeneinander), `.btn-stack` (untereinander) | |
| Schritt-für-Schritt-Knopf | `explainKnopf(id, t)` aus `js/core/explain-knopf.js` → `button.sfs-knopf[data-explain]` > `.sfs-punkt` (runder Play-Punkt) + `.sfs-knopf__text` („Schritt für Schritt“, darunter klein „Erklärung ansehen“) | ein Knopf je Karte, gefüllt wie `.btn--primary`; Lernkarten (`explainBtn`) und Periodensystem |
| Mehrere Erklärungen | `explainZeilen([{ id, label }])` → `ul.sfs-zeilen` > `button.sfs-zeile` (Thema links, Play-Punkt rechts) | dünner Rahmen `--neutral`, die ganze Zeile ist der Knopf; Lernkarten mit `explains: [{ label, explainBtn }]` (z. B. Brüche) |
| Seitenleiste | `aside.sidebar#sidebar` > `button.sidebar__toggle#sidebarToggle` + `.sidebar__content` > `.panel` | Auf-/Zuklappen übernimmt `js/core/sidebar.js`. Unter 900 px startet sie zugeklappt |
| Panel | `.panel` > `.panel__title`, Knöpfe | |
| Wahl-Karte | `button.wahl` + eigene Klasse für den Inhalt (`.level-card`, `.qz-opt`) | Rahmen, Hover-Anheben und Trefferfläche kommen von `.wahl`; der Baustein setzt nur Innenabstand und Aufbau |
| Chip | `button.chip[aria-pressed]` | zum Antippen, an/aus (z. B. Themenwahl im Startschirm) |
| Marke | `.marke`, fett darin `<b>` in `--accent-text` | nur Anzeige, z. B. Wörter in der Auswertung, Beispiele auf dem Merkzettel |
| Lernkarten-Kasten | `.card-box` > `.card-box__cards` > `button.card-box__card` (+ `.card-box__front`), gebaut von `fillCardBox` | Farbe über `--accent` je Karte; Hover zieht die Karte heraus |
| Overlay + Dialog | `.overlay[hidden]` > `.dialog` (Standard 480 px / `--lg` 680 px). Eigene Breite: nur `--fenster-breite` setzen; schmaler als der Bildschirm wird das Fenster von allein | Dialog bekommt `role="dialog" aria-modal="true"` und einen Titel. Schließen per ✕, Klick daneben und Escape |
| Schließen | `button.close` oben rechts, auf farbigem Titel `.close--on-accent` | |
| Lernkarte, Lochkarte | `.dialog.bigcard` > `.bigcard__title` + `.bigcard__body.prose` (+ `.close`), gebaut von `createLernkarten` bzw. der Regelkarten-Engine | **immer `.dialog` (480 px, keine Größen-Klasse) und feste Höhe `calc(100vh - 2 * var(--sp-16))`, alle Fächer, keine andere Größe** (Desktop); auf dem Handy über den ganzen Schirm |
| Lern-Fenster (Quiz, Übungen) | `.dialog.lern-fenster` > `.lern-fenster__kopf` (Fortschritt/Zähler + `.close`) + `.lern-fenster__inhalt` (scrollt, Innenabstand `--lf-rand`) > Startschirm `.start` oder Blatt `.paper` | feste Größe 560 px breit, oben verankert; Gerüste in `html/vorlagen/` |
| Tooltip | `<span class="tip" data-tip="Erklärung">Begriff</span>` | rechts am Rand: `tip--end` |
| Fließtext | `.prose` | Absätze und Listen mit einheitlichen Abständen |
| Eyebrow | `<h3 class="eyebrow">Warum?</h3>` | kleine Großbuchstaben-Überschrift in Kästen |

**Erklärungen gehören zum Thema.** Eine ausführliche Erklärung ist ein großer Dialog auf der Seite ihres Themas, keine eigene Seite und keine eigene Karte auf der Übersicht. Andere Seiten verlinken per Anker darauf: `periodensystem.html#oktettregel` öffnet den Dialog direkt. Knöpfe auf derselben Seite nutzen `data-explain="…"`.

### Handy (bis 600 px)

Das Handy zeigt dieselben Bausteine, nur anders angeordnet. Am PC ändert sich dadurch nichts; Handy-Teile, die es am PC nicht gibt, sind dort `display: none`.

| Baustein | Markup / Klasse | Hinweise |
|---|---|---|
| Kopfzeile | `.thema-kopf` > `.nav-buttons` (Zurück, Haus) + `.topbar` | bleibt oben stehen; Titel höchstens zwei Zeilen; am PC `display: contents` |
| Untere Leiste | `.leiste` > `button.leiste__tab[data-ansicht]`, gebaut von `baueLeiste` (`js/page/leiste.js`) | erster Eintrag ist die Seite selbst („Wissen“, im Periodensystem „PSE“), dann je Panel mit `data-baustein` einer (Name aus dem Panel-Titel oder `data-kurz`) |
| Ansicht | `.overlay.overlay--ansicht` (setzt die Leiste) oder `.overlay--ansicht-fest` (fest im HTML) | Fenster ohne Rahmen zwischen Kopf und Leiste; das `×` entfällt, Wechsel über die Leiste |
| Titelzeile einer Ansicht | Name mit Icon links, rechts `.kopf-link` | `.kopf-link`: unterstrichener Text-Knopf („Beenden“, „Alle Spiele“) – überall derselbe |
| Fortschritt | `.lern-punkte` > `.lern-punkt` (`--ok`, `--no`, `--jetzt`) | offene Punkte über `--punkt-offen` |
| Rückfrage | `.lern-rueckfrage` (von unten), gebaut von `lernRunde` (`js/core/lernrunde.js`) | vor dem Beenden einer laufenden Runde; Farbe wie das Fenster |
| Runder Knopf | `.lern-rund`, Symbol über `--ico` (`--ico-weiter`, `--ico-zurueck`, `--ico-fertig`), Größe `--rund`, `--rund-symbol` | „Weiter“ im Quiz, ‹ › ✓ im Lösungsweg; Symbol ist eine Maske in Textfarbe |
| Großer Knopf | `.lern-knopf` (`--haupt` in Akzentfarbe) | über die ganze Breite, z. B. „Beenden“ auf dem Ergebnis |
| Hinweis auf der Seite | `p.seiten-hinweis` („👉 … antippen …“) | grau und zentriert, nur auf dem Handy; am PC steht derselbe Text als `.topbar__hint` neben dem Titel. Einmal pro Seite, nicht pro Kapitel (Periodensystem, Lochkarten über `HINWEIS` der Engine) |
| Maskottchen im Inhalt | Container mit `.maskottchen-ecke` | sitzt unten rechts wie das Tipp-Maskottchen, Blase geht darüber auf |

Regeln: Daumen-Ziele mindestens 44 px hoch (Text-Links wie `.kopf-link` 40 px); kein Hover-Effekt; was auf dem Handy nicht passt, scrollt im Inhalt, nie die ganze Seite unter der Leiste. Feedback nur dort, wo es auch am PC eins gibt (z. B. im Quiz nur ✓/✗ an den Antworten).

### Schritt-für-Schritt-Erklärungen (Erklär-Player)

- **Player:** `js/engine/explainer.js` + `css/engine/explainer.css` (Dialog, Navigation, Erzähler-Hamster, Deep-Links). Der Player legt `#explOverlay` selbst an. Welche Erklärungen eine Seite lädt, steht im Katalog (`explain: [...]`).
- **Eine Erklärung = eine Datei** in `js/explain/<id>.js`, die sich mit `register(id, { accent, next, werkzeug, prepare, scenes: [{ run }] })` anmeldet. Alle Texte (Titel, Szenen, Beschriftungen) stehen in `i18n/<sprache>.json` unter `<fach>.erklaerung.<id>.…`; `data/explain/<id>.json` verweist nur darauf, im Code nur `D.t("key")`. `accent` färbt den Dialog. `werkzeug` erweitert den Werkzeugkasten, z. B. `chemieWerkzeug` aus `js/chemie/zeichnen.js` (Schalenmodell, Lewis, Mini-Periodensystem). `next` verweist auf die nächste Erklärung im Lernweg (am Ende erscheint „Weiter mit …“).
- **Dialogbreite:** 900 px. Erklärungen mit kleinen Beschriftungen setzen `breit: true` in `register` (Klasse `expl-dialog--breit`, 1180 px), zurzeit die vier aus Chemie.
- **Szene:** im Code `{ run: async function (D) { … } }`, in der Textdatei `{ title, text }`. `text` ist kurzes HTML (2–4 Absätze, Wichtiges in `<b>`, Merkhilfe als `<p class="hint">`). Schritte als Kärtchen: `<ol class="schritte schritte--karten"><li>…</li></ol>` (dünner Rahmen, runde Nummer, schwarze Schrift, keine Zahlen im Text); ein `<p class="hint">` danach wird ebenso eingerahmt und bekommt statt der Nummer ein „!“. Fett ohne Farbe mit `<strong>`, denn `<b>` ist im Text orange (`--mark`). `run` zeichnet in das SVG (`viewBox 0 0 600 340`) mit dem Werkzeugkasten `D`: `el`, `txt`, `tween`, `wait`, `fadeIn`, `makeAtom`/`buildAtom`/`showAll`/`markOuter` (Schalenmodell), `miniTable` (Mini-Periodensystem, beides aus `chemieWerkzeug` mit `mark(fn, "row"|"col"|"on"|"hot"|"dim")`), `sparkle`, `cheer`/`calm` (Hamster), `t` (Beschriftungen aus `labels`).
- Alle Animationen über `D.tween`/`D.wait`, damit der Player sie beim Blättern abbrechen kann.
- **Handy-Fassung im Hochformat:** jede Erklärung hat zusätzlich `handy: { viewBox: "0 0 260 270", scenes }` (gleich viele Szenen wie am PC). Auf dem Handy setzt der Player diese viewBox und die Klasse `expl-stage--hoch`; durch die schmale Bühne erscheint die Schrift ohne eigene Größen etwa 16 px groß. Die Szenen werden einmal geschrieben (`szenen(M)`), Lage und Größe kommen aus einem **Maßblatt** je Bühne (`PC` mit den bisherigen Werten, `HANDY`). Regeln: Schrift nie verkleinern, stattdessen umstellen (untereinander statt nebeneinander, Beschriftung unter statt neben das Bild, lange Sätze zweizeilig); Zeichnungen dürfen kleiner werden (z. B. Atome verkleinert, Name in voller Größe). Größen, die nur die Handy-Bühne braucht, stehen in `explainer.css` unter `.expl-stage.expl-stage--hoch …` (Rechnung 20 px, Formel 18 px, Strahlen dünner). Der PC bleibt pixelgleich.
- **Beschriftungen auf der PC-Bühne** (`.note`, `.count`, `.formula-tag`, `.col-head`, Uhr/Strecke): schwarz und 20 px. Ausgenommen: farbige Beschriftungen mit Bedeutung (behalten ihre Farbe), Flächentexte `.area-text`, `breit`-Erklärungen (Chemie) und die Handy-Bühne.
- **Brüche** (`js/explain/bruch-rechnung.js`): Rechnungen als Zeilen aus `br(zähler, nenner)`, ausgerichtet am ersten „=“. Ab Zeile 2 ist alles grau (`.aus`), nur was gerade wichtig ist, ist farbig: grün Zähler, lila Nenner/Hauptnenner, blau Erweitern/Kürzen, gelb Kehrwert bzw. „irgendein“ Wert, rot Klammer. Nie lila und blau im selben Bruch. Dieselbe Farbe für das Wort im Text (`<b class="st-…">`).
- Die Klassen `.note`/`.count`/`.sym` setzen `text-anchor` per CSS. Andere Ausrichtung über `.text-start`/`.text-end`, nicht per Attribut.
- **Keine Farben im Zeichencode.** Füllungen und Linien kommen aus Klassen in `explainer.css` (`.frame`, `.guide`, `.area-a2`, `.magnet`, `.plate`, …), Farben als Variablen oben im `.expl-dialog`-Block. Atome färbt `makeAtom(x, y, { tone })`: `tone` ist eine Stoffgruppe (`alkali`, `halogen`, …) oder `green`/`rose`/`purple`/`blue` und wird zur Klasse `tone-…`. Zur Laufzeit berechnete Schriftgrößen: `--fs` bei `.num-step`/`.num-result`, sonst das Attribut `font-size` (nur bei Klassen ohne eigene CSS-Größe, z. B. `.lsym`).
- Lernweg auf der Periodensystem-Seite: Stoffgruppen → Periodensystem lesen → Lewis-Schreibweise → Oktettregel.

**Nicht erlaubt:** Inline-`style` außer `--accent`/`--accent-text` (über `setAccent`) und Werten, die JS zur Laufzeit berechnet (Grid-Positionen, Spiel-Positionen, Animationsdauer); für Palettenfarben lieber die Klasse `accent-…` · neue Knopf-Varianten im Seiten-CSS · `!important` (außer `[hidden]` und reduzierte Bewegung) · eigene `@keyframes` für Dialoge.

### Sprach-Themen: Text-Modus der `regelkarten`-Engine

Deutsch/Englisch-Grammatikthemen sind **Regelkarten ohne Formeln** — dieselbe `regelkarten`-Engine wie Mathe, **keine eigene Engine**. Eine Section schaltet mit `"text": true` auf den Text-Modus:

- **Formel-Modus** (Default, Mathe): `rule.card`/`formula`/`examples` über KaTeX, Detail-Dialog `bigcard`.
- **Text-Modus** (`section.text: true`, Sprachen): reiner Text/HTML (`<b>`), kein KaTeX. Vorderseite `label` + Beispielwort (`word`) + Kurzbegriff (`rule`); derselbe Detail-Dialog wie im Formel-Modus (`.bigcard`, Kästen `.rule-detail__box`, Merksatz `.rule-detail__words`) mit Merksatz (`merksatz`) und Beispielen (`examples: [{word,note}]`). Eigene Klassen (`rk-…`) nur für das, was es im Formel-Modus nicht gibt (Wort-Chips, Legende, Beispielliste).
- **Satzbeispiel-Karte** (`art: "satz"`): vorne nur Kurztext, im Dialog der Satz groß (mehrfarbige Chips — einzige Stelle mit Farbe pro Wort) + Legende.
- **Eine Akzentfarbe pro Section** (`accent-<color>` am `rule-section`), wie Mathe. „Wortarten" ist eine Section; weitere (Satzglieder, Fälle …) sind **weitere Sektionen im selben Content**, keine neue Engine.

Content: `data/content/<fach>/<stufe>/<thema>/regelkarten.json` (Texte als `i18n:`-Schlüssel):

```
{ "sections": [ { "id", "title", "accent", "text"?,
    "rules": [
      { "art", "label", "word", "rule", "merksatz",
        "examples": [ { "word", "note" } ] },
      { "art": "satz", "label", "rule",
        "words": [ { "w", "color" } ], "legend": [ { "label", "color" } ] }
    ] } ] }
```

`thema.js` zieht die Topic-Sektionen generisch aus dem `main`-Slot-Content (kein Engine-Hardcoding). Text-Klassen (`rk-*`) stehen in `regelkarten.css`. Neuer i18n-Key nur `regelkarten.colors` (Satz-Legende); `examples` sind dieselben wie Mathe.

## 7. Mathe-Formeln (KaTeX)

Alle mathematischen Ausdrücke werden mit KaTeX gesetzt, über die Helfer in `js/core/math.js`:

| Helfer | Ergebnis | Wofür |
|---|---|---|
| `MathTex.tex(src, true)` | eigene Zeile, zentriert (Display-Modus) | Hauptformel einer Regel (`.math-block`), Herleitungen |
| `MathTex.big(src)` | in der Zeile, aber volle Größe (`\displaystyle`) | Regelkarten, Beispielzeilen, Lernkarten |
| `MathTex.html(text)` | Text mit `$…$`-Formeln | Erklärtexte. `$…$` bleibt klein und passt in die Zeile |
| `MathTex.html(text, true)` | wie oben, Formeln in voller Größe | Quizfragen und -antworten |

### Schreibregeln

- **Malpunkt** `\cdot`, nie `*` oder `×`. **Geteilt** steht in den Daten immer als `\div`; das Makro aus `math.js` setzt es je Sprache (`mathe.formel.geteilt`: Deutsch `12 : 4`, Englisch `12 ÷ 4`). Kein `:` und kein `÷` direkt in den Daten.
- **Minus** in Formeln einfach `-` (KaTeX setzt das echte Minuszeichen).
- **Brüche** immer `\frac{a}{b}`. Die Größe bestimmt der Helfer, also kein `\dfrac` in den Daten.
- **Dezimalzahlen** `0\komma5`; das Makro setzt je Sprache `0{,}5` bzw. `0.5` (`mathe.formel.komma`). Tausender: `100\,000`.
- **Wörter in Formeln** nie direkt (weder nackt noch in `\text{…}`), sondern als `\htmlData{i18n=<schlüssel>}{}`; das Wort steht in `i18n/` (siehe 10a). `\text{…}` nur für Zeichen ohne Sprache.
- **kgV und ggT** in Formeln als `\kgV(3, 6)` und `\ggT(12, 18)` (Makros aus `math.js`, Englisch LCM/HCF). Alleinstehend im Fließtext normal schreiben: „kgV“.
- **Klammern um hohe Ausdrücke** mit `\left( … \right)`.
- **Herleitungen** über mehrere Zeilen mit `\begin{aligned} … &= … \\ &= … \end{aligned}`.
- **Fragezeichen** im Quiz: `= {?}`.
- **Mehrere Formeln untereinander** als `<ul class="math-lines">`, nie mit `<br>` oder `line-height`-Tricks.
- Kein Mischen von HTML und Formelteilen wie `frac(1,3) + "+" + frac(1,6)`: Ein Ausdruck ist **ein** TeX-String.
- In JS-Strings jeden Backslash verdoppeln: `"\\frac{1}{2}"`.
- **Bedingungen** gehören zur Regel: Wo durch etwas geteilt oder eine Wurzel gezogen wird, steht die Bedingung dabei (`für $a \neq 0$`, `für $a \geq 0$`).

### Lesbarkeit von Formeln

- Hochzahlen und Indizes setzt `base.css` auf 80 % statt KaTeX-üblicher 70 %. Brüche im Exponenten und der Wurzelexponent stehen auf rund 70 % statt 50 %. Diese Regeln nicht entfernen, die KaTeX-Standardgrößen sind auf dunklem Grund zu klein.
- Formeln, die man lesen und vergleichen muss (Beispiele, Lernkarten, Quiz-Antworten, Hinweise), stehen eine Stufe größer (`.math-lines`). Ziel: Hochzahlen mindestens 14 px.
- In Tabellen (`array`) Brüche mit `\dfrac` schreiben, sonst werden Zähler und Nenner winzig.
- Achtung: KaTeX ab 0.19 benennt seine Klassen mit Präfix (`katex-sizing`, `katex-root`, `katex-base`). CSS, das KaTeX-Interna anspricht, muss diese Namen verwenden.

### Aufbau einer Regel-Erklärung

**Ziel für jede Lochkarte: Bild → Merksatz → Beispiel. Mehr nicht.** Typische Fehler stehen nicht auf den Lochkarten (sie werden später Fallen im Quiz; der Test verbietet `mistake`/`mistakes`). Bilder entstehen gemeinsam mit dem Nutzer, Karte für Karte. Bis dahin hat der Formel-Modus noch diese Reihenfolge (Felder siehe `docs/architektur.md`, Typ `regelkarten`):

1. **Formel** als großer Block, darunter die **Bedingung**
2. **In Worten**: die Regel in einem einfachen Satz (Pflicht)
3. optional **Schritte** (nummeriert)
4. **Warum?** bzw. **Wozu?** mit optionaler Herleitung. Erklärt den Grund, nicht nur das Vorgehen, am besten mit einem Bild aus dem Alltag oder einem Muster.
5. **Beispiele**: vom Einfachen zum Schweren, Zwischenschritte zeigen, Proben mit ✓

Begriffe werden beim ersten Auftreten erklärt (Basis, Exponent, Wurzelexponent, kgV, ggT, faktorisieren).

**Kurze Rückseite (Physik, Chemie, Mathe Grundlagen):** oben ein **Bild**, das den Grund zeigt (statt „Warum?“ als Text), dann Merksatz und Beispiel. Bilder: viewBox etwa 480 × 155, Schrift 22–24 (auf der Karte 110 px hoch, also gut 15 px), höchstens drei kurze Beschriftungen, Beispiele aus der Karte. Jedes Bild gibt es nur einmal: Jeder Text im SVG ist leer und trägt `data-i18n="<fach>.bild.<bild>.<n>"` (Wörter: `<fach>.bild.wort.<name>`, im Skript über `Z.wort(…)`), die Texte stehen nur in `i18n/<sprache>.json` (siehe 10a). Chemie- und Mathe-Bilder zeichnen `python3 tools/bilder/chemie.py` bzw. `mathe.py` mit dem gemeinsamen Werkzeugkasten `tools/bilder/zeichnen.py` (Palette mit fester Bedeutung, nie von Hand ändern): Schrift der Seite („Lern Sans“), Symbole mittig nach ihrer echten Tinte (Buchstaben auf der Höhe der Großbuchstaben, damit „Mg“ und „Na“ auf einer Linie stehen), Elektronenpunkte immer mit demselben Abstand zum Buchstabenrand (`PUNKT_ABSTAND`). Die Tinte misst `tools/bilder/schrift.mjs` im Browser.

**Grundsatz für alle SVG-Bilder: Abstände konsistent.** Zwischen Teilen, die nebeneinander stehen (Zeichen, Symbole, Figuren), liegt überall derselbe Abstand. Er wird im Bild-Skript berechnet, nicht von Hand geschätzt (Beispiel: `zeile()` und `LUECKE` in `tools/bilder/mathe.py`). Was gewölbt oder schmal ist (Klammer, Doppelpunkt), wird so gesetzt, dass der Abstand gleich **wirkt**. Mehrere Zeilen stehen genau untereinander. Vor dem Abgeben im Browser nachsehen, in jeder Sprache.

Ausnahme: Die Sprechblase des Tipp-Hamsters zeigt reinen Text. Dort sind Unicode-Zeichen erlaubt (`(a − b)²`).

## 8. Chemie-Notation

- Summenformeln und Ionen als Unicode-Text: H₂O, CO₂, Na⁺, Cl⁻, Mg²⁺. Sie stehen oft in SVG-Grafiken, wo KaTeX nicht hinkommt.
- Elementsymbole immer mit großem Anfangsbuchstaben, Elementnamen auf Deutsch („Natrium“, „Chlor“).
- Bindungsstriche in Text: Cl–Cl (Halbgeviertstrich), O=O, N≡N.
- Farben der Stoffgruppen nur über `data-cat` und die Variablen `--c-alkali` … in `periodensystem.css`.

## 9. Maskottchen

Zwei animierte SVG-Figuren mit derselben Schnittstelle: der Hamster in `lib/hamster/` (unverändert, Änderungen passieren im Modul-Projekt) und die Katze Nacho in `lib/nacho/` (gleiche Engine, eigene Figur mit Schwanz; Vorschau: `lib/nacho/dev/animationen.html`). Welche Figur erscheint, bestimmt `maskottchen.typ` im Profil; `js/core/mascot.js` lädt sie bei Bedarf. Generierte Bilder dienen nur als Vorlage, nie als Grafik.

- **Tipp-Hamster** auf jeder Lernseite: Typ `tipps` im Katalog (`tipps.json`, Texte in `i18n/`), eigene Seiten rufen `session.mascot.showTips(…)`. Name aus dem Profil. 4–7 kurze Tipps zum Thema, in Du-Form, je höchstens zwei Sätze. Die Begrüßung kommt automatisch einmal pro Sitzung.
- **Ergebnis** nach jedem Quiz: `session.mascot.showResult(container, punkte, gesamt)`. Die Stimmung richtet sich nach dem Prozentwert (ab 80 % „Super“, ab 50 % „Schon gut“).
- **Erzähler** in Schritt-für-Schritt-Erklärungen: übernimmt der Erklär-Player automatisch (`D.cheer()` für einen Freudensprung).
- Größen und Ebene kommen aus `base.css`: `--mascot-size`, `--mascot-tip-size`, `--mascot-z`; die Schriftfarbe `--mascot-label-color` aus `theme.css`. Sie gelten für jedes Maskottchen; wer eine Größe ändern will, setzt nur `--mascot-size` am Container (der Hamster bekommt sie in `base.css` auf seine eigenen `--hamster-…`-Variablen übertragen).
- Scroll-Seiten haben unten genug Abstand (`page--scroll`), damit der Hamster keinen Inhalt dauerhaft verdeckt.
- **Handy:** Das Maskottchen sitzt immer unten rechts (über der Leiste, ein Stück dahinter), auch im Inhalt eines Spiels (`.maskottchen-ecke`). Beim Sprechen springt es hoch, die Blase geht darüber auf und darf dabei kurz etwas überdecken. Während Quiz, Übungen oder einem Spiel macht das Tipp-Maskottchen Pause.

## 10. Texte

- Sprache Deutsch, **Du-Form**, kurze Sätze, ein Gedanke pro Satz.
- Anführungszeichen „so“, Auslassung …, Pfeil →, Gedankenstriche sparsam.
- Knöpfe nennen die Handlung: „Quiz starten“, „Weiter“, „Nochmal“, „Schritt für Schritt erklärt“.
- Quiz-Rückmeldung: „Richtig! …“ bzw. „Richtig wäre …“ plus eine Erklärung in einem Satz.
- **Quiz-Hinweise: zeigen statt erklären.** `hint` ist die Regel als Überschrift in wenigen Worten („Gleiche Basis: Exponenten addieren.“). `hintShow` zeigt sie als Formel, **bevorzugt mit Variablen** ($a^m \cdot a^n = a^{m+n}$). Zahlenbeispiele nur, wo es mit Variablen nicht geht. Den entscheidenden Teil mit `\hl{…}` gelb hervorheben. Kein Fließtext, kein Ergebnis der eigentlichen Frage.
- **Hinweis = Lösungsweg der Aufgabe.** Soll eine Aufgabe mit einer bestimmten Regel gelöst werden (z. B. binomische Formel), zeigt der Hinweis genau diese Regel, keinen anderen Weg. Bei binomischen Formeln: die Formel plus was $a$ und $b$ hier sind. Fragt die Aufgabe nach der Formel selbst, zeigt der Hinweis sie mit einer Lücke (`\hl{?}`).

### 10a. Sprachen: alle Texte zentral in `i18n/`

**Jeder Text der Seite steht genau einmal je Sprache, in `i18n/de.json` bzw. `i18n/en.json`.** Wer `de.json` übersetzt, hat die ganze Seite übersetzt, ohne eine andere Datei anzufassen. Das gilt für alles: Oberfläche, Katalog, Lochkarten, Lernkarten, Quiz, Übungen, Tipps, Spiele, Erklärungen („Schritt für Schritt“), Bildtexte, Elementnamen.

- **Keine Sprachkopien.** Es gibt keine `*.de.json`/`*.en.json` und keine `.de.svg`/`.en.svg`. Jede Daten-Datei und jedes Bild gibt es einmal, sprachneutral.
- **Daten verweisen nur.** Wo in einer Daten-Datei Text steht, steht `"i18n:<schlüssel>"`.
- **Lesbare Schlüssel** mit Fach und Thema: `<fach>.<thema>.<bereich>.<eintrag>.<feld>`, z. B. `mathe.grundlagen.lochkarte.punkt-vor-strich.merksatz`. Bereiche: `lochkarte`, `lernkarte`, `quiz`, `uebung`, `tipp`, `spiel`, `text`. Was mehrere Themen teilen, hängt am Fach: `<fach>.erklaerung.<id>.…`, `<fach>.bild.<bild>.<n>`, `chemie.element.<Symbol>`.
- **Bilder (SVG):** ein Bild für alle Sprachen. Jeder `<text>` ist **leer** und trägt `data-i18n="<fach>.bild.…"`; das Wort setzt die Seite ein. Nie ein Wort direkt ins SVG schreiben.
- **HTML (Vorlagen, Spiele, eigene Seiten):** `data-i18n="schlüssel"`, `data-i18n-html` (mit Markup), `data-i18n-attr="aria-label:key"`.
- **Formeln werden nicht übersetzt.** Eine Formel gilt für alle Sprachen. Nur die Schreibweise wechselt über Makros (`\komma`, `\div`, `\kgV`, `\ggT`, siehe Abschnitt 7). Steht ein **Wort in einer Formel**, dann als `\htmlData{i18n=<schlüssel>}{}`, das Wort selbst in `i18n/` (Schlüssel `….formel.wort-<n>`).
- **Neue Texte** zuerst in `i18n/de.json` eintragen, dann in `i18n/en.json`. Fehlt ein englischer Inhaltstext, zeigt die Seite den deutschen. Oberflächentexte braucht jede Sprache vollständig.
- `npm test` prüft: keine Sprachkopien, jeder benutzte Schlüssel existiert, kein Inhaltsschlüssel ist ungenutzt, SVG-Texte sind leer, Platzhalter `{name}` gleich in jeder Sprache.

## 11. Barrierefreiheit

- Alles Klickbare ist ein `<button>` oder `<a>`, nie ein `<div>` mit Klick-Handler.
- Sichtbarer Fokus kommt global aus `:focus-visible`. Nicht entfernen.
- Dialoge: Fokus beim Öffnen auf ✕ oder die erste Antwort, Escape schließt.
- Farbe nie als einzige Information: Richtig und falsch haben zusätzlich Text („Richtig!“, ✓/✗).
- `prefers-reduced-motion` schaltet Animationen ab (global in `base.css`, der Hamster zeigt dann Standbilder).

## 12. Checkliste für ein neues Thema

1. Modul in `data/catalog.json` eintragen: `id` = `<fach>-<stufe>-<thema>`, `typen` mit Slot, `sprachen`, neu angelegt mit `"draft": true`. Ein Entwurf darf noch ohne Inhaltsdateien sein und schon in Schüler-Profilen stehen; Schüler sehen ihn erst, wenn `draft` weg ist.
2. Inhalte nach `data/content/<fach>/<stufe>/<thema>/<typ>.json` (Schemas in `docs/architektur.md`), jeder Text als `"i18n:<schlüssel>"`. Die Texte selbst in `i18n/de.json` und `i18n/en.json` (siehe 10a).
3. Passt keine Engine: neue Engine in `js/engine/` mit `mount(slot, data, ctx)`, eigener CSS-Datei und ihrem Gerüst als `<template>` in `html/vorlagen/` (`VORLAGEN` exportieren), oder eine eigene Seite (Typ `custom`, Vorlage Abschnitt 3).
4. Nur Bausteine aus `base.css` (und den gemeinsamen Dateien) verwenden, Farben nur aus `theme.css`. Formeln nach Abschnitt 7, Chemie nach Abschnitt 8.
5. Tipp-Hamster mit Tipps zum Thema, Ergebnis-Hamster am Quiz-Ende.
6. Prüfen: `npm test`, dann per `npm run serve` mit dem Lehrer-Profil öffnen, Konsole ohne Fehler, Breite 390 px und 1366 px, alle Dialoge mit Escape schließbar.
7. Fertig: alle Inhaltsdateien da, `draft` entfernen und das Modul in die Profile der Schüler eintragen (falls noch nicht geschehen).
