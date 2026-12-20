---
name: NubNub
description: Lernplattform für Schüler mit Lernkarten, Übungen und Quiz
# Werte aus app/css/theme.css (colors) und app/css/base.css (typography, rounded, spacing). Schlüssel = Name der CSS-Variable ohne "--".
# Wer dort etwas ändert, zieht es hier im selben Commit nach. app/tests/design/design-head.test.js prüft das.
colors:
  bg: "#e8e1d3"
  surface: "#fdfaf4"
  surface-sunken: "rgba(120, 100, 70, 0.10)"
  neutral: "#94a3b8"
  backdrop: "rgba(15, 23, 42, 0.72)"
  backdrop-soft: "rgba(20, 15, 10, 0.4)"
  shine: "#ffffff"
  paper-line: "rgba(180, 160, 120, 0.15)"
  paper-margin: "rgba(220, 100, 80, 0.2)"
  text: "#2c3440"
  text-muted: "#56637a"
  text-strong: "#1e293b"
  on-accent: "#0f172a"
  ink: "#1a1310"
  wood-face: "#e5ddd1"
  wood-edge: "#b8b0a2"
  wood-grain: "#d7cfc2"
  wood-line: "#c7beb0"
  brass: "#e4d3a6"
  brass-dark: "#b8964a"
  card-rule: "rgba(96, 165, 250, 0.30)"
  card-grid: "rgba(96, 165, 250, 0.18)"
  blue: "#60a5fa"
  cyan: "#22d3ee"
  green: "#10b981"
  amber: "#f59e0b"
  yellow: "#fbbf24"
  orange: "#fb923c"
  red: "#f87171"
  purple: "#c084fc"
  indigo: "#6366f1"
  blue-text: "#1d4ed8"
  cyan-text: "#155e75"
  green-text: "#065f46"
  amber-text: "#92400e"
  yellow-text: "#854d0e"
  orange-text: "#9a3412"
  red-text: "#991b1b"
  purple-text: "#7e22ce"
  indigo-text: "#4338ca"
  success: "#6ee7b7"
  success-text: "#065f46"
  danger-text: "#b91c1c"
  paper: "#fffdf5"
  paper-red: "rgba(239, 68, 68, 0.5)"
  rule-card-fold: "#e8e3d8"
  rule-card-fold-shade: "#e6dfd3"
  black: "#000"
  draw-slate-50: "#f8fafc"
  draw-slate-200: "#e2e8f0"
  draw-slate-300: "#cbd5e1"
  draw-slate-500: "#64748b"
  draw-slate-600: "#475569"
  draw-slate-700: "#334155"
  draw-slate-800: "#1e293b"
  draw-slate-900: "#0f172a"
  draw-gray-400: "#9ca3af"
  draw-blue-200: "#bfdbfe"
  draw-blue-300: "#93c5fd"
  draw-blue-500: "#3b82f6"
  draw-blue-600: "#2563eb"
  draw-blue-800: "#1e40af"
  draw-blue-900: "#1e3a8a"
  draw-sky-100: "#e0f2fe"
  draw-sky-400: "#38bdf8"
  draw-cyan-50: "#ecfeff"
  draw-cyan-300: "#67e8f9"
  draw-cyan-700: "#0e7490"
  draw-green-400: "#4ade80"
  draw-green-600: "#16a34a"
  draw-green-vivid: "#03bc03"
  draw-yellow-200: "#fef08a"
  draw-yellow-300: "#fde047"
  draw-yellow-400: "#facc15"
  draw-yellow-500: "#eab308"
  draw-yellow-600: "#ca8a04"
  draw-yellow-700: "#a16207"
  draw-amber-200: "#fde68a"
  draw-amber-600: "#d97706"
  draw-amber-700: "#b45309"
  draw-mark: "#a14a07"
  draw-orange-500: "#f97316"
  draw-red-500: "#ef4444"
  draw-red-600: "#dc2626"
  draw-rose-400: "#fb7185"
  draw-pink-300: "#f9a8d4"
  draw-pink-700: "#be185d"
  draw-purple-600: "#9333ea"
  draw-wood-front: "#d6a26a"
  draw-wood-top: "#e8c094"
  draw-wood-side: "#b98048"
  draw-wood: "#c08a54"
  draw-earth-light: "#e7d9c3"
  draw-earth: "#d6c7ad"
  draw-earth-dark: "#a8916f"
  draw-plate: "#d4dae3"
  draw-plate-shine: "#eef2f7"
  draw-faded: "#56637a8c"
  c-metal: "#a3e635"
  c-metal-text: "#3f6212"
  c-metalloid: "#34d399"
  c-lanthanoid: "#f472b6"
  c-lanthanoid-text: "#9d174d"
  c-actinoid: "#e879f9"
  c-actinoid-text: "#86198f"
  c-main-group: "#075985"
  c-main-group-light: "#7dd3fc"
  c-sub-group-light: "#fcd34d"
  table-axis-text: "#4b5563"
typography:
  fs-xs:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.75rem"
  fs-sm:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.875rem"
  fs-md:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
  fs-lg:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.125rem"
  fs-xl:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.25rem"
  fs-2xl:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.5rem"
  fs-3xl:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.5rem, 3.5vw, 2rem)"
  fs-hero:
    fontFamily: "'Lern Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2rem, 6vw, 3.5rem)"
rounded:
  r-sm: "8px"
  r-md: "12px"
  r-lg: "16px"
  r-xl: "20px"
  r-2xl: "24px"
  r-pill: "999px"
spacing:
  sp-1: "4px"
  sp-2: "8px"
  sp-3: "12px"
  sp-4: "16px"
  sp-5: "20px"
  sp-6: "24px"
  sp-8: "32px"
  sp-10: "40px"
  sp-12: "48px"
  sp-16: "64px"
  sp-18: "72px"
---
# Design-Richtlinien – NUBNUB

Verbindliche Regeln für Aussehen, Aufbau, Abstände, Formeln und Texte. Dieses Dokument ist die **Orientierung**: Wer etwas baut oder ändert, richtet sich danach und passt es hier ein. Die Umsetzung steht in `css/theme.css` (Farben, Schatten), `css/base.css` (Schrift, Maße, gemeinsame Bausteine) und den Dateien der Bausteine. Widersprechen sich Dokument und Code, wird einer von beiden korrigiert, im selben Commit.

## Was lesen?

Dieser Kern gilt immer und wird immer zuerst gelesen. Die Bausteine stehen einzeln in `design/`; jede Datei nennt oben, was sie außerdem braucht.

| Aufgabe | Dateien (außer dem Kern) |
|---|---|
| Knopf, Auswahl, Chip, Tooltip, Dialog | `design/base-components.md` |
| Start- oder Fachseite, Willkommensseite ohne `id` | `design/start-and-subject-pages.md`, `design/mascot.md` |
| Themenseite: Kopf, Kapitel, Lochkarten, Seitenleiste, untere Leiste | `design/base-components.md`, `design/topic-page.md` |
| Lernkarten-Kasten, Karte im Dialog, Text-Modus, Lochkarten-Bilder | `design/base-components.md`, `design/cards.md` |
| Quiz | `design/base-components.md`, `design/learning-window.md`, `design/quiz.md` |
| Übung und Lösungsweg | `design/base-components.md`, `design/learning-window.md`, `design/steps.md`, `design/exercise.md` |
| Spiele-Auswahl und Spielrahmen | `design/base-components.md`, `design/games.md` |
| Probetest | `design/base-components.md`, `design/topic-page.md`, `design/learning-window.md`, `design/player.md`, `design/mock-test.md` |
| Periodensystem (Tafel, Element-Blatt, Bindungsfilm) | `design/base-components.md`, `design/topic-page.md`, `design/periodic-table.md` |
| Erklär-Player | `design/base-components.md`, `design/steps.md`, `design/player.md` |
| Maskottchen | `design/mascot.md` |
| Neues Thema | `design/new-topic.md` |
| Daten: Katalog, Profile, Inhalte, Texte; neues Thema | `design/data.md` |

## Grundsätze

1. **Einpassen statt anhängen.** Neues wird aus vorhandenen Tokens, Abstandsregeln und Bausteinen gebaut. Passt nichts, wird die Regel oder der Baustein für alle erweitert, nicht nur für das neue Teil. Nach jeder Änderung wird aufgeräumt: Was überflüssig oder doppelt wird, kommt raus, auch im Handy-CSS. Fürs Handy wird eine Variable umgestellt, kein Wert nachgeschoben.
2. **Layout nur aus Flex, Grid, `padding`, `margin` und `gap`.** Jeder Abstand ist ein Wert aus [Abstände nach Beziehung](#abstände). Nicht für Abstände: `line-height`, `min-height`, feste Höhen, `position`, `transform`, negative `margin`, Pseudo-Elemente als Platzhalter. Was aussieht wie ein Teil (Kopfband, Lochstreifen, Nummer, Linie), ist ein eigenes Element im Fluss. `position` nur für die Liste [Lage außerhalb des Flusses](#lage-außerhalb-des-flusses).
3. **Statisch, ohne Build-Schritt.** GitHub Pages, lokal `npm run serve` (Port 8087). `file://` geht nicht: Inhalte kommen per `fetch()`, Code ist in ES-Modulen. Keine npm-Abhängigkeiten.
4. **Eine Quelle für jedes Design-Mittel.** Farben und Schatten nur in `css/theme.css`; Tokens (Abstände, Schriftgrößen, Radien, Ebenen) in `css/base.css`. **Alle Werte der Variablen-Tabellen stehen in einer Werte-Datei je Design-Datei** (`css/values/<design-file>.css`, z. B. `design/quiz.md` → `css/values/quiz.css`); die übrigen CSS-Dateien enthalten nur Regeln, die Variablen lesen, und keine Zahl, Länge oder Farbe, die Gestaltung trägt ([Variablen-Tabellen](#variablen-tabellen)). **Ausnahme CSS-Mechanik:** direkt in der Regel stehen `0` (jede Einheit), `100%`, `auto`, `none`, `1fr`, `inherit`, `currentColor`; Flex-Kurzformen aus 0 und 1 und `order` −1/0/1; `50%` als Radius eines Kreises; `grid-area: 1 / 1` zum Stapeln; Zustände (`display: none`, `visibility: hidden`, `opacity` 0/1, `pointer-events`); Barrierefreiheits-Technik (sr-only: `1px`, `inset(50%)`; reduzierte Bewegung `0.01ms`); ±1px als Ausgleich für Rahmen. Probe: Würde man den Wert aus gestalterischen Gründen je anders wählen? Dann gehört er in die Werte-Datei (Längen ≠ 0, Farben, Dauern, Gewichte, Größen, Deckkraft zwischen 0 und 1). Wechselt ein Wert zwischen PC und Handy, ist er immer eine Variable der Werte-Datei (Layout-Wechsel), auch wenn beide Werte neutral sind. Zustände sind Klassen oder Attribute (`[hidden]`), keine Variablen. Kein `!important` (außer `[hidden]` und reduzierter Bewegung), keine ID-Selektoren.
5. **Eigene Farbwerte** (Hex) außerhalb von `css/theme.css` nur in: Spielen (`lib/games/<id>/`) und den Maskottchen-Modulen (`lib/`), jeweils als Variablen oben in der Datei. Gibt es den Wert als Token, verweist die Variable darauf. Die Farben der Bühnen (`--draw-…`) und der Stoffgruppen (`--c-alkali` …) sind Tokens in `css/theme.css` ([Bühne: Farben, Werte, Regeln](design/player.md#bühne-farben-werte-regeln-cssengineexplainercss)).
6. **Gezeichnete Teile sind fertige Bausteine** (Liste: [Fertige Bausteine](#fertige-bausteine)): Sie werden eingebunden, nicht nachgebaut.
7. **Inhalt getrennt von Logik.** Aufbau, Formeln und Fragen als JSON in `data/content/`, **alle Texte in `i18n/`** ([Texte und Sprachen](#texte-und-sprachen)), Verhalten in `js/`. Was es gibt und wer es sieht: `data/catalog.json` und `profiles/` (siehe [design/data.md](design/data.md#katalog)). Woher ein Baustein seine Inhalte holt, steht in der Zeile **Inhalte** oben in seiner Datei in `design/`. Ausnahmen mit Inhalt im Code: Bühnen des Players (`js/explain/`) und Spiele (`lib/games/<id>/`); Lochkarten-Bilder sind SVG in `assets/images/`.
8. **Formeln immer mit KaTeX**, in allen Fächern: Rechnungen, Größen und Einheiten in Physik, Summenformeln, Ionen und Reaktionsgleichungen in Chemie, auch einfache wie MgCl₂ ([Formeln](#formeln-katex)). Unicode-Formeln nur in Bildern (SVG) und in der Sprechblase des Maskottchens.
9. **Helles Papier-Design:** Papiergrund mit Heftlinien, darauf Karten, Zettel und Blätter aus Papier und Holz. Ruhige Flächen, eine Akzentfarbe je Baustein (Ausnahmen: [Akzentfarbe](#akzentfarbe)).
10. **Code auf Englisch, nach Programmier-Standard.** Datei- und Ordnernamen, CSS-Klassen, IDs, CSS-Variablen, JS-Namen, `data-`-Attribute, JSON-Schlüssel, die Schlüssel der Texte in `i18n/` (z. B. `math.basics.punch-card.…`), die IDs von Fächern, Themen und Modulen und Kommentare sind englisch. Deutsch sind nur die Texte selbst (die Werte in `i18n/de.json`) und diese Richtlinien. Schreibweise: US-Englisch (`color`, `factorize`); Namen für Handlungen mit dem Verb vorn wie ein Funktionsname (`add-fractions`, `calculate-speed`), Fachbegriffe als Hauptwort bleiben (`order-of-operations`); Stufen `sec-2`, `os-grade-5`, `os-grade-6`.

**Nicht erlaubt (überall):** Inline-`style` außer `--accent`/`--accent-text` (über `setAccent`), Werten, die JS zur Laufzeit berechnet (Grid-Positionen, Spiel-Positionen, Animationsdauer), und Laufzeit-Variablen der Bühne (`--fs`, `--heat`, `--expl-image-width`) · neue Knopf-Varianten im Seiten-CSS · eigene `@keyframes` für Dialoge.

## Dateistruktur

Die Seite liegt ganz in `app/`. Alle Pfade in den Design-Richtlinien gelten ab `app/` (`css/theme.css` ist `app/css/theme.css`). Im Hauptordner liegen nur `index.html` (Weiterleitung nach `app/index.html`, nimmt `?…` und `#…` mit), `home.html` (alte Adresse, ebenso), `DESIGN.md`, `design/`, `README.md`, `package.json` und Repo-Dateien.

```
index.html               Startseite (Fächer aus Katalog + Profil)
html/page.html           eine Hülle für Fachseiten und Themenseiten mit Engines
html/templates/           feste Gerüste der Engines als <template> (Panel, Startschirm, Quiz, Übungen, Regelkarten)
css/theme.css            alle Farben und Schatten als Variablen, Akzent-Klassen   ← zuerst lesen
css/base.css             Tokens (Abstände, Schriftgrößen, Radien, Ebenen), Schrift, Grundlayout, Regeln der Bausteine für alle Seiten
css/values/<file>.css    Werte der Variablen-Tabellen, eine Datei je Design-Datei (DESIGN.md → core.css, design/quiz.md → quiz.css …)
css/pages.css           Start- und Fachseite (Post-its, Karteikarten)
css/learning-window.css      Fenster von Quiz und Übungen, Startschirm, Fortschritt, Rückfrage
css/engine/<engine>.css  rule-cards, flashcards, quiz, exercises, games, explainer, mock-test, periodic-table
lib/games/<id>/         Spiel-Paket: <id>.html (Templates), <id>.css, <id>.js
lib/games/*.js, games.css  gemeinsame Hilfen der Spiele (Paket laden, Merkzettel, Timer) und geteiltes Spiel-CSS
js/core/                 gemeinsame Module (Katalog, Profil, Sprache, Navigation, Maskottchen, KaTeX …)
js/engine/               Engines: mount(slot, data, ctx); dazu stage.js (Bühne laden), draw.js (Werkzeugkasten zum Zeichnen), molecule.js (Chemie-Werkzeugkasten: Schalen, Elektronen, Lewis) und elements.js (Elementdaten laden)
js/pages/                je HTML-Seite ein Einstieg: Start, Fachseite, Thema
js/parts/                Bausteine der Seiten: Leiste, Holzschilder, Karten, Post-it, Willkommensseite, Fehleranzeige
js/explain/<id>.js       Bühne einer Schritt-für-Schritt-Erklärung (Code)
data/catalog.json        alle Fächer und Module
data/content/            Inhalte: <subject>/<level>/<topic>/<type>.json (sprachneutral)
data/explain/<id>.json   Schritte und Titel einer Schritt-für-Schritt-Erklärung
data/chemistry/elements.json  Elementdaten (Nummer, Masse, EN, Gruppe, Periode, Stoffgruppe)
i18n/de.json, en.json    alle Texte, je Sprache genau eine Datei
profiles/<id>.json       ein Profil pro Schüler
assets/                  Schrift (fonts/), Logo, Favicon, Bilder der Lochkarten (images/)
lib/katex/               KaTeX 0.19 (Fremdbibliothek, nicht ändern)
lib/hamster/, lib/nacho/, lib/fish/, lib/turtle/  Maskottchen (eigene Module, nicht hier ändern)
lib/periodic-table/      Tafel, Element-Blatt, Bindungsfilm (eigene Module ohne App-Importe, design/periodic-table.md)
tools/                   Werkzeuge: new-profile.js, profile-id.js, images/ (Bilder der Lochkarten zeichnen), fit-drawings.js, stage-crop.js (Ausschnitt der Bühne, design/player.md; Browser und Server aus tests/harness/)
tests/                   node --test: logic/, data/, design/, flows/, cross-page/, tools/, harness/ (Regeln: tests/test-concept.md)
```

## Seiten

### Seitentypen

| Seite | Datei, `body`-Klassen | Aufbau |
|---|---|---|
| Startseite | `index.html`, `page page--hub page--start` | Logo als Titel (`h1.hero__title` > `img.hero__logo`, `assets/logo/nubnub.svg`), darunter je Fach ein **Post-it-Stapel** ([Start- und Fachseite](design/start-and-subject-pages.md)). Kein Zurück, kein Untertitel. |
| Fachseite | `html/page.html?view=subject&subject=<id>`, `page page--hub page--subject` | Zurück-Schild oben links, Titel in Handschrift (`.hero__title`), je Modul eine **Karteikarte** in Fachfarbe ([Start- und Fachseite](design/start-and-subject-pages.md)). |
| Themenseite | `html/page.html?view=topic&module=<id>`, `page page--scroll page--topic page--with-sidebar` | Kopf (Zurück, Haus, Titel, Hinweis), Inhalt mit Kapiteln (`.rule-section`) voller Lochkarten, rechts die Seitenleiste mit Lernkarten, Übungen, Quiz und Spielen. Handy: [Themenseite](design/topic-page.md). |

Themen mit Engines haben keine eigene HTML-Datei; die Hülle `html/page.html` baut die Seite aus dem Katalog (`js/pages/`).

### Seitenrahmen (`body`-Klassen)

| Klasse | Wofür |
|---|---|
| `page` | immer |
| `page--hub` | Start- und Fachseite: Inhalt mittig, Auswahl-Karten |
| `page--scroll` | Seiten, die normal scrollen; unten Platz für das Maskottchen |
| `page--fit` | Seiten, die genau ins Fenster passen (`height: 100dvh`, `overflow: hidden`, Spalte; kein Scrollen der Seite). `main.container` und der Hauptteil darin füllen den Rest (`flex: 1`, `min-height: 0`). Platz unten (`--space-bottom`): PC `--sp-3`, Handy `--bottombar-h` (kein Platz fürs Maskottchen, es liegt über). Heute nur die Themenseite mit Tafel ([Periodensystem](design/periodic-table.md)). |
| `page--with-sidebar` | hält rechts Platz für die Seitenleiste frei |
| `page--topic` | Themenseite: Kopf mit Zurück und Haus, auf dem Handy Kopfzeile oben und Leiste unten |

## Tokens

Alle Werte sind CSS-Variablen auf `:root`. **Im Seiten-CSS keine eigenen Hex-Farben, Schatten oder Schriftgrößen**, sondern Tokens (Ausnahmen: [Grundsätze](#grundsätze).5). Der YAML-Kopf oben in dieser Datei wiederholt die festen Werte (Farben mit festem Wert, Schriftgrößen, Radien, Abstände) für Werkzeuge; `app/tests/design/design-head.test.js` prüft, dass er zur CSS passt. Abgeleitete Farben (`var()`, `color-mix()`) und Schatten stehen nur in `theme.css`.

### Farben (`css/theme.css`)

| Token | Verwendung |
|---|---|
| `--bg` | Seitenhintergrund wie ein Heft (Muster siehe unten), dunkler als `--surface`, damit Karten sich abheben |
| `--surface` | Karten, Dialoge, Seitenleiste, Leiste |
| `--surface-sunken` | Kästen innerhalb von Karten (Beispiel, Bühne) |
| `--surface-hover` | Fläche beim Überfahren von Kontur-Knöpfen und × |
| `--paper`, `--paper-red` | Blatt im Lern-Fenster, Post-its und Karteikarten; rote Randlinie darauf |
| `--border` / `--border-strong` | Trennlinien / kräftigere Ränder |
| `--sidebar-edge` | Kante von Seitenleiste, Leiste, Karteikarten und Lernkarten |
| `--card-rule`, `--card-grid` | Linien der Lernkarten / Linien des Karo-Papiers (`--checks`) |
| `--rule-card-edge`, `--rule-card-fold-shade` | Rand und Eselsohr der Lochkarte (`--rule-card-fold` gibt es in `theme.css`, es wird nicht benutzt) |
| `--mark` | Hervorhebung `<b>` im Erklär-Player (#a14a07, eigene Bühnen-Farbe, nur an `.expl-dialog` gesetzt; im Lösungsweg steht `<b>` nur im Satz, dort gilt `.exercise-step-explain b` mit `--accent-text`) |
| `--neutral` | neutrales Grau: Rand von Kontur-Knöpfen (`.btn`, `.sbs-row`), Basis für graue Mischungen |
| `--line-control` | 2-px-Rand von Auswahl-Elementen (`.choice`, `.chip`) |
| `--backdrop`, `--backdrop-soft` | Schleier hinter Dialogen / hinter der Rückfrage |
| `--shine` | Weiß auf Farbe, Glanzlichter |
| `--ink` | Tinte: Handschrift-Titel, Konturen der Holzschilder |
| `--wood-face`, `--wood-edge`, `--wood-grain`, `--wood-line` | Holzschilder (Zurück, Haus) und Front des Lernkarten-Kastens |
| `--brass`, `--brass-dark` | Messing-Etikett am Lernkarten-Kasten |
| `--text` | Fließtext |
| `--text-muted` | Hinweise, Beschriftungen, Eyebrows |
| `--text-strong` | Hervorhebungen, Fragen, Formel der Lochkarte, Quiz-Term, Aufgabe (`.exercise-prompt`) und Ergebnis-Kasten der Übung (andere Formeln erben `--text`; die Erinnerung an die Aufgabe im Lösungsweg `.exercise-step-prompt` hat `--text`) |
| `--on-accent` | Schrift auf voller Akzentfläche |
| `--success` / `--danger` | richtig als Fläche oder Linie; falsch nur als Schrift `--danger-text` ([Akzentfarbe](#akzentfarbe)) |
| `--success-text` / `--danger-text` | richtig / falsch als Schrift |

**Palette:** `--blue`, `--cyan`, `--green`, `--amber`, `--yellow`, `--orange`, `--red`, `--purple`, `--indigo`. Die Palette ist hell: für Flächen, Streifen, Punkte und Icons. Zu jeder Farbe gibt es eine dunkle Stufe für Schrift (`--blue-text` … `--indigo-text`, auf Papier über 4,5:1). **Schrift nie in der hellen Palettenfarbe.**

**Fächer:** `--c-math` = `--blue`, `--c-chemistry` = `--yellow`, `--c-german` = `--red`, `--c-english` = `--green`, `--c-physics` = `--purple`, Text-Stufen: `--c-math-text` = `--blue-text`, `--c-chemistry-text` = `--yellow-text`, `--c-german-text` = `--red-text`, `--c-english-text` = `--green-text`, `--c-physics-text` = `--purple-text`.

Farben, die es als Token gibt, nie als Zahl schreiben, auch nicht in `color-mix()`: `color-mix(in srgb, var(--accent) 18%, var(--surface))`. Helle Flächen in Akzentfarbe entstehen immer so, mit `--surface` oder `--paper` als zweiter Farbe.

### Abgeleitete Farben, Schatten, Muster (`css/theme.css`)

| Token | Wert |
|---|---|
| `--surface-hover` | `--neutral` 12 % auf transparent |
| `--border` / `--border-strong` | `--neutral` 20 % / 40 % auf transparent |
| `--line-control` | `--neutral` 35 % auf `--surface` |
| `--sidebar-edge`, `--rule-card-edge` | `--neutral` 55 % auf `--bg` (deckend) |
| `--danger` | `--red` |
| `--shadow-sm` | `1px 3px 7px` schwarz 11 % (wörtlich: x 1, y 3, Unschärfe 7) |
| `--shadow-md` | `0 8px 20px` schwarz 18 % |
| `--shadow-lg` | `0 25px 60px` schwarz 55 % |
| `--shadow-inset` | `inset 0 2px 14px` schwarz 8 % |
| `--shadow-bubble` | `0 10px 30px` schwarz 35 % |
| `--shadow-sheet` | `0 1px 2px` schwarz 10 % |
| `--shadow-postit` | `0 1px 1px` schwarz 6 %, dazu `0 12px 12px -10px` schwarz 28 % (unten gewölbt) |
| `--shadow-strip` | `0 1px 1px` schwarz 6 %, dazu `0 8px 8px -8px` schwarz 28 % |
| `--shadow-paper` | `0 2px 3px` schwarz 8 %, dazu `0 12px 18px -10px` schwarz 30 % |
| `--shadow-sidebar` / `--shadow-handle` | `-5px 0 16px` schwarz 10 % / `-5px 0 10px` schwarz 8 % |
| `--shadow-bottombar` | `0 -4px 14px` schwarz 6 % |
| `--shadow-tab` / `--shadow-tab-calm` | `0 -4px 10px` schwarz 12 % / `0 -2px 6px` schwarz 6 % |
| `--rule-card-fold-shadow` | `-2px 2px 4px` schwarz 8 % |
| `--checks` | Kästchen 14 px, Linien 1 px `--card-grid`: `--checks-cross` = `repeating-linear-gradient(transparent 0 13px, var(--card-grid) 13px 14px)`, `--checks-long` = dasselbe mit `90deg`; `--checks` = beide. Die erste Linie liegt bei 13 px (unten bzw. rechts im ersten Kästchen) |
| Seitenhintergrund | an `body`, steht fest (`background-attachment: fixed`): `--bg`, darüber waagerechte Linien `linear-gradient(var(--paper-line) 1px, transparent 1px)` in `background-size: 100% 28px` (Linie oben in jedem 28-px-Streifen), dazu die senkrechte Randlinie 2 px `--paper-margin` 44 px vom linken Rand (dritte Hintergrundebene an `body`: `linear-gradient(90deg, transparent 44px, var(--paper-margin) 44px 46px, transparent 46px)`) |
| (Variable) | `--page-pattern` an `body` (`background`): Randlinie, Linien und `--bg` in einem Wert, alles `fixed`; keine `::before`-Linie |

### Abstände

**Skala (4-px-Raster):** `--sp-1` 4 · `--sp-2` 8 · `--sp-3` 12 · `--sp-4` 16 · `--sp-5` 20 · `--sp-6` 24 · `--sp-8` 32 · `--sp-10` 40 · `--sp-12` 48 · `--sp-16` 64 · `--sp-18` 72 px. Andere Werte gibt es für Abstände nicht (Ausnahmen: `gap-term` 0.3em, wirkt wie ein Leerzeichen; die Willkommensseite, deren Abstände mit der Fensterhöhe wachsen (`clamp`), damit sie ohne Scrollen passt; sonst nur fertige Bausteine, siehe unten).

**Ausgangslage:** Alle Elemente starten ohne Browser-Ränder: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }`, dazu `button, input { font: inherit; color: inherit; }`, `button { cursor: pointer; }`, `a { color: inherit; }`; `body` hat `--fs-md`, `--lh-normal`, `--text` (`css/base.css`). Jede Knopf-Klasse setzt Fläche und Rand selbst; ohne eigene Zeile gilt `text-align: center` (`.sbs-row`, `.choice`, Lochkarte: left), `.bottombar__tab` hat keinen Rand, das × `line-height: 1`. `h1`–`h3` stehen immer mit einer Klasse, die die Größe setzt (`h1.hero__title` `--fs-hero` auch auf der Startseite, wo nur das Logo darin steht; `h3.eyebrow` über `.eyebrow`); Links ohne eigene Klasse sind unterstrichen (Links mit Klasse, z. B. `a.choice`, `a.back`, nie); Listen mit Klasse setzen `list-style: none` in ihrer Klasse (`.card-list` behält die Punkte). Jeder Abstand kommt danach nur aus diesen Tabellen.

**Gemessen wird vom Rand:** von der Innenkante eines Behälters bis zur Außenkante seines Inhalts, zwischen zwei Teilen von Kante zu Kante. Die Zeilenhöhe von Text zählt zum Text, nicht zum Abstand.

**Abstände nach Beziehung.** Jede Beziehung hat genau einen Wert, und **nur diese Tabelle nennt Abstände**. Die Baustein-Dateien in `design/` beschreiben Aufbau und Reihenfolge; welcher Abstand zwischen zwei Teilen gilt, ergibt sich aus der Beziehung hier. Wer etwas Neues baut, sucht die Beziehung und nimmt ihren Wert. Passt keine, kommt eine neue Zeile dazu.

**Namen:** Jede Zeile der beiden Tabellen ist eine Variable an `:root` (ausgenommen die, deren Zeile ausdrücklich einen anderen Ort nennt: `pad-title-bar-left` an `.dialog`, `pad-overlay-top` an `.overlay`, damit örtliche Umstellungen dort ankommen), die der Handy-Teil der CSS umstellt. Ihren Namen nennt die Spalte „Variable“ (in der CSS mit zwei Strichen davor); mehrere Namen in einer Zelle gehören zu den Werten in derselben Reihenfolge („senkrecht“ = oben und unten). **Passen zwei Zeilen**, gilt die mit dem größeren Teil: Kasten vor Formel, Formel vor Text, Titel vor Text. Fehlt die Spalte „niedriges Handy“, gilt dort der Handy-Wert, außer die Zelle nennt „(niedrig …)“.

**Ränder (Inhalt → Rand des Behälters, `padding`)**

| Behälter | Variable | PC | Handy | niedriges Handy |
|---| --- |---|---|---|
| **Karte**: Lochkarte, Karteikarte, Post-it, Kapitel-Streifen, Antwort, Stufe. Der Titel im Kopfband der Karteikarte hat nur den seitlichen Rand. In einem Raster ohne `padding` trägt das erste Kind den Rand oben und das letzte Kind den Rand unten (Karteikarte: Icon oben, Badge oder Text unten). Bei Karten mit Streifen oder Kopfband trägt der Inhaltsteil den Rand, Streifen und Band liegen am Kartenrand | pad-card | `--sp-4` | `--sp-4` | `--sp-3` |
| **Kasten**: Beispiel, Merksatz der Lernkarte, Tipp, Ergebnis, Erinnerung, Textkarte, Kärtchen, Tooltip (im Lösungsweg ist die Textkarte kein Kasten: `expl-card-inner: 0` nach dem Schema, die Erinnerung darin bleibt ein Kasten) | pad-box | `--sp-4` | `--sp-4` | `--sp-3` |
| **Blatt** (unter der roten Linie, seitlich, unten; zweites Blatt im Lösungsweg am Handy ohne Band und Linie: oben 0, nach dem Schema `paper-content-inner-top`) | pad-sheet | `--sp-5` | `--sp-4` | `--sp-3` |
| **Dialog**: seitlich am Inhalt, an der Titelzeile nur links (rechts gilt „Titelzeile mit ×“: × → Ecke), unten am Inhalt (der Dialog selbst hat kein `padding`; gilt auch für den Erklär-Player; ist er schmal, gilt die Handy-Spalte auch über 600 px: `.expl-dialog` setzt dann örtlich `pad-dialog` auf den Handy-Wert; am niedrigen Handy bleibt der niedrige Wert) | pad-dialog | `--sp-6` | `--sp-4` | `--sp-3` |
| **Pille** zur Anzeige (Marke, Badge, Stufen-Pille): oben/unten · seitlich | pad-pill-vertical · pad-pill-side | `--sp-1` · `--sp-3` | gleich | gleich |
| **Knopf** seitlich (Höhe: Bedienhöhe; auch `.learn-button` (nur Handy) und `.qz-next` am PC als Pille; in einer Textkarte unter 400 px `--sp-3`; Varianten stellen die Variable örtlich um: `.btn--sm` `pad-button: var(--pad-pill-button)`, runde Knöpfe `pad-button: 0`, in der Textkarte unter 400 px `@container (max-width: 400px) { .expl-dialog .expl-nav { pad-button: var(--sp-3) } }`, die Query trifft die Kinder der Textkarte) | pad-button | `--sp-4` | `--sp-4` | `--sp-4` |
| **Text-Knopf** seitlich (`.head-link`, `.exercise-link`) | pad-text-button | 0 | 0 | 0 |
| **Erklär-Knopf** (`.sbs-button`): oben/unten · links · rechts | pad-explain-button-vertical · pad-explain-button-left · pad-explain-button-right | `--sp-2` · `--sp-3` · `--sp-4` | gleich | gleich |
| **Formel-Block** (`.katex-display`): oben/unten · seitlich | pad-formula-block-vertical · pad-formula-block-side | `--sp-1` · 0 | gleich | gleich |
| **Erklärzeile** (`.sbs-row`): oben, unten, rechts · links (die Höhe ergibt sich aus dem Punkt 34 px + Rand) | pad-explain-line · pad-explain-line-left | `--sp-2` · `--sp-4` | gleich | gleich |
| **Runder Knopf** seitlich (×, am Handy `.learn-round` und `.qz-next`; die Lösungsweg-Knöpfe sind `.btn` und stellen nur am Handy `pad-button: 0` örtlich um) | pad-round-button | 0 | 0 | 0 |
| **Pillen-Knopf** seitlich (Chip, `.btn--sm`; Höhe: Bedienhöhe) | pad-pill-button | `--sp-3` | `--sp-3` | `--sp-3` |
| **Titelzeile** mit × (Dialog, Lern-Fenster, Erklär-Player): oben · links · rechts · unten | pad-title-bar-top · pad-title-bar-left · (pad-x-corner) · pad-title-bar-bottom | `--sp-3` · Dialog (am `.dialog` abgeleitet: `var(--pad-dialog)`) · × → Ecke · 0 (farbige Titelzeile der Karte im Dialog: unten wie oben, die Fläche endet darunter; Titel → Inhalt zählt ab ihrer Unterkante) | gleich | gleich |
| **Titelzeile** ohne × (Lern-Fenster am Handy, `.learn-title`): oben · seitlich · unten (zur Linie) | pad-learn-title-top · pad-learn-title-side · pad-learn-title-bottom | – | `--sp-5` · Ansicht · `--sp-2` | `--sp-3` · Ansicht · `--sp-2` |
| **Kopf des Lern-Fensters am Handy** (Punkte, Beenden): oben · seitlich · unten. Auf dem Startschirm fällt der Kopf weg; dann trägt der Inhalt oben den Rand Ansicht. Am PC ist der Kopf eine Titelzeile mit × | pad-learn-head-top · pad-learn-head-side · pad-learn-head-bottom | – | 0 · Ansicht · 0 | gleich |
| **× → Ecke** (die Titelzeile hat rechts nur diesen Rand) | pad-x-corner | `--sp-3` | `--sp-3` | `--sp-3` |
| **Seite**: Start- und Fachseite | pad-page-hub | `--sp-8` | `--sp-4` | `--sp-4` |
| **Seite**: Willkommensseite (oben/unten · seitlich; Variablen `--pad-page-welcome-top`, `-bottom`, `-side`) | pad-page-welcome | clamp(16px, 4vh, 40px) · `--sp-8` | `--sp-6` oben, `--sp-8` unten · `--sp-4` | wie Handy |
| **Blatt** der Willkommensseite (oben · rechts · unten · links; Variablen `--pad-sheet-top`, `-right`, `-bottom`, `-left` an `.sheet`) | pad-sheet | clamp(28px, 5vh, 44px) · clamp(24px, 3vw, 44px) · 0.95 × Figurgröße · `--sheet-border` + clamp(20px, 2vw, 26px) | 22px · 16px · 0.95 × Figurgröße · 46px | wie Handy |
| **Wunsch-Zettel** (oben · seitlich · unten; Variablen `--pad-wish-note-top`, `-side`, `-bottom`) | pad-wish-note | 14px · 20px · 12px | wie PC | wie PC |
| **Seite**: Themenseite (am Handy trägt nur `.container` den Rand; Handy-Kopf und Leiste gehen über die volle Breite) | pad-page-topic | `--sp-4` | `--sp-4` | `--sp-4` |
| **Handy-Kopfzeile**: oben/unten · seitlich | pad-handy-head-vertical · pad-handy-head-side | – | `--sp-2` · `--sp-4` | `--sp-1` · `--sp-4` |
| **Bühne** des Erklär-Players | pad-stage | `--sp-2` | `--sp-2` | `--sp-2` |
| **Seitenleiste** (an `.sidebar__content`, der scrollenden Fläche; oben/unten · seitlich) | pad-sidebar-vertical · pad-sidebar-side | `--sp-6` · `--sp-5` | `--sp-5` · `--sp-4` (nur Lernkarten-Ansicht) | gleich |
| **Platz unten** auf Scroll-Seiten (`padding-bottom` an `body.page--scroll`, Platz für das Maskottchen; Maß des fertigen Bausteins) | space-bottom | 120px | `--bottombar-h` + 120px | gleich |
| **Untere Leiste** rundum (unten zusätzlich die Safe-Area) | pad-bottombar | – | `--sp-1` | `--sp-1` |
| **Leisten-Tab** rundum | pad-bottombar-tab | – | `--sp-1` | `--sp-1` |
| **Ansicht** (Handy, an Titelzeile und Inhalt wie beim Dialog; die Ansicht setzt örtlich `pad-dialog: var(--pad-view)`) | pad-view | – | `--sp-4` | `--sp-3` |
| **Rückfrage** (Kasten, rundum; unten zusätzlich die Safe-Area) | pad-confirm | – | `--sp-4` | `--sp-3` |
| **Overlay** (Dialog → Bildschirmrand; Ausnahmen setzen die Variable örtlich um: Karte im Dialog am Handy und Ansicht `pad-overlay: 0px`; Lern-Fenster am PC nur oben 0: `.overlay` liest oben `pad-overlay-top` (Ruhewert `var(--pad-overlay)`), `.overlay:has(> .learn-window)` stellt ihn am PC auf 0, den Abstand trägt `--window-top`) | pad-overlay | `--sp-6` | `--sp-3` | `--sp-3` |

**Zwischen Teilen (`gap`)**

| Beziehung | Variable | PC | Handy |
|---| --- |---|---|
| Titel → Inhalt darunter (auch Titel → Text der Karteikarte am Handy, Frage → Text in der Rückfrage, Kopf der Textkarte → Text im Player, Titelzeile → Kopf des Lern-Fensters am Handy, Kopf → Inhalt im Lern-Fenster am Handy, Frage → Antworten, Titelzeile eines Fensters → Inhalt, Kapitel-Kopf → Raster, Kapitel-Streifen → erste Karte, Kopf des Lösungswegs → Erinnerung oder → Satz, Trennlinie → Kopf des Lösungswegs (getragen als `expl-card-inner-top` der Textkarte; ohne Trennlinie am PC entfällt dieser Abstand)) | gap-title-content | `--sp-3` | `--sp-3` |
| Eyebrow → Titel oder Inhalt darunter (auch Label → Formel in der Lernkarte, Eyebrow → Formel auf der Lochkarte, Eyebrow → Aufgabe in der Übung) | gap-eyebrow | `--sp-1` | `--sp-1` |
| Text → Text (Absätze, Listenpunkte, Name → Beschreibung, Lead → Eyebrow, Text → Badge, Satz → Liste in der Lernkarte ohne Formelliste) | gap-text-text | `--sp-3` | `--sp-3` |
| Titel → Untertitel in einem Knopf (`.sbs-button`; auch Name → Beschreibung in der Stufenkarte) | gap-title-subtitle-button | 0 | 0 |
| Kärtchen → Kärtchen (Erklär-Player; Kärtchen → Merkkasten als Mindestabstand) | gap-small-card | `--sp-2` | `--sp-2` |
| Text → Merkkasten (Erklär-Player, ohne Kärtchen; Mindestabstand) | gap-text-note-box | `--sp-5` | `--sp-5` |
| Text ↔ Formel (auch Term → Frage im Quiz, Formelliste → Liste in der Lernkarte) | gap-text-formula | `--sp-3` | `--sp-3` |
| Formel → Formel (Beispiele, Rechenzeilen, Gruppe → Gruppe in `.formula-list`) | gap-formula-formula | `--sp-4` | `--sp-4` |
| Umbruch innerhalb einer Formel-Kette | gap-formula-wrap | `--sp-2` | `--sp-2` |
| Formel oder Text ↔ Bild, Bild → Bild | gap-image | `--sp-4` | `--sp-4` |
| Kasten → Kasten, Inhalt → Kasten, Kasten → Inhalt darunter (auch Liste, Formelliste oder Satz → Erklär-Knopf, Inhalt → Linie über den Beispielbildern, Merksatz → Satz, Erinnerung → Satz, Text → Kärtchen im Player) | gap-box | `--sp-4` | `--sp-4` |
| Icon → Text daneben (auch Name → Punkt in der Erklärzeile, Play-Punkt → Text im Erklär-Knopf, Icon → Titel auf dem Post-it am Handy, Erzähler → Titel, Titel → Untertitel daneben oder darunter (Startschirm, Erklär-Player; auch Titel → Hinweis, wenn er in der Topbar umbricht), Teile einer Titelzeile, Balken → Name, Buchstabe → Antwort → ✓, Anzahl → Pfeil, Nummer → Text im Kärtchen) | gap-beside | `--sp-2` | `--sp-2` |
| Icon → Text darunter, Bild → Bildunterschrift (auch Maskottchen mit Stimmung (fertiger Baustein, innen keine Abstände aus dieser Tabelle) → Punktzahl im Ergebnis, Icon → Titel auf Post-it am PC) | gap-below | `--sp-1` | `--sp-1` |
| Tooltip → Begriff (Unterkante der Blase mit Zipfel → Begriff) | gap-tooltip | `--sp-2` | `--sp-2` |
| Abschnitt → Abschnitt in einem Fenster (Startschirm: Untertitel → Thema → Stufe, im Quiz Untertitel → Stufen; am Handy ohne Untertitel: Titel → Stufen bzw. Titel → „Thema“) | gap-section | `--sp-5` | `--sp-5` |
| Glied → Glied einer Rechenkette (`.exercise-step-formula` ist eine Flex-Zeile, Leerzeichen im HTML fallen dort weg) | gap-term | `--sp-1` (`column-gap`) | gleich |
| Tab → Tab (untere Leiste) | gap-tab | – | 0 |
| Einrückung von Listen (`.prose` und `.card-list`; in `.prose` nur `ul`/`ol` ohne Klasse; `.formula-list` und `.sbs-rows` nicht, dort gilt auch kein Abstand `li + li` aus `.prose`) | indent-list | `--sp-5` | `--sp-5` |
| Einrückung von Rechenzeilen (Lösungsweg) | indent-calculation | `--sp-4` | `--sp-4` |
| Linie unter einem Titel → Titel und Linie → Inhalt darunter (Panel-Titel der Seitenleiste; auch Titel → Linie am Startschirm, dort gilt Linie → Inhalt aber `gap-section`; nicht `.learn-title`, dort gilt `pad-learn-title-bottom`; ohne Linie entfällt der Abstand) | gap-line-title | `--sp-2` | `--sp-2` |
| Linie über der Navigation: Inhalt → Linie · Linie → Knöpfe (fehlt die Linie, Lösungsweg am Handy, gilt nur Linie → Knöpfe als `padding-top` der Navigation, Inhalt → Linie entfällt) | gap-content-line · gap-line-buttons | mindestens `--sp-6` · `--sp-3` | gleich |
| Linie links → Text (geht links vor dem Rand Kasten; Merksatz, Erinnerung, Tipp, Ergebnis; rote Linie → Titel, Text und Badge der Karteikarte am Handy) | gap-line-left | `--sp-4` | `--sp-4` |
| Kopfband → rote Linie (nur Blatt; bei der Karteikarte liegen Band und Linie direkt aneinander) | gap-band-line | `--sp-4` | `--sp-4` (niedrig `--sp-3`) |
| Blatt → Blatt (zweites Blatt im Lösungsweg am Handy) | gap-sheet-sheet | – | 0 |
| Quiz-Streifen → Kopf des Lern-Fensters (der Kopf trägt darunter seinen Rand oben) | gap-strip-head | 0 | – |
| Linie über den Beispielbildern → Bilder | gap-line-images | `--sp-3` | `--sp-3` |
| Rote Linie → Inhalt | – (Rand des Behälters) | Rand des Behälters oben | gleich |
| Knopf → Knopf, Feld → Feld (auch Hauptknopf → Zeile der Text-Knöpfe in der Übung, Schild → Haus, Schilder → Titel im Handy-Kopf und auf der Fachseite am Handy; in `.expl-nav` als Mindestabstand) | gap-button | `--sp-3` | `--sp-3` |
| Kleine Zeichen nebeneinander (Punkte; nicht die Balken der Stufenkarte, nicht die Löcher, die sind gleich verteilt) | gap-mark | `--sp-2` | `--sp-2` |
| Balken der Stufenkarte nebeneinander (`.level-card__bars`) | gap-bars | 3px | 3px |
| Inhalt → Knöpfe unten (Blatt, Fenster, Ergebnis, Rückfrage; nicht die Navigation, dort gilt nur „Linie über der Navigation“) | gap-buttons-bottom | mindestens `--sp-6`; im Blatt und Fenster unten angeschlagen (Ergebnis am PC und Rückfrage nicht angeschlagen: die Knöpfe folgen mit genau `--sp-6`) | gleich |
| Karte → Karte im Raster (Lochkarten, Antworten, Stufen, Erklärzeilen, Chips; Chips nie „Knopf → Knopf“) | gap-grid | `--sp-3` | `--sp-3` |
| Post-it → Post-it nebeneinander (Startseite; der aufgefächerte Stapel braucht beim Hover Platz zum Nachbarn); am Handy untereinander (die Blätter des Stapels ragen unten heraus und brauchen Luft zum nächsten) | gap-note | `--sp-18` | `--sp-6` |
| Reihe → Reihe der Post-its (Startseite) | gap-note-row | `--sp-12` | – (eine Spalte: `gap-note`) |
| Karteikarte → Karteikarte (Fachseite, nebeneinander und zwischen den Reihen) | gap-index-card | `--sp-10` | `--sp-6` |
| Willkommensseite: Kopf → Blatt (Spalten nebeneinander; untereinander bis 900 px) | gap-welcome-columns | clamp(32px, 6vw, 96px); 601–900 px: `--sp-8` | `--sp-6` |
| Willkommensseite: Logo → Satz | gap-welcome-logo | clamp(14px, 3vh, 28px) | 0 |
| Willkommensseite: Satz → Wunsch-Zettel (Handy: Blatt → Wunsch-Zettel) | gap-welcome-note | clamp(16px, 3.5vh, 32px) | `--sp-10` |
| Willkommensseite: Symbol → Text im Wunsch-Zettel | gap-wish-symbol | `--sp-3` | `--sp-3` |
| Willkommensseite: Blatt-Titel → Liste | gap-sheet-title | clamp(10px, 2vh, 20px) | 10px |
| Willkommensseite: Eintrag → Eintrag | gap-sheet-entry | clamp(12px, 2.4vh, 22px) | 14px |
| Willkommensseite: Bild → Text im Eintrag | gap-sheet-image | `--sp-4` | 12px |
| Kapitel → Kapitel | gap-chapter | `--sp-10` | `--sp-4` |
| Panel → Panel (Seitenleiste) | gap-panel | `--sp-8` | – |
| Seitentitel → Inhalt: Start- und Fachseite | gap-page-title-hub | `--sp-10` | `--sp-5` |
| Seitentitel → Inhalt: Themenseite, getragen als `margin-bottom` von `.topbar` (nicht von `.container`). Am Handy steht der Titel im festen Kopf und dieser Abstand ist 0; Kopf → Hinweis ist dort nur der Rand oben von `.container` (`pad-page-topic`) | gap-page-title-topic | `--sp-6` | 0 |
| Seitentitel → Hinweis daneben (Topbar am PC) | gap-page-title-notice | `--sp-6` | – |
| Bühne ↔ Textkarte (Erklär-Player) | gap-stage-text-card | `--sp-4` | `--sp-4` |

### Größen

- **Bedienhöhe** `--control-height` (PC 44 px, Handy 52 px, niedriges Handy 52 px): Höhe aller Bedienelemente (Knöpfe, Text-Knöpfe, Chips, ×, Felder der Holzschilder, Durchmesser runder Knöpfe). Karten zum Antippen (`.choice`, Lochkarte) und Leisten-Tabs haben sie als `min-height` (mindestens; nennt die Tabelle mehr, z. B. Lochkarte am PC 108 px, gilt die Tabelle). Ausgenommen: fertige Bausteine (× und „Noch ein Tipp“ der Tipp-Blase behalten die Maße des Moduls) und die Erklärzeile `.sbs-row` (Höhe aus dem Inhalt: Punkt 34 + Rand 2 × 8 + Rahmen 2 × 1 = 52 px).
- **`min-height` nur so:** wie unter „Lage: Bild und Baum“ (antippbare Fläche, freigehaltener Platz eines Knopfs, `100dvh` für senkrecht mittige Seiten). Nie für Abstände.
- **Sonst ergibt sich jede Höhe aus Inhalt und `padding`.** Feste Größen stehen in der Tabelle des Bausteins.
- **`--page-pad`** ist der Rand Seite, getragen als `padding` von `.page` (Start- und Fachseite rundum; Themenseite oben und links, rechts `--space-right`, unten `space-bottom`; `.container` hat am PC kein eigenes `padding`): `:root` `var(--pad-page-topic)`, `.page--hub` `var(--pad-page-hub)`; auf der Themenseite liest die Regel statt dessen `--page-border` (Handy 0, dort trägt `.container` den Rand); `--page-pad` selbst wird nicht umgestellt.
- **Nur zum Rechnen:** `--topic-head-h` (Höhe des Handy-Kopfs) und `--bottombar-h` (Höhe der unteren Leiste mit Safe-Area) setzt JS nach dem Messen (Startwert `0px` an `:root`). Sie dienen für `top`, `scroll-margin` und Platz unten, nie als `height`.

### Fertige Bausteine

Holzschilder, Maskottchen mit Sprechblase, Lochkarten-Bilder, der Lernkarten-Kasten und die Strich-Icons der Panels, Leisten-Tabs und Fächer (`ICONS` in `js/core/icons.js`; Schlüssel englisch: `cards`, `pencil`, `quiz`, `dice`, `punch-card`, `bond`, `table`, Katalog) sind gezeichnet und fertig. Sie werden eingebunden, nicht nachgebaut. Ihre eigenen Maße gelten nur in ihnen.

### Lage: Bild und Baum

Die Baustein-Dateien in `design/` zeigen jeden Baustein als **Bild** (was wo steht), als **Baum** (wie es gebaut ist) und als **Variablen-Tabelle** (wie es aussieht, [Variablen-Tabellen](#variablen-tabellen)). Abstände stehen nur in „Abstände nach Beziehung“ oben.

- Reihenfolge im Baum = Reihenfolge im HTML = Reihenfolge auf dem Bildschirm. Ausnahme: In einem Raster mit Bereichen bestimmt der Bereich die Lage (Karteikarte am PC: Titel im HTML nach dem Icon, auf dem Bildschirm im Kopfband darüber).
- Jedes sichtbare Teil ist ein Element im Baum, auch Streifen, Löcher und Ecken. Nichts wird gemalt (kein `::before`/`::after`, kein Verlauf als Teil). Erlaubt bleiben: Linien an der Kante eines Behälters als `border`, Muster als Hintergrund (`--checks-cross`, `--checks-long`, Heftlinien der Seite), Aufzählungszeichen von Listen (`list-style`) und ein Verlauf als Fläche eines Elements, wenn die Tabelle ihn nennt (Eselsohr).
- PC und Handy haben dasselbe HTML. Das Handy ändert das Layout eines Behälters oder blendet ein Teil aus („nur PC“, „nur Handy“), aber auch das nur über Variablen (Schema siehe [Variablen-Tabellen](#variablen-tabellen), „Layout-Wechsel“). Regeln für Teile, die es nur auf dem Handy gibt, stehen im Handy-Teil (auch dort liest jede Eigenschaft nur `var(…)`; das ist kein Widerspruch zu „das Handy stellt nur Variablen um“, das für Teile gilt, die es auf beiden Geräten gibt) der CSS.
- Abstände: Haben alle Kinder eines Behälters dieselbe Beziehung, bekommt der Behälter `gap`. Ist das Teil davor ausgeblendet („nur PC“, „nur Handy“, `hidden`), gilt die Beziehung zum nächsten sichtbaren Teil davor; ist keins da, der Rand des Behälters. Wer einen Mindestabstand vor „unten angeschlagen“ trägt, regelt allein die Zeile „unten angeschlagen“ der Lage-Tabelle. Sonst bekommt jedes Kind `margin-top` mit dem Wert seiner Beziehung zum Teil davor.
- Ein Behälter, dessen Kinder den Rand selbst tragen (Dialog: Titelzeile und Inhalt), hat kein `padding`.
- `min-height` nur als Mindesthöhe antippbarer Flächen (`--control-height` oder eine Mindesthöhe aus der Tabelle), für den freigehaltenen Platz eines Knopfs, der erst später erscheint, und als `100dvh` für Seiten, die senkrecht mittig stehen. Nie für Abstände.
- Ein Behälter, in dem etwas „liegt über“, hat `position: relative` (Bezugsrahmen).
- Werte in den Variablen-Tabellen sind nie Abstände zwischen Teilen. Erlaubt sind dort nur Lage-Maße von „liegt über“-Teilen, Höhen, Breiten, die Safe-Area und **abgeleitete Maße**: ein Rand aus der Abstandstabelle plus die Größe eines Teils (`--space-right`, `--tip-top`/`--tip-bottom`; `--window-top` ist ein Lage-Maß des oben verankerten Fensters). Ihr Abstandsanteil nennt die Beziehung, nie eine eigene Zahl. Höhen, Breiten und Lage-Maße dürfen eigene Zahlen haben (800px, 7vh, 2 × `--sp-16` Luft um die Karte).
- Wörter in den Bäumen kommen nur aus dieser Tabelle. Ein Teil, das nur auf einem Gerät da ist, heißt „nur PC“ oder „nur Handy“ (`display: none` auf dem anderen).

| Lage-Wort | CSS | steht an |
|---|---|---|
| Spalte | `display: flex; flex-direction: column` | Behälter |
| Zeile | `display: flex; align-items: center` | Behälter |
| Zeile mit Umbruch | dazu `flex-wrap: wrap` | Behälter |
| Zeile, Grundlinie | `display: flex; align-items: baseline` | Behälter |
| Raster (…) | `display: grid`, Spalten bzw. Bereiche in der Klammer | Behälter |
| mittig | `justify-content: center; align-items: center` | Behälter |
| oben | `justify-content: flex-start` (Spalte) | Behälter |
| verteilt | `justify-content: space-between` | Behälter |
| gleich verteilt | `justify-content: space-evenly` | Behälter |
| unten bündig | `align-items: flex-end` | Behälter |
| füllt den Rest | `flex: 1 1 0; min-height: 0` (Spalte: Höhe, Zeile: Breite), wenn der Behälter eine feste Höhe hat; in einer Zeile immer `flex: 1 1 0; min-width: 0` (die Breite ist dort immer fest). Hat eine Spalte keine feste Höhe (nur Inhalt, `min-height`, `height: auto` oder eine Rasterzelle ohne feste Zeile), `flex: 1 1 auto`: das Element wächst mit seinem Inhalt und füllt nur den freien Platz | Element |
| senkrecht mittig | `align-self: center` (in einer Zeile und im Raster) | Element |
| steht mittig | `margin-inline: auto` (in einer Spalte; hat das Element eine Höchstbreite, dazu `width: 100%`) bzw. `justify-self: center` (im Raster) | Element |
| rechts | `align-self: flex-end` (in einer Spalte) bzw. `justify-self: end` (im Raster) | Element |
| links | in Textteilen `text-align: left`, in einer Zeile `justify-content: flex-start`, im Raster `justify-self: start` | Element |
| rechts außen | `margin-left: auto` | Element |
| unten angeschlagen | `margin-top: auto`. Gilt zusätzlich ein Mindestabstand („mindestens `--sp-6`“), trägt ihn das Element selbst als `padding-top`, wenn es keine Fläche, Linie oder `min-height` hat (z. B. `.exercise-actions`: das Teil davor wechselt je nach Zustand); sonst trägt ihn das Teil davor als `margin-bottom` | Element |
| Text mittig | `text-align: center` | Element |
| Text links | `text-align: left` (überschreibt ein geerbtes „Text mittig“) | Element |
| eingerückt (…) | `padding-left` mit dem Wert der genannten Zeile der Abstandstabelle | Element |
| füllt die Zelle | `align-self: stretch; justify-self: stretch` (im Raster) | Element |
| füllt den Rest und schrumpft | `flex: 1 1 0; min-height: 0`, auch in einem Behälter, der „scrollt“ | Element |
| scrollt | `overflow-y: auto; min-height: 0`; seine Kinder schrumpfen nicht (`flex-shrink: 0`; ein Kind mit „füllt den Rest“ nimmt `flex: 1 0 auto`) | Element |
| scrollt quer | `overflow-x: auto; overflow-y: hidden` (breite Formeln) | Element |
| Höhe aus dem Inhalt | `flex: none` | Element |
| liegt über (…) | `position`, nur für die Fälle unter „Lage außerhalb des Flusses“ (im Kern und in der Datei des Bausteins) | Element |
| bleibt oben stehen | `position: sticky; top: 0` (bzw. unter dem Handy-Kopf: `top: var(--topic-head-h)`) | Element |
| fällt weg (…) | `display: none` unter der Bedingung in der Klammer | Element |
| Bereich x | `grid-area: x` im Raster des Behälters | Element |
| Block | `display: block` (Bilder: keine Lücke unter der Grundlinie); gilt ohne Nennung für jedes Icon-`svg` und jedes `img` | Element |

Kein Lage-Wort heißt: normal im Fluss, volle Breite in einer Spalte. **Rangfolge**, wenn zwei Wörter dieselbe Eigenschaft setzen: das speziellere gewinnt (Grundlinie, unten bündig, gleich verteilt); „mittig“ setzt dann nur noch die andere Achse. Das Lage-Wort „gedreht“ (schief liegende Zettel und Karten) heißt die eigene Eigenschaft `rotate`, damit es sich nicht mit dem Heben bei Hover überschreibt; Drehen als Zustand (Pfeil, Griff) und Vergrößern bleiben in `transform`. Wörter, die sagen, was ein Teil ist (Knopf, rund, gedreht, Bezugsrahmen, Block im Fluss), beschreiben nur. Was hinter „←“, nach einem Doppelpunkt oder in Anführungszeichen steht, beschreibt nur den Inhalt (Text, Figur, Klebestreifen) und ist kein Lage-Wort.

### Lage außerhalb des Flusses

Ebenen (`z-index`) stehen hier und unter „Ebenen“ als Token; die Regel schreibt das Token direkt (`z-index: var(--z-bottombar)`), ohne eigene Tabellenzeile.

| Teil | Lage |
|---|---|
| `.nav-buttons` (PC) | fest oben links, `top` und `left` `--sp-4`, `--z-back`; der Inhalt hält keinen Platz frei |
| `.overlay`, `.learn-confirm` | fest über dem ganzen Schirm |
| Maskottchen, Sprechblase | fest unten links (Handy: unten rechts, über der Leiste) |

Teile eines einzelnen Bausteins stehen in einer eigenen Tabelle „Lage außerhalb des Flusses“ in der Datei des Bausteins.

Dazu ohne Platzbedarf: Hover-Anheben, Schräglage und das Hinausfahren der Seitenleiste (`.sidebar--collapsed`: `translateX(100%)`) per `transform`. Ausnahme: Der aufgefächerte Stapel auf der Startseite ragt beim Hover zur Seite; dafür ist `gap-note` so groß.

### Schrift

**Schriftart `--font` „Lern Sans“** = CMU Sans Serif (Computer Modern wie KaTeX, mit Umlauten, OFL), eingebunden in `css/base.css` per `@font-face` aus `assets/fonts/cmu-sans-serif/`, `font-display: swap`:

| Datei | Stärken |
|---|---|
| `cmu-sans-serif-500-roman.woff2` / `cmu-sans-serif-500-italic.woff2` | 100–500 (normal) |
| `cmu-sans-serif-700-roman.woff2` / `cmu-sans-serif-700-italic.woff2` | 600–900 (fett) |

Rückfall: Segoe UI, Systemschrift. Stärken (Grundregel; nennt eine Tabelle ein Gewicht, gilt die Tabelle): 400 Text · 600 Kontur-Knöpfe, Auswahl, Quizfrage · 700 Hauptknöpfe, Text-Knöpfe, Eyebrows (Pillen `.marker`/`.badge` und `.formula-list__label` der Lernkarte: 600, die Stufen-Pille `.learn-title__level` 700, siehe Tabellen; Beschreibungen in einer Auswahl wie `.level-card__desc`: 400) · 800 Überschriften (`h1`–`h3`), Dialog- und Kartentitel. Eine Klasse geht vor dem Element: `h3.eyebrow` hat 700.

**Handschrift Kalam** (OFL, lokal in `css/base.css` per `@font-face` aus `assets/fonts/kalam/`: `kalam-400-latin.woff2`, `kalam-400-latin-ext.woff2`, `kalam-700-latin.woff2`, `kalam-700-latin-ext.woff2`, je mit `unicode-range` (Latin: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`; Latin-Erweitert: `U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF`); `font-display: swap`; nie von Google Fonts; kein Token, die Regeln schreiben `'Kalam', cursive` direkt), immer **700**: Holzschilder, Titel der Fachseite, Titel der Post-its und Karteikarten, Kapitel-Streifen auf dem Handy, Lernkarten-Kasten (Etikett, „Karte öffnen →“). Sonst nirgends: nicht in Fenstern, Dialogen, Knöpfen mit Rahmen oder Texten. Die Startseite hat statt eines Titels das Logo.

**Tokens für Schrift und Fokus** (`:root` in `css/base.css`; die Tabellen verweisen nur auf diese Namen):

| Token | Wert | wofür |
|---|---|---|
| `--weight-text` | 400 | Text, Beschreibungen |
| `--weight-choice` | 600 | Kontur-Knöpfe, Auswahl, Quizfrage, Pillen |
| `--weight-bold` | 700 | Hauptknöpfe, Text-Knöpfe, Eyebrows, Handschrift fett |
| `--weight-heading` | 800 | Titel |
| `--font-hand` | 'Kalam', cursive | jede Handschrift (Titel der Fachseite, Holzschilder, Willkommensseite, Namen auf Zetteln) |
| `--focus-ring` | 3px solid `--cyan` | `outline` bei `:focus-visible` (alle Elemente) |
| `--focus-offset` | 2px | `outline-offset` bei `:focus-visible` |

Formeln setzt KaTeX in seiner eigenen Schrift, Größen siehe [Formeln](#formeln-katex), „Größen“.

| Token | Größe | Verwendung |
|---|---|---|
| `--fs-xs` | 12 px | Eyebrow, Zähler, Leisten-Beschriftung |
| `--fs-sm` | 14 px | Hinweise, Beschreibungen, kleine Knöpfe, Tipp-Text |
| `--fs-md` | 16 px | Fließtext, Knöpfe, Antworten |
| `--fs-lg` | 18 px | Panel-Titel, Merksatz, Formel auf der Lochkarte, Ergebnis-Kasten der Übung (`.exercise-tip__body--result`) |
| `--fs-xl` | 20 px | Kapiteltitel, Quizfrage, Titel und Satz im Lösungsweg, Handy-Titel |
| `--fs-2xl` | 24 px | Dialog- und Kartentitel, Aufgabe der Übung, Kalam-Titel auf Zetteln |
| `--fs-3xl` | 24–32 px | Seitentitel |
| `--fs-hero` | 32–56 px | Titel der Fachseite |

Schriftgrößen immer aus dieser Skala. Ausnahmen: Werte, die eine Tabelle ausdrücklich nennt (z. B. Ergebnis-Kasten der Übung am Handy 1.3rem, Kapitel-Titel am Handy), Größe relativ zum Text drumherum (`em`, z. B. KaTeX), große Zeichen (✓, ×), Zeichnungen (SVG).

Zeilenhöhe (eigene Werte nur, wo eine Tabelle sie nennt: Tooltip-Blase 1.45, Handschrift-Titel 1.1 (`.hero__title`; Zettel-Titel 1.15), Text der Zettel 1.4 (Karteikarte am Handy 1.35), Quizfrage 1.4 (Handy 1.35), `line-height: 1` an × und Nummern-Kreisen; ohne Tabellenzeile steht sie direkt in der Regel: `--lh-tight` an `.btn` (mit allen Varianten), `.bigcard__title` und `h1`–`h3`, sonst nur, wo eine Tabelle es nennt; `.choice`, `.chip`, `.bottombar__tab`, Lochkarte und `.sbs-row` erben `--lh-normal`): `--lh-tight` (1.2) Knöpfe und Titel, `--lh-normal` (1.5) Oberfläche, `--lh-relaxed` (1.65) Erklärtexte, Merksätze und Sätze im Lösungsweg. Zeilenhöhe ist nie ein Mittel für Abstand.

### Maße, Grenzen, Handy

- Feste Maße, die mehrfach vorkommen oder auf dem Handy anders sein müssen, stehen als Variable: global in `base.css` (`--content-max` 1100 px, `--text-measure` 460 px (Zeilenlänge der Texte in Spielen), `--sidebar-w` 260 px, `--page-pad` = Seitenrand, `--topic-head-h` = Höhe der Handy-Kopfzeile, `--bottombar-h` = Höhe der unteren Leiste mit Safe-Area), sonst oben im Baustein (`--window-width`, `--game-height` …). Fürs Handy wird die Variable umgestellt, nicht die Regel wiederholt. Abgeleitete Maße mit `calc()` aus der Variable.
- **Grenzen der Seite:** Handy bis 600 px (`max-width: 600px`, in JS `PHONE` aus `js/core/phone.js`); niedrige Handys `(max-width: 600px) and (max-height: 760px)` – dort nur Abstände und Größen enger, Aufbau gleich; Seitenleiste startet zugeklappt unter 900 px; 601–1180 px nur für das Raster der Startseite. Nur-PC-Regeln stehen in `@media not (max-width: 600px)`.
- Eigene Grenzen haben nur der Erklär-Player ([Player](design/player.md)) und die Maskottchen-Module. Keine weiteren erfinden.
- Geprüft wird bei 1366 × 768, 1280 × 900, 390 × 844, 375 × 667 und 360 × 640.

### Formen, Schatten, Ebenen, Bewegung

- **Radien** (eigene Werte nur, wo eine Tabelle sie nennt: Tooltip-Ecke 6 px, Kärtchen 10 px): `--r-sm` 8 (×, kleine Kästen) · `--r-md` 12 (Knöpfe, Kästen, Auswahl) · `--r-lg` 16 (Bühne) · `--r-xl` 20 (Dialoge) · `--r-2xl` 24 (zurzeit ungenutzt) · `--r-pill` (Chips, Pillen-Knöpfe). Papier-Teile sind fast eckig: Post-it und Kapitel-Streifen 2 px, Blatt 3 px, Karteikarte und Lernkarte 4 px, Lochkarte 10 px (Eselsohr-Ecke 0), Front des Lernkarten-Kastens 4 4 10 10.
- **Schatten** (`theme.css`): `--shadow-sm` aufliegendes Papier · `--shadow-md` angehoben (Hover) · `--shadow-lg` Dialoge · `--shadow-inset` vertiefte Spielflächen. Für einzelne Teile gibt es benannte Schatten (Werte oben); neue Teile nehmen einen davon. Farbige Leuchteffekte mit `color-mix()` aus `--accent` sind erlaubt.
- **Ebenen** (`z-index`): `--z-raised` 2 · `--z-back` 5 (Kopf, Holzschilder) · `--z-sidebar` 8 (Seitenleiste, Ansichten auf dem Handy) · `--z-float` 9 (Maskottchen über `--mascot-z`) · `--z-bottombar` 10 (untere Leiste) · `--z-overlay` 11 (Dialoge) · `--z-tooltip` 20 (Tooltip, Rückfrage). Keine anderen Zahlen; innerhalb eines Spiels sind kleine Zahlen für die eigene Bühne erlaubt.
- **Bewegung:** `--t-fast` (0,15 s) für Hover: es gehen die Eigenschaften über, die die Hover-Zeile einer Tabelle umstellt (transform, box-shadow, background, border-color, filter, color). `--t-base` (0,25 s) für Auf- und Zuklappen: Seitenleiste und Kapitel-Pfeil (transform), Platz rechts (padding-right). `prefers-reduced-motion`: alle Übergänge 0,01 ms. Dialoge erscheinen mit der gemeinsamen Animation aus `base.css` (kurz vergrößern, 0,18 s), keine eigenen `@keyframes` für Dialoge. `prefers-reduced-motion` schaltet alles ab.

## Akzentfarbe

Jeder farbige Baustein liest **nur `--accent`** (Flächen, Streifen, Ränder) und **`--accent-text`** (Schrift). Beide werden immer zusammen gesetzt, am Baustein oder an einem Eltern-Element:

- Klasse: `accent-blue`, `accent-cyan`, `accent-green`, `accent-amber`, `accent-yellow`, `accent-orange`, `accent-red`, `accent-purple`, `accent-indigo`, `accent-math`, `accent-chemistry`, `accent-german`, `accent-english`, `accent-physics`
- aus JS: `setAccent(el, "blue")` aus `js/core/dom.js`, nie `--accent` allein und nie einen Hex-Wert
- im Periodensystem: `data-category="halogen"` setzt beide auf die Stoffgruppen-Farbe
- ohne Klasse gilt `--cyan` / `--cyan-text` (gesetzt an `:root`)

**Helle Akzentflächen** (steht in einer Tabelle nur „Akzent 18 %“ ohne „auf …“, gilt diese Regel) werden immer mit `color-mix()` auf `--surface` (Karten, Dialoge, Knöpfe) bzw. `--paper` (Blatt, Post-it, Karteikarte, Kapitel-Streifen) gemischt. Es gibt genau fünf Stufen:

| Stufe | Wofür |
|---|---|
| **10 %** | zarte Flächen: Hover von Zeilen, Blatt hinter dem Post-it (hinten) |
| **18 %** | an/aktiv und kleine Flächen: aktiver Tab, Chip an, Pillen, Kreise (A–D; nicht die Nummern der Kärtchen im Player, die sind ohne Fläche), Lochstreifen, Blatt hinter dem Post-it (vorn) |
| **30 %** | Flächen: `.btn--primary`, Titelzeile der Karte, Post-it, Karteikarte, Kapitel-Streifen, Reiter, Play-Punkt der Erklärzeile |
| **42 %** | kräftig: Kopfband des Blatts, Klebestreifen, und **Hover** jeder 30-%-Fläche |
| **100 %** | volle Fläche mit `--on-accent` (Handy-Hauptknöpfe, Quiz-Weiter, runde Knöpfe mit Akzent; nicht: „Fertig“ im Lösungsweg `--success`, „Zurück“ `--surface` mit Rand) |

Hover hebt eine Fläche um eine Stufe, wo die Tabelle eine Hover-Zeile hat (Post-it, Karteikarte und Play-Punkt haben keine: dort Heben, Schatten oder nichts); volle Flächen (100 %) ändern sich bei Hover nicht. **Zweite Farbe beim Mischen:** steht bei einer Mischung keine zweite Farbe, ist sie bei hellen Akzentflächen `--surface` bzw. `--paper` (Regel oben), bei allem anderen `transparent` (Ränder, Schatten, Flächen in anderen Farben wie „`--success` 10 %“). **`--accent-text`** ist für Schrift und für kleine volle Flächen, die wie Schrift wirken (Play-Punkt). **Linien links** an Merksatz, Erinnerung und Merksatz der Lochkarte sind kein Rand: `--accent` voll. **Ränder in Akzentfarbe:** in Ruhe `--accent-text` 40 %, bei Hover, Fokus oder „an“ `--accent` voll. Schatten in Akzentfarbe: 30 % auf `transparent`.

**Feste Farben:**

| Was | Farbe |
|---|---|
| Fach (Post-it, Karteikarte, „Wissen“ in der Leiste) | Fachfarbe: Mathe `--blue`, Chemie `--yellow`, Deutsch `--red`, Englisch `--green`, Physik `--purple` (Klassen `accent-<subject>`) |
| Mathe-Kapitel | Rechenregeln blau, Brüche grün, Potenzen amber, Wurzeln lila, binomische Formeln rot |
| Lernkarten | je Karte die Farbe ihres Kapitels; Tab in der Leiste gelb; das Panel selbst hat keine Farbe |
| Übungen | Panel und Startschirm blau (auch die Stufen-Karten); während der Runde nach Stufe: Einfach blau, Mittel amber, Schwer rot |
| Quiz | lila |
| Spiele | grün |

**Farben mit fester Bedeutung** (gelten zusätzlich zur Akzentfarbe, überall gleich):

| Bedeutung | Fläche | Linie | Schrift |
|---|---|---|---|
| richtig, fertig | `--success` 10 % (Buchstaben-Kreis der richtigen Antwort: `--success` voll) | `--success` | `--success-text` |
| falsch | – | `--neutral` 55 % | ✗ in `--danger-text` |
| Tipp | `--yellow` 10 % | `--yellow` | `--yellow-text` (Knopf „💡 Tipp“) |
| Ergebnis der Übung | `--green` 10 % | `--green` | `--text-strong` |

Mehrere Farben in einem Baustein gibt es sonst nur, wo die Farbe etwas bedeutet: Wortarten-Chips im Satzbeispiel ([Karten](design/cards.md)) und die Rechnungen im Brüche-Erklärer ([Player](design/player.md)).

## Bausteine

Namen nach BEM: `block`, `block__teil`, `block--variant`. Zustände per Modifier (`qz-opt--ok`) oder `[hidden]`. Gemeinsame Bausteine in `css/base.css`, die des Lern-Fensters in `css/learning-window.css`. Knöpfe sind auch als `<a>` erlaubt.

### Variablen-Tabellen

Alles, was ein Baustein zeigt, steht als **Variable an seiner Klasse**. Die Regeln lesen nur diese Variablen. Varianten, Zustände und Handy **überschreiben nur Variablen**.

**Wo was steht:**
- **Werte-Datei** `css/values/<design-file>.css`: genau die Tabellen dieser Design-Datei, Zeile für Zeile. Je Klasse ein Block mit ihren Variablen und PC-Werten; darunter ein Handy-Teil (`@media (max-width: 600px)`, im Player die eigene Grenze) mit den Werten der Spalte Handy. Sonst nichts: keine Eigenschaft, die keine Variable ist.
- **Regel-Dateien** (`base.css`, `pages.css`, `learning-window.css`, `css/engine/…`): nur Regeln, die Variablen lesen (`background: var(--btn-fill)`), dazu Layout-Wörter (`display: flex`, `position: absolute`). Keine Zahl, keine Länge, keine Farbe; Abstände nur als Variable aus der [Abstandstabelle](#abstände).
- **In der CSS steht nur, was die Tabellen sagen.** Was keine Tabelle und keine Regel dieser Richtlinien nennt, gibt es in der CSS nicht. Fehlt ein Wert, wird zuerst die Tabelle ergänzt, dann die Werte-Datei.

**Layout-Wechsel** (was ein Baum mit „PC: … · Handy: …“, „nur PC“ oder „nur Handy“ beschreibt, und jede Eigenschaft, die eine Variante, ein Zustand oder das Handy umstellt, ohne dass eine Tabelle sie nennt) haben keine eigene Tabellenzeile. Ihre Variablen heißen fest nach diesem Schema, der Ruhewert ist der PC-Teil des Baums, das Handy stellt nur die Variable um: `<block>-display` (display; „nur PC“/„nur Handy“: none), `<block>-direction` (flex-direction), `<block>-align` (align-items), `<block>-justify` (justify-content), `<block>-columns` und `<block>-areas` (grid-template-columns, grid-template-areas), `<block>-area` (grid-area), `<block>-rows` (grid-template-rows), `<block>-content-position` (align-content), `<block>-content-align` (justify-items), `<block>-self-horizontal` und `<block>-self-vertical` (justify-self, align-self), `<block>-position` (position), `<block>-flex` (flex), `<block>-cursor` (cursor), `<block>-text` (text-align), `<block>-visibility` (visibility), `<block>-overflow` (overflow), `<block>-outer` (margin-left: auto für „rechts außen“), `<block>-inner`, `<block>-inner-top` … (padding, auch „trägt den Rand“ nur auf einem Gerät oder „Rand 0“ einer Variante), `<block>-gap` (margin-top, wenn sich je Gerät die Beziehung zum Teil davor ändert, weil eins wegfällt), `<block>-gap-left`, `-gap-right`, `-gap-bottom` (margin-left, -right, -bottom), `<block>-wrap` (flex-wrap), `<block>-gutter` (gap, wenn die Kinder je Gerät eine andere Beziehung haben, z. B. untereinander am PC, nebeneinander am Handy), `<block>-width` (width). Namen, die eine Tabelle schon vergibt (z. B. `--sidebar-position` für transform), behalten ihre Bedeutung aus der Tabelle. `<block>` ist der Klassenname ohne Punkt (trägt ein Element mehrere, die, die nur dieses Teil benennt, nicht der allgemeine Baustein: `body.page.page--hub.page--start` → `page-start`, `page--topic` statt `page--with-sidebar`/`page--scroll`, `div.paper.exercise-stage` → `exercise-stage`, `button.qz-next.learn-round` → `qz-next`, `button.learn-quit.head-link` → `learn-quit`; ein Element ohne Klasse: Block des Eltern-Elements plus Tag, z. B. `expl-steps-section`), mit `__` und `--` als ein Bindestrich (`.choice__content` → `choice-content-direction`). Ebenso Lage-Maße von „liegt über“-Teilen: `<block>-top`, `-bottom`, `-left`, `-right`. Die Regel gilt ohne Ausnahme: kein Kurzname (also nicht nur „band“ oder „dots“), sondern immer der Block aus dem Klassennamen.

Beispiel:

```css
/* css/values/base-components.css */
.btn          { --btn-fill: transparent; }
.btn--primary { --btn-fill: color-mix(in srgb, var(--accent) 30%, var(--surface)); }

/* css/values/start-and-subject-pages.css */
.hero__logo { --logo-height: clamp(120px, 20vw, 190px); }
@media (max-width: 600px) { .hero__logo { --logo-height: 72px; } }

/* css/base.css, css/pages.css: nur Regeln */
.btn        { background: var(--btn-fill); }
.hero__logo { height: var(--logo-height); }
```

| Spalte | Bedeutung |
|---|---|
| Klasse | wo die Variable gesetzt wird |
| Variable | `--<block>-<was>` (kurze Namen ohne Block, z. B. `--dot-size`, gibt es, wo Blöcke nie ineinander liegen; derselbe Name an zwei Blöcken ist dann erlaubt) |
| wirkt auf | die CSS-Eigenschaft, die sie liest |
| PC, Handy | gültige CSS-Werte, oder ein Verweis in Worten („wie `.x`“, „aus JS“, „– (Handy: `.learn-round`)“, eine Rechnung in Worten, „Farbe N %“ = `color-mix(in srgb, Farbe N%, transparent)`). „–“: gilt dort nicht (die Regel steht nur im Teil des anderen Geräts; lebt der Baustein auf beiden, gilt dort der Ruhewert). „wie PC“: Handy überschreibt nicht. Eine Variable, die nur ein Zustand setzt, hat in Ruhe den Wert ohne Wirkung (`none`, `0px`; Ebene `--z-overlay`) |

„Akzent 30 %“ und „Akzent-Rand“ sind die Stufen aus [Akzentfarbe](#akzentfarbe) und stehen für den `color-mix()`-Ausdruck von dort. Abstände stehen nie in diesen Tabellen.

### Regeln für das Handy (bis 600 px)

- Bedienhöhe 52 px für alles Antippbare, auch das ×.
- **Kein Hover am Handy.** Hover-Zeilen mit „–“ am Handy bedeuten: Der Handy-Teil stellt die Variable auf den Wert ohne Hover zurück (z. B. `--btn-fill-hover: var(--btn-fill)`). Nennt eine Hover-Zeile einen Handy-Wert (`--card-lift: none`), gilt dieser. **Randfarben:** Die Ruhe-Variable für den Rand ist die Kurzform `border` und taugt nicht zum Zurückstellen. Darum hat jede Klasse mit einer Rand-Hover-Zeile (`--…-border-hover`, wirkt auf `border-color`) eine eigene Zeile für die Randfarbe in Ruhe (`--…-border-color`); am Handy gilt `--…-border-hover: var(--…-border-color)`. Eine Variante, die den Rand umfärbt, setzt auch ihre `--…-border-color`.
- Was nicht passt, scrollt im Inhalt, nie die ganze Seite unter der Leiste. Ausnahme: Scroll-Seiten (`body.page--scroll`, z. B. die Themenseite) scrollen als Ganzes. Scroll-Seiten haben unten Platz für Leiste und Maskottchen (`--bottombar-h` + 120px, Zeile „Platz unten“; trägt `body`).
- Am PC ändert sich durch Handy-Teile nichts (dort `display: none`).
- Niedrige Handys (bis 760 px hoch): nur die Spalte „niedriges Handy“ der Tabelle gilt; Aufbau gleich.

## Formeln (KaTeX)

KaTeX 0.19 liegt in `lib/katex/` und wird mit `renderToString` über die Helfer in `js/core/math.js` gesetzt:

| Helfer | Ergebnis | Wofür |
|---|---|---|
| `MathTex.tex(src, true)` | eigene Zeile, zentriert | Hauptformel (`.math-block`), Herleitungen |
| `MathTex.big(src)` | in der Zeile, volle Größe (`\displaystyle`) | Lochkarten, Beispielzeilen, Lernkarten; Übung: Aufgabe, Rechenzeilen, Regel, Ergebnis |
| `MathTex.html(text)` | Text mit `$…$`-Formeln, klein in der Zeile | Erklärtexte, Tipp und Satz in der Übung |
| `MathTex.html(text, true)` | wie oben, Formeln in voller Größe | Quizfragen, -antworten und der Term `.qz-term` (als `$…$`) |

### Schreibregeln

- **Malpunkt** `\cdot`, nie `*` oder `×`. **Geteilt** in den Daten immer `\div`; das Makro setzt es je Sprache (Deutsch `12 : 4`, Englisch `12 ÷ 4`).
- **Minus** einfach `-`.
- **Brüche** `\frac{a}{b}`; die Größe bestimmt der Helfer. `\dfrac` nur in Tabellen (`array`), sonst werden Zähler und Nenner winzig.
- **Dezimalzahlen** `0\komma5` (Deutsch `0{,}5`, Englisch `0.5`). Tausender: `100\,000`.
- **Wörter in Formeln** nie direkt (auch nicht in `\text{…}`), sondern `\htmlData{i18n=<schlüssel>}{}`; das Wort steht in `i18n/`. `\text{…}` nur für Zeichen ohne Sprache.
- **kgV und ggT** als `\kgV(3, 6)` und `\ggT(12, 18)` (Englisch LCM/HCF). Im Fließtext normal: „kgV“.
- **Klammern um hohe Ausdrücke** `\left( … \right)`. **Herleitungen** mit `\begin{aligned} … &= … \\ &= … \end{aligned}`. **Fragezeichen** im Quiz `= {?}`.
- **Mehrere Formeln untereinander** als `<ul class="math-lines">`, nie mit `<br>`.
- **Umstellen** (Lösungsweg einer Übung): `Gleichung \quad | Operation \;\Rightarrow\; neue Gleichung`, z. B. `3x = 12 \quad | \div 3 \;\Rightarrow\; x = 4`. Höchstens ein Folgepfeil je Schritt. Seiten tauschen ist kein eigener Pfeil: bei `| \div (b - a)` direkt `x = \frac{c}{b - a}` schreiben.
- **Termketten** (Lösungsweg einer Übung): Schritt 1 beginnt mit der Aufgabe (`q = …`), jeder weitere Schritt mit `= …`, anschließend an das letzte Glied des Schritts davor. Zwei Glieder in einem Schritt nur, wenn das zweite reines Ausrechnen des gerade Hingeschriebenen ist.
- Ein Ausdruck ist **ein** TeX-String, kein Mischen von HTML und Formelteilen. In JS-Strings jeden Backslash verdoppeln.
- **Bedingungen** (`für $a \neq 0$`) stehen nur an der Formel einer langen Lochkarte. In Übungen, Quiz und kurzen Lochkarten keine Bedingungen.
- **Einheiten** (Physik) mit schmalem Abstand und aufrecht: `5\,\text{m/s}`, `12\,\text{km}`. Größen kursiv wie Variablen: `v = \frac{s}{t}`.
- **Chemische Formeln** mit der KaTeX-Erweiterung mhchem: `\ce{MgCl2}`, `\ce{Na+}`, `\ce{Mg^2+}`, `\ce{2H2 + O2 -> 2H2O}`, Gleichgewicht `\ce{<=>}`. Die Erweiterung liegt lokal in `lib/katex/` (nie von einem fremden Server); noch ist sie nicht eingebunden.
- Ausnahme Unicode: Bilder (SVG, dort setzt KaTeX nicht) und die Sprechblase des Maskottchens (reiner Text), z. B. `(a − b)²`, H₂O.

### Größen

KaTeX-Standard ist zu klein und zu dünn. `base.css` setzt (nicht entfernen):

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.katex` | `--katex-size` | font-size (jede Formel, relativ zur Umgebung) | 1.1em | wie PC |
| `.katex .msupsub .katex-sizing.reset-size6.size3` | `--katex-high` | font-size (Hochzahlen und Indizes, statt 70 %) | 0.8em | wie PC |
| `.katex .msupsub .mfrac .katex-sizing.reset-size3.size1` | `--katex-high-fraction` | font-size (Brüche im Exponenten) | 0.9em | wie PC |
| `.katex .katex-root .katex-sizing.reset-size6.size1` | `--katex-root` | font-size (Wurzelexponent) | 0.7em | wie PC |
| `.math-lines` | `--math-lines-size` | font-size (Formeln zum Lesen und Vergleichen: Beispiele, Lernkarten, Antworten) | `--fs-lg` | wie PC |

`.katex-display`: `margin: 0`, `padding` aus `pad-formula-block-vertical` und `-seitlich`, waagerecht scrollbar.

```
div.math-block                           Text mittig: eine Hauptformel (MathTex.tex(src, true)); Schriftgröße und Farbe erben
ul.math-lines                            Spalte
  li  (je Zeile)                         Zeile mit Umbruch, Grundlinie
```
Ziel: Hochzahlen mindestens 14 px. Bausteine dürfen KaTeX relativ vergrößern (`em`, z. B. Quiz-Term).

**Makros** (`formulaMacros` in `js/core/math.js`, Texte aus `i18n/` unter `math.formula.…`):

| Makro | Deutsch | Englisch |
|---|---|---|
| `\div` | `\mathbin{:}` | `\div` (÷) |
| `\komma` | `{,}` | `.` |
| `\kgV` | `\operatorname{kgV}` | `\operatorname{LCM}` |
| `\ggT` | `\operatorname{ggT}` | `\operatorname{HCF}` |

## Texte und Sprachen

### Schreiben

- Deutsch, **Du-Form**, kurze Sätze, ein Gedanke pro Satz.
- Anführungszeichen „so“, Auslassung …, Pfeil →, Gedankenstriche sparsam.
- Knöpfe nennen die Handlung: „Quiz starten“, „Ergebnis zeigen“, „Lösungsweg zeigen“, „Weiter →“, „Nochmal“, „Fertig“.
- Quiz-Fragen sind kurz und gleich gebaut („Was tust du?“); die Antworten sind kurze Werkzeuge oder Ergebnisse.

### Alle Texte zentral in `i18n/`

**Jeder Text der Seite steht genau einmal je Sprache, in `i18n/de.json` bzw. `i18n/en.json`.** Wer `de.json` übersetzt, hat die ganze Seite übersetzt. Das gilt für alles: Oberfläche, Katalog, Lochkarten, Lernkarten, Quiz, Übungen, Tipps, Spiele, Erklärungen, Bildtexte, Elementnamen.

- **Keine Sprachkopien** (`*.de.json`, `.de.svg`). Jede Daten-Datei und jedes Bild gibt es einmal.
- **Daten verweisen nur:** `"i18n:<key>"`.
- **Lesbare Schlüssel:** `<subject>.<topic>.<area>.<entry>.<field>`, z. B. `math.basics.punch-card.multiply-before-add.key-fact`. Bereiche: `punch-card`, `flashcard`, `quiz`, `exercise`, `tip`, `game`, `text`. Was Themen teilen, hängt am Fach: `<subject>.explanation.<id>.…`, `<subject>.image.<image>.<n>`, `<subject>.image.word.<name>`, `chemistry.element.<Symbol>`.
- **SVG:** jeder `<text>` ist leer und trägt `data-i18n="<subject>.image.…"`.
- **HTML:** `data-i18n="key"`, `data-i18n-html` (mit Markup), `data-i18n-attr="aria-label:key"`.
- **Formeln werden nicht übersetzt**; nur die Schreibweise wechselt über Makros ([Formeln](#formeln-katex)). Wörter in Formeln unter `….formula.word-<n>`.
- **Neue Texte** zuerst in `de.json`, dann in `en.json`. Fehlt ein englischer Inhaltstext, zeigt die Seite den deutschen; Oberflächentexte braucht jede Sprache vollständig.
- `npm test` prüft: keine Sprachkopien, jeder Schlüssel existiert, kein Inhaltsschlüssel ungenutzt, SVG-Texte leer, Platzhalter `{name}` gleich in jeder Sprache.

## Chemie-Notation

- Summenformeln, Ionen und Reaktionsgleichungen mit KaTeX nach den [Schreibregeln](#schreibregeln) (`\ce{H2O}`, `\ce{Na+}`), überall außer in Bildern. In Bildern (SVG) als Unicode-Text: H₂O, CO₂, Na⁺, Cl⁻, Mg²⁺. Viele Formeln in Texten stehen noch als Unicode und werden nach und nach umgestellt.
- Elementsymbole mit großem Anfangsbuchstaben, Elementnamen auf Deutsch („Natrium“). Ein einzelnes Elementsymbol im Fließtext („das Element Na“) ist ein Wort, keine Formel.
- Bindungsstriche: in KaTeX `\ce{Cl-Cl}`, `\ce{O=O}`, `\ce{N#N}`; in Bildern Cl–Cl (Halbgeviertstrich), O=O, N≡N.
- Farben der Stoffgruppen nur über `data-category` und die Tokens `--c-alkali` … aus `css/theme.css`.

## Barrierefreiheit

- Alles Klickbare ist ein `<button>` oder `<a>`, nie ein `<div>` mit Klick-Handler. Ausnahme: der Kapitel-Kopf `header.rule-section__head` am Handy (JS setzt `role="button"`, `tabindex="0"`, `aria-expanded`), weil er am PC kein Knopf ist.
- Sichtbarer Fokus global aus `:focus-visible`: Ring 3 px `--cyan`, Abstand 2 px. Nicht entfernen, außer bei Lochkarten: Sie zeigen den Fokus als farbigen Umriss wie beim Hover.
- Dialoge: Fokus beim Öffnen auf das ×, in Ansichten ohne × auf die erste Wahl. Ausnahme Startschirm von Quiz und Übung: Fokus auf dem ersten Chip bzw. der ersten freien Stufe ([Lern-Fenster](design/learning-window.md)). Escape schließt.
- Farbe nie als einzige Information: Antworten haben zusätzlich ✓ und ✗. Die Fortschrittspunkte unterscheiden richtig und falsch zusätzlich durch die Form (voll / Ring).
- Kontrast: Schrift mindestens 4,5:1 (ab 24 px oder 18,66 px fett 3:1).
- `prefers-reduced-motion` schaltet Animationen ab (global in `base.css`, Maskottchen zeigen Standbilder).
