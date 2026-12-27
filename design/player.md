# Erklär-Player

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [steps.md](steps.md).
Beschreibt: `css/engine/explainer.css`.
**Werte:** `css/values/player.css`.
**Inhalte:** Schritte und Titel in `data/explain/<id>.json`, Texte unter `<subject>.explanation.<id>.…`; die Bühne (was gezeichnet wird und wie es sich bewegt) ist Code in `js/explain/<id>.js`. Welche Erklärung zu welchem Modul gehört: `data/catalog.json` (`explain`). Aufbau: [data.md](data.md#erklärungen).

- **Player:** `js/engine/explainer.js` + `css/engine/explainer.css` (Dialog, Navigation, Erzähler, Deep-Links). Er legt `#explOverlay` selbst an. Welche Erklärungen eine Seite lädt, steht im Katalog (`explain: [...]`). Geöffnet wird er über `.sbs-button`, `.sbs-row` oder `data-explain`.
- **Dialog** `.dialog.expl-dialog.accent-<x>`: 900 px (mit `wide: true` 1180 px, Klasse `expl-dialog--wide`; zurzeit nutzt keine Erklärung das).

**PC**
```
┌───────────────────────────────────────────────────────────────┐
│ Addieren und Subtrahieren  Erst gleiche Nenner …          [×] │
│ ┌─────────────────────────────────┐ ┌───────────────────────┐ │
│ │                                 │ │ (Fig) SCHRITT 1 VON 5 │ │
│ │                                 │ │       Vorab           │ │
│ │            Bühne                │ │ ┌───────────────────┐ │ │
│ │            (SVG)                │ │ │ 1 Bei gleichem …  │ │ │
│ │                                 │ │ └───────────────────┘ │ │
│ │                                 │ │ ┌───────────────────┐ │ │
│ │                                 │ │ │ ! Merkkasten      │ │ │
│ │                                 │ │ └───────────────────┘ │ │
│ │                                 │ │ ───────────────────── │ │
│ │                                 │ │ [←Zurück][↻][Weiter→] │ │
│ └─────────────────────────────────┘ └───────────────────────┘ │
└───────────────────────────────────────────────────────────────┘
```
**Handy** (Hochformat bis 860 px und alles bis 560 px)
```
┌──────────────────────────────┐
│ Erweitern und Kürzen     [×] │
│ ┌──────────────────────────┐ │
│ │      Bühne (SVG)         │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ (Fig) SCHRITT 1 VON 3    │ │
│ │       Vorab              │ │
│ │ ┌──────────────────────┐ │ │
│ │ │ 1 Zähler und Nenner …│ │ │
│ │ └──────────────────────┘ │ │
│ │ ──────────────────────── │ │
│ │ [← Zurück] [↻] [Weiter→] │ │   ← ohne Punkte (Textkarte < 400 px)
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
```
div.dialog.expl-dialog                   Spalte
  header.expl-dialog__head               Zeile    ← Titelzeile
    div.expl-dialog__title               Zeile mit Umbruch, Grundlinie, füllt den Rest
      h2.expl-dialog__title
      span.muted  (Untertitel)           fällt weg im schmalen Player (eigene Grenze, auch 601–860 px Hochformat)
    button.close                         rechts außen
  div.expl                               Raster (Spalten Bühne 1.35 Teile | Textkarte 1 Teil, mindestens 300 px; eine Zeile `minmax(0, 1fr)`; Bühne und Textkarte `min-height: 0`)
                                         breit: `flex: 1 1 auto` (der Dialog ist fest hoch, `--dialog-height`) · schmal: füllt den Rest
                                         Player schmal: Raster (eine Spalte; Zeilen `minmax(0, 2fr) minmax(0, 3fr)`: Bühne oben 40 %, Textkarte darunter 60 %, in jedem Schritt gleich hoch)
    div.expl-stage                       Zeile, mittig
      svg                                volle Breite; Höhe aus dem Seitenverhältnis seiner `viewBox` (meist 600 × 340); in der [Lösungsweg-Bühne](#lösungsweg-bühne) `hidden` oder als Bild in deren `div.expl-lines__image`
      div.expl-lines.expl-lines--solution  nur in der [Lösungsweg-Bühne](#lösungsweg-bühne) (Probetest und Lernkarten-Schritte in ihrem Aufbau), statt des SVG: HTML, volle Breite
    div.expl-card                        Textkarte: Aufbau und Werte in [Schritte](steps.md)
```
Im Player heißen die Spalten „breit“ und „schmal“: Er schaltet nach seinen eigenen Grenzen um, nicht bei 600 px.

| Klasse | Variable | wirkt auf | breit | schmal (eigene Grenzen des Players, unten) |
|---|---|---|---|---|
| `.expl-dialog__title` | `--player-title` | font-size (Gewicht 800) | `--fs-2xl` | wie breit |
| `.expl-dialog__head .muted` | `--player-below` | font-size | `--fs-sm` | – |
| `.expl-dialog__head .muted` | `--player-below-color` | color | `--text-muted` | – |
| `.expl` | `--columns` | grid-template-columns | 1.35fr minmax(300px, 1fr) (bis 1100 px: 1fr minmax(300px, 1fr)) | 1fr |
| `.expl-stage` | `--stage-fill` | background | `--surface-sunken` | wie breit |
| `.expl-stage` | `--stage-border` | border | 1px solid `--border` | wie breit |
| `.expl-stage` | `--stage-radius` | border-radius | `--r-lg` | wie breit |
| `.expl-stage` | `--stage-height` | max-height des SVG | none | 100% (die Bühne ist fest hoch, siehe `--expl-rows`) |
| `.expl` | `--expl-rows` | grid-template-rows | minmax(0, 1fr) | minmax(0, 2fr) minmax(0, 3fr) |
| `.expl-dialog` | `--dialog-height` | height | 540px | 100dvh − 2 × Rand Overlay |

Bühne und Textkarte sind gleich hoch. Der Player ist auf dem PC immer 540 px hoch, bei jeder Erklärung und jedem Schritt (höchstens `--window-height`); hat ein Schritt weniger Text, bleibt unten Luft. Passt der Text eines Schritts nicht hinein, wird der Schritt geteilt; nur in einem niedrigeren Fenster scrollt `.expl-steps`. Ist die Textkarte schmaler als 400 px, fallen nur die Punkte weg und die Knöpfe werden seitlich schmaler; die Beschriftung bleibt.

- **Grenzen** (eigene, nur im Player):
  - `(max-width: 1100px)`: Spalten `1fr minmax(300px, 1fr)` (gleich breit, die Textspalte mindestens 300 px).
  - `(max-width: 860px) and (orientation: portrait), (max-width: 560px)`: eine Spalte (Bühne oben 40 %, Textkarte 60 % der Höhe von `.expl`, fest in jedem Schritt; Bild und Rechnung umschalten), Dialog volle Breite und Bildschirmhöhe minus Overlay-Rand, Rand: Dialog (Handy), Untertitel aus.
  - `(max-width: 600px) and (max-height: 760px)`: Rand des Dialogs `--sp-3`.
  - `@container (max-width: 400px)` auf der Textkarte, nur im Player (`.expl-dialog .expl-nav`, nicht im Lösungsweg): Punkte aus, Knöpfe seitlich schmaler, Beschriftung bleibt.
- **Eine Erklärung = eine Datei** `js/explain/<id>.js` (die ID ist der Dateiname): `export default { accent, scenes: [{ run }], phone, tools, wide, prepare, zoom }`. Laden, Handy-Fassung wählen und beim Blättern abbrechen macht `js/engine/stage.js` (`loadStage(id, ctx, crops)` → `{ count, play(svg, n), stop() }`; `crops` aus `cropsOf(id, scenes)`, siehe „Ausschnitt der Bühne“). Die Maße der ganzen Fläche stehen nur in `js/engine/stage-size.js` (`STAGE_SIZE`). der Player hängt die Bühne über `onShow` des stepPlayer an. Texte in `i18n/<lang>.json` unter `<subject>.explanation.<id>.…`; `data/explain/<id>.json` verweist nur darauf, im Code nur `D.t("key")`. `tools` erweitert den Werkzeugkasten (z. B. `chemistryTools` aus `js/engine/molecule.js`). `zoom: true` schaltet [Bild und Rechnung umschalten](#bild-und-rechnung-umschalten) ein (setzt `planeExplanation` in `js/explain/coordinate-plane.js`).
- **Szene:** im Code `{ run: async function (D) { … } }`, in der Textdatei `{ title, text }`. `text` ist kurzes HTML: Schritte als Kärtchen `<ol class="steps steps--cards"><li>…</li></ol>` (mit Nummern, Reihenfolge) oder `<ul>` (ohne Reihenfolge, leerer Kreis; Chemie), die Hinweis-Karte als `<p class="hint">` (wie viele Karten: Skill `schuelergerecht-erklaeren`; Aufbau und Aussehen: [Schritte](steps.md)). Fett ohne Farbe mit `<strong>`; Wörter in der Farbe einer Rechnung mit `<b class="st-…">`.
- `run` zeichnet in das SVG (`viewBox 0 0 600 340`) mit dem Werkzeugkasten `D`: `el`, `txt`, `tween`, `wait`, `fadeIn`, `makeAtom`/`buildAtom`/`showAll`/`markOuter`, `miniTable` (`mark(fn, "row"|"col"|"on"|"hot"|"dim")`), `sparkle`, `cheer`/`calm`, `t`. Alle Animationen über `D.tween`/`D.wait`, damit der Player sie beim Blättern abbrechen kann.
- **Ausschnitt der Bühne:** Die Bühne zeigt nicht die ganze Fläche (PC 600 × 340, Handy 260 × 270), sondern je Szene einen Ausschnitt um ihren Inhalt, für PC und Handy getrennt. Das Werkzeug `npm run fit-drawings` bestimmt ihn nach dem Schreiben oder Ändern und schreiben ihn in die Daten (`viewBox` und `phoneViewBox` je Szene); die Seite misst nichts, `stage.js` setzt nur den gespeicherten Wert. Ohne Wert zeigt die Bühne die ganze Fläche. Gemessen wird eine Szene von ihrem Anfang bis zu ihrem Ende: `stage.js` setzt am `svg` `data-scene` (Nummer ab 0) beim Start und `data-scene-done`, wenn `run` fertig ist.

  | Werkzeug | für | schreibt in | Regel |
  |---|---|---|---|
  | `npm run fit-drawings [id …]` (`tools/fit-drawings.js`) | Bilder: Szenen der Erklärungen | `scenes[]` von `data/explain/<id>.json` ([Daten: Erklärungen](data.md#erklärungen)) | Alles, was die Szene im Lauf zeigt (bewegte Teile an jeder Stelle), plus Rand, mittig, ohne Obergrenze für die Vergrößerung. Nie größer als die ganze Fläche und immer innerhalb von ihr: Bilder sind für die Fläche gezeichnet und werden nur vergrößert. Eine Szene nur aus Formelzeilen bekommt die Regel der Formeln: Formeln plus Rand, mittig, höchstens 1,6-fach vergrößert (Ausschnitt mindestens PC 375 × 213, Handy 163 × 169), so gilt die Schriftgröße der Klasse `.expl-lines`; nur zu große Formeln machen den Ausschnitt größer und die Schrift kleiner, auf dem Handy höchstens auf 80 % (Ausschnitt höchstens 325 × 338). Braucht es mehr, schreibt das Werkzeug für die Szene keinen Wert und nennt den Grund (Zeile zu breit oder zu viele Zeilen). Eine Szene, die selbst zoomt (setzt die `viewBox`, z. B. Linse, Schatten), bekommt keinen Ausschnitt; das Werkzeug meldet sie. Nicht mitgezählt: Funkeln (`.spark`), Unsichtbares (Deckkraft 0, ohne Füllung und Strich); im `foreignObject` zählen nur ganze Formeln und ganze Bilder (`.katex-html`, `.expl-image svg`, `.step-arrow svg`). |

  Jeder Ausschnitt hat das Seitenverhältnis der ganzen Fläche (PC 600 : 340, Handy 260 : 270); das Werkzeug vergrößert ihn dafür in Breite oder Höhe. So bleiben Bühne und Dialog in jedem Schritt gleich groß. Rand: PC 16, Handy 10 (Einheiten der Fläche). Messen und Regel: `tools/stage-crop.js`.
- **Handy-Fassung im Hochformat:** jede Erklärung hat `phone: { viewBox: "0 0 260 270", scenes }` (gleich viele Szenen). Auf dem Handy (bis 600 px, `PHONE` aus `js/core/phone.js`; nur `stage.js` fragt das ab, nie ein Skript) setzt `stage.js` diese viewBox und `expl-stage--tall`. Die Szenen werden einmal geschrieben (`scenes(M)`), Lage und Größe kommen aus einem **Maßblatt** je Bühne (`PC`, `PHONE`). Schrift nicht von Hand verkleinern, sondern umstellen (untereinander statt nebeneinander, Beschriftung unter das Bild, lange Sätze zweizeilig); Zeichnungen dürfen kleiner werden. Eine Formelzeile, die breiter ist als die Bühne, verkleinert der Ausschnitt (siehe „Ausschnitt der Bühne“). Größen nur für die Handy-Bühne stehen in `explainer.css` unter `.expl-stage.expl-stage--tall …`. Der PC bleibt pixelgleich.
- **Beschriftungen als SVG-Text auf der PC-Bühne** (Übergang, nur für Bühnen, die noch nicht auf KaTeX umgestellt sind, heute Physik und Chemie: `.note`, `.count`, `.formula-tag`, `.col-head`, Uhr/Strecke): schwarz und 20 px. Ausgenommen: farbige Beschriftungen mit Bedeutung, Flächentexte `.area-text`, `wide`-Erklärungen und die Handy-Bühne. Neue Bühnen schreiben nach [Schrift und Farben auf der Bühne](#schrift-und-farben-auf-der-bühne) alles in KaTeX.
- **Brüche** (`js/explain/fraction-calculation.js`): Rechnungen als Zeilen aus `fr(numerator, denominator)`, ausgerichtet am ersten „=“. Erlaubte Farbwörter in den Rechenzeilen sind nur `red`, `purple`, `blue`, `green`, `yellow`, `orange`, `dark` ([Schrift und Farben auf der Bühne](#schrift-und-farben-auf-der-bühne)); ein anderes Wort zeichnet die Stelle ohne Farbe und gibt eine Warnung (`console.warn`). Die Farben selbst stehen nur in der CSS (`--st-…`, dazu `--expl-lines-dark: var(--text)` und `--expl-lines-faded: var(--draw-faded)` auf `.expl-dialog`); der Code liest sie zur Laufzeit und hat keine eigenen Farbwerte. Weil KaTeX nur Hex-Farben annimmt, sind diese Tokens Hex-Werte, nie `color-mix`.
- **Keine Farben im Zeichencode.** Füllungen und Linien kommen aus Klassen in `explainer.css` (`.frame`, `.guide`, `.area-a2`, …), Farben als Variablen oben im `.expl-dialog`-Block. Atome färbt `makeAtom(x, y, { tone })` (Stoffgruppe oder `green`/`rose`/`purple`/`blue`/`red` → Klasse `tone-…`). Mit `valence: true` (Oktettregel) liegen alle Elektronen in einer eigenen Ebene über allen Linien (`g.e-layer`), die Elektronen innerer Schalen sind grau (`.e.inner`, `markOuter` setzt das), die Valenzelektronen gelb, ein bindendes Paar grün (`.e.bond`), der freie Platz deutlich (`.seat.open`: hellgelb gefüllt, gestrichelt in `--st-yellow`). Ionen (Ionenbindung) wie die Atome im Bindungsfilm, ohne Gesicht: helle Scheibe `.ion-bg` (`--paper`), Ring `.ion-ring` (`--cyan`), Kern `.atom-core` in der Farbe von `tone-…`, darin das Ladungszeichen als weiße Linie `.ion-sign`; Kation kleiner als Anion. Ein Ionengitter steht in `.lattice-frame` (Fläche und gestrichelter Rand in `--electron`), Anziehen und Abstoßen zeigen leise Doppelpfeile `.pull` (`--text` 55 %). `text-anchor` setzen die Klassen; andere Ausrichtung über `.text-start`/`.text-end`. Zur Laufzeit berechnete Schriftgrößen: `--fs` bei `.num-step`/`.num-result`, sonst das Attribut `font-size`.
- Lernweg auf der Periodensystem-Seite: Stoffgruppen → Periodensystem lesen → Lewis-Schreibweise → Oktettregel.

## Bühne: Farben, Werte, Regeln (`css/engine/explainer.css`)

Die Zeichnungen der Szenen bekommen ihr Aussehen nur aus Klassen. Drei Dateien, streng getrennt:

| Datei | enthält | enthält nie |
|---|---|---|
| `css/theme.css` | jede Farbe der Bühne als Token (Tabelle unten), Gruppe „Bühne“ | Klassen |
| `css/values/player.css` | je Bühnen-Klasse ihre Variablen (Farbe als `var(--<token>)`, Strichbreite, Schriftgröße, Deckkraft, Strichmuster) | Farbwerte (`#…`, `rgb…`) |
| `css/engine/explainer.css` | die Regeln: jede Eigenschaft liest eine Variable | Zahlen und Farben, außer CSS-Mechanik (Grundsatz 4) |

**Farb-Tokens der Bühne (`css/theme.css`).** Jeder Farbwert der Bühne ist genau eines dieser Tokens. Wo der Wert schon ein Token der Palette ist, gilt dieses (kein neues). Rollen-Tokens wie `--text-strong` werden für Zeichnungen nicht benutzt, auch bei gleichem Wert.

| Wert | Token |
|---|---|
| `#000` | `--black` |
| `#fff`, `#ffffff` | `--shine` |
| `#fffdf5` | `--paper` |
| `#94a3b8` | `--neutral` |
| `#f59e0b` | `--amber` |
| `#fbbf24` | `--yellow` |
| `#92400e` | `--amber-text` |
| `#1d4ed8` | `--blue-text` |
| `#991b1b` | `--red-text` |
| `#9a3412` | `--orange-text` |
| `#f8fafc` · `#e2e8f0` · `#cbd5e1` · `#64748b` · `#475569` · `#334155` · `#1e293b` · `#0f172a` | `--draw-slate-50` · `-200` · `-300` · `-500` · `-600` · `-700` · `-800` · `-900` |
| `#9ca3af` | `--draw-gray-400` |
| `#bfdbfe` · `#93c5fd` · `#3b82f6` · `#2563eb` · `#1e40af` · `#1e3a8a` | `--draw-blue-200` · `-300` · `-500` · `-600` · `-800` · `-900` |
| `#e0f2fe` · `#38bdf8` | `--draw-sky-100` · `-400` |
| `#ecfeff` · `#67e8f9` · `#0e7490` | `--draw-cyan-50` · `-300` · `-700` |
| `#4ade80` · `#16a34a` | `--draw-green-400` · `-600` |
| `#03bc03` | `--draw-green-vivid` |
| `#fef08a` · `#fde047` · `#facc15` · `#eab308` · `#ca8a04` · `#a16207` | `--draw-yellow-200` · `-300` · `-400` · `-500` · `-600` · `-700` |
| `#fde68a` · `#d97706` · `#b45309` | `--draw-amber-200` · `-600` · `-700` |
| `#56637a8c` (grau ab Zeile 2 der Rechnungen) | `--draw-faded` |
| `#f97316` | `--draw-orange-500` |
| `#ef4444` · `#dc2626` | `--draw-red-500` · `-600` |
| `#fb7185` | `--draw-rose-400` |
| `#f9a8d4` · `#be185d` | `--draw-pink-300` · `-700` |
| `#9333ea` | `--draw-purple-600` |
| `#d6a26a` · `#e8c094` · `#b98048` · `#c08a54` | `--draw-wood-front` · `--draw-wood-top` · `--draw-wood-side` · `--draw-wood` |
| `#e7d9c3` · `#d6c7ad` · `#a8916f` | `--draw-earth-light` · `--draw-earth` · `--draw-earth-dark` |
| `#d4dae3` · `#eef2f7` | `--draw-plate` · `--draw-plate-shine` |
| `rgba(15, 23, 42, 0.35)` | `color-mix(in srgb, var(--draw-slate-900) 35%, transparent)` (in der Werte-Datei) |

Stoffgruppen-Farben (gebraucht von `tone-…`) stehen ebenfalls in `css/theme.css`:

| Stoffgruppe | Farbe | Schrift (`…-text`) |
|---|---|---|
| `--c-alkali` | `--red` | `--red-text` |
| `--c-alkaline-earth` | `--orange` | `--orange-text` |
| `--c-transition-metal` | `--yellow` | `--yellow-text` |
| `--c-metal` | `#a3e635` | `#3f6212` |
| `--c-metalloid` | `#34d399` | `--green-text` |
| `--c-nonmetal` | `--cyan` | `--cyan-text` |
| `--c-halogen` | `--blue` | `--blue-text` |
| `--c-noble-gas` | `--purple` | `--purple-text` |
| `--c-lanthanoid` | `#f472b6` | `#9d174d` |
| `--c-actinoid` | `#e879f9` | `#86198f` |

Weitere feste Farben in diesen Gruppen gibt es nicht.

**Variablen der Werte-Datei (`css/values/player.css`), Namensregel ohne Ausnahme.** Die Werte-Datei setzt je Selektor Variablen, die Regel liest sie.
- Name: `--<Klasse>-<Eigenschaft>`. `<Klasse>` = die letzte Klasse des Selektors ohne Punkt, `__` und `--` werden `-` (`.cubes--wood .cube__front` → `cube-front`; `.lamp-symbol.is-on` → `lamp-symbol`).
- `<Eigenschaft>`: `fill` → `fill`, `stroke` → `stroke`, `stroke-width` → `line`, `stroke-dasharray` → `dash`, `font-size` → `size`, `font-weight` → `weight`, `opacity` → `opacity`, Dauer eines Übergangs (`transition`) → `time` (z. B. `.pt rect` → `--pt-time: 0.35s`, die Regel schreibt `transition: fill var(--pt-time) ease, opacity var(--pt-time) ease`), `fill-opacity` → `fill-opacity`, `stroke-opacity` → `stroke-opacity`, `stop-color` → `stop`, `stop-opacity` → `stop-opacity`, `filter` → `glow`, `font-style` → `style`, `color` → `color`, `column-gap` → `column-gap`, `row-gap` → `row-gap`.
- Gewichte über `--weight-text`/`--weight-choice`/`--weight-bold`/`--weight-heading`; 900 bleibt als Zahl in der Werte-Datei.
- Beispiel: Werte: `.cubes--wood .cube__front { --cube-front-fill: var(--draw-wood-front); --cube-front-stroke: var(--amber-text); }`, Regel: `.expl-stage .cube__front { fill: var(--cube-front-fill); stroke: var(--cube-front-stroke); }`.
- Die gemeinsamen Variablen der Bühne stehen in der Werte-Datei, mit Tokens:

  | Variable | gesetzt an | Wert |
  |---|---|---|
  | `--electron` | `.expl-dialog` | `--yellow` |
  | `--electron-stroke` | `.expl-dialog` | `--amber-text` |
  | `--electron-inner` | `.expl-dialog` | `--draw-stone-300` (Elektronen der inneren Schalen, Oktettregel: `.e.inner`) |
  | `--electron-inner-stroke` | `.expl-dialog` | `--draw-stone-400` |
  | `--electron-bond-stroke` | `.expl-dialog` | `--draw-green-900` (bindendes Elektronenpaar `.e.bond`, Füllung `--st-green`) |
  | `--ring` | `.expl-dialog` | `--draw-slate-600` |
  | `--pt-row` | `.expl-dialog` | `--draw-amber-600` (Periode, wie im Bild der Lernkarte) |
  | `--pt-col` | `.expl-dialog` | `--st-blue` (Hauptgruppe, wie im Bild der Lernkarte) |
  | `--pt-cell` | `.expl-dialog` | `--draw-slate-700` |
  | `--pt-symbol` | `.expl-dialog` | `--draw-slate-300` |
  | `--pt-hot` | `.expl-dialog` | `--shine` |
  | `--atom-green` | `.expl-dialog` | `--draw-green-400` |
  | `--atom-rose` | `.expl-dialog` | `--draw-rose-400` |
  | `--spark` | `.expl-dialog` | `--draw-yellow-300` |
  | `--magnet` | `.expl-dialog` | `--draw-gray-400` |
  | `--magnet-north` | `.expl-dialog` | `--draw-red-500` |
  | `--magnet-south` | `.expl-dialog` | `--draw-blue-500` |
  | `--plate` | `.expl-dialog` | `--draw-plate` |
  | `--plate-shine` | `.expl-dialog` | `--draw-plate-shine` |
  | `--line-soft` | `.expl-dialog` | `--neutral` |
  | `--area-orange` | `.expl-dialog` | `--draw-orange-500` |
  | `--label-light` | `.expl-dialog` | `--shine` |
  | `--st-red` | `.expl-dialog` | `--draw-red-600` |
  | `--st-purple` | `.expl-dialog` | `--draw-purple-600` |
  | `--st-blue` | `.expl-dialog` | `--draw-blue-600` |
  | `--st-green` | `.expl-dialog` | `--draw-green-vivid` |
  | `--st-yellow` | `.expl-dialog` | `--draw-yellow-600` |
  | `--st-orange` | `.expl-dialog` | `--draw-amber-700` |
  | `--tone` | den `tone-…`-Klassen (`.expl-stage .tone-green` …) | `--atom-green`, `--atom-rose`, `--purple`, `--blue`, je Stoffgruppe `--c-…`; lesen `.atom-core` und `.charge` |
  | `--sum-chip-tone` | `.expl-stage .sum-chip--red`, `--green`, `--blue` (Zusammenfassung der Oktettregel) | `--st-red`, `--st-green`, `--st-blue`; lesen `.sum-chip` (Fläche 14 % auf `--surface`), `.sum-chip__text`, `.sum-chip__dot`, `.sum-chip__pair` |
  | `--particle-cold`, `--particle-warm` | `.expl-stage .particle` | `--draw-blue-500`, `--draw-red-500` |
  | `--pt-card-fill` | `.expl-stage .pt-card` und `.pt-card--…` (Kästchen des Periodensystems im Stil der Lernkarte, Periodensystem) | grau `--draw-slate-300`; `.pt-card--period` `--pt-row`, `.pt-card--period-light` `--draw-amber-200`, `.pt-card--group` `--pt-col`, `.pt-card--group-light` `--draw-sky-400` 45 % auf `--surface`, `.pt-card--metal` `--st-purple`, `.pt-card--metal-light` 22 %, `.pt-card--nonmetal` `--st-green`, `.pt-card--nonmetal-light` 28 %, `.pt-card--en-1` bis `.pt-card--en-5` `--st-red` 14/30/48/70/100 % (je dunkler, desto größer die Elektronegativität) |
  | `--pt-card-frame-fill`, `--pt-card-frame-stroke`, `--pt-card-frame-line` | `.expl-stage .pt-card-frame--period`, `.pt-card-frame--group` (Rahmen um Periode und Hauptgruppe) | Periode: `none`, `--pt-row`, 2.5; Hauptgruppe: `--draw-sky-100`, `--pt-col`, 2.5 |
  | `--pt-card-head-…` | `.expl-stage .pt-card__head`, `.pt-card__head--group`, `.pt-card__head--small` (Handy) (I bis VIII über den Spalten) | `--text-muted` (Hauptgruppe im Rahmen `--pt-col`), 14px (Handy 9px), `--weight-bold` |
  | `--pt-card-sym-…` | `.expl-stage .pt-card__sym`, `.pt-card__sym--small` (Handy), `.pt-card__sym--muted` (graue Kästchen), `.pt-card__sym--dark` (helle Elektronegativität) | `--shine`, 14px (Handy 9px), `--weight-bold`; `--text-muted`; `--st-red` 60 % auf `--black` |
  | `--trend-arrow-fill` | `.expl-stage .trend-arrow--group`, `.trend-arrow--period`, `.trend-arrow--metal`, `.trend-arrow--nonmetal`, `.trend-arrow--en` (breite Pfeile mit Text, Zusammenfassung und Elektronegativität) | `--pt-col`, `--pt-row`, `--st-purple`, `--st-green`, `--st-red` |
  | `--trend-arrow-text-…` | `.expl-stage .trend-arrow__text`, `.trend-arrow__text--small` (Handy) | `--shine`, 15px (Handy 10px), `--weight-bold` |
  | `--lewis-line`, `--lewis-line-width` | `.expl-stage .lewis-pair`, `.lewis-bond`, `.lewis-arrow` (Lewis-Schreibweise: Elektronenpaar als Strich, bindendes Paar, Pfeil) | `--st-yellow` 4; `--st-green` 5; `--text-muted` 3 |
  | `--lewis-label-fill`, `--lewis-label-size`, `--lewis-label-weight` | `.expl-stage .lewis-label`, `.lewis-label--sub`, `.lewis-label--small` (Handy) | `--text`, 20px, `--weight-bold`; Zusatz `--text-muted` 15px; Handy 15px, Zusatz 11px |
  | `--atom3d-stop-color`, `--atom3d-stop-opacity` | `.expl-stage .atom3d-stop--<verlauf>-<n>` (Farbstufen der Verläufe des aufgeschnittenen Atoms, Schalenmodell Vorab; Verläufe `shell`, `cut`, `band`, `proton`, `neutron`, `electron`, `valence`, `shine`) | Kugel `--draw-cyan-50` → `--draw-cyan-300` → `--draw-cyan-700`; Schnittfläche `--shine` → `--draw-slate-200`; Rand der Valenzschale `--draw-cyan-50` → `--draw-cyan-300` 60 %; Proton `--draw-red-500` 30 % auf `--shine` → `--draw-red-500` → `--red-text`; Neutron `--draw-slate-50` → Mitte `--draw-slate-300`/`--draw-slate-500` → `--draw-slate-600`; Elektron `--draw-slate-50` → `--electron-inner` → `--draw-stone-400` 70 % auf `--black`; Valenzelektron `--draw-yellow-200` 40 % auf `--shine` → `--draw-yellow-400` → `--draw-yellow-700`; Lichtfleck `--shine` mit Deckkraft 0.75 → 0.35 → 0 |
  | `--atom3d-line`, `--atom3d-line-width`, `--atom3d-line-opacity` | `.expl-stage .atom3d__band`, `__cut`, `__shell`, `__glow`, `__valence` (Ränder und Schalen der Schnittfläche) | `--draw-cyan-600` 1.5; `--draw-cyan-300` 1; `--draw-slate-500` 1.5; `--cyan` 6, Deckkraft 0.35; `--draw-cyan-600` 2.5 |
  | `--atom3d-shadow-fill`, `--atom3d-shadow-opacity` | `.expl-stage .atom3d__shadow` (weicher Schatten unter der Kugel) | `--black`, 0.12 |
  | `--atom3d-plus-…` | `.expl-stage .atom3d__plus` („+“ auf den Protonen) | `--shine`, 11px, `--weight-bold` |
  | `--atom3d-tag-color` | `.expl-stage .atom3d-tag--core`, `.atom3d-tag--shell`, `.atom3d-tag--valence`, `.atom3d-tag--outer` und `.atom3d-tag__text--…` (Beschriftungslinie und Text) | Atomkern `--st-red` (Protonen `--red-text`, Neutronen `--draw-slate-500`); Atomhülle `--draw-slate-700` (Zeilen darunter `--draw-slate-600`); Valenzelektron `--st-yellow`; Valenzschale `--draw-cyan-600` |
  | `--atom3d-tag-size`, `--atom3d-tag-weight`, `--atom3d-tag-line` | `.expl-stage .atom3d-tag__text`, `.atom3d-tag__text--sub`, `.atom3d-tag__text--small` (Handy) | 20px, Zeilen darunter 15px (Handy 13px und 11px), `--weight-bold`; Linie 1.5 |
  | `--pt-tile-fill`, `--pt-tile-size`, `--pt-tile-weight` | `.expl-stage .pt-tile__number`, `__en`, `__mass`, `__sym`, `__name` (ganzes Kästchen eines Elements wie im Periodensystem, Schalenmodell Schritt 2) | `--draw-slate-900`, `--weight-bold`; Ordnungszahl 16px, Elektronegativität und Name 11px, Atommasse 13px, Symbol 40px |

  Dazu eine Laufzeit-Variable, die nicht in die Werte-Datei gehört: `--heat` (0 bis 1, setzt das Skript am Teilchen; `.particle` mischt `fill: color-mix(in srgb, var(--particle-warm) calc(var(--heat) * 100%), var(--particle-cold))`).
- Größen der Handy-Bühne (`.expl-stage--tall …`, z. B. `.calc` 20px) sind Werte derselben Variablen im Handy-Block; die Strahlbreite heißt `--ray-line` (2.5, Handy-Bühne 1.6), die Höchsthöhe des SVG `--stage-height`.

**Klassen statt Stil im Code:** `.note--accent` (Beschriftung in Akzentschrift, fett; Lewis), `kink` (Linse), `pt-transition` und `pt-transition__text` (Platzhalter der Nebengruppen), `pt-card`, `pt-card-frame`, `pt-card__head`, `pt-card__sym` (Periodensystem im Stil der Lernkarte), `trend-arrow` und `trend-arrow__text` (breite Pfeile mit Text), `.note.text-metal` und `.note.text-nonmetal` (Beschriftung Metalle `--st-purple`, Nichtmetalle `--st-green`), `lewis-pair`, `lewis-bond`, `lewis-arrow`, `lewis-label` (Lewis-Schreibweise), `.note.text-number` und `.note.text-electron` (Ordnungszahl `--st-red`, Elektronen `--st-yellow`), `atom3d…` (aufgeschnittenes Atom mit Beschriftung; Verläufe nur als Form, Farben über die Klassen der Farbstufen), `pt-tile__…` (ganzes Element-Kästchen), `item` und `item--nail` …. Die Textfarben `.expl-steps .st-…` (Wörter der Erklärtexte in Stufenfarbe) und `.step-arrow` (Farbe `--text-muted`, Pfeil in „Formel umstellen“, Icon `assets/icons/arrow-down.svg`) stehen ebenfalls in `css/engine/explainer.css`. Maße aus dem Maßblatt einer Szene, die ein HTML-Element braucht (Breite des Bildes in den Brüchen), setzt das Skript als Variable (`--expl-image-width`), die Regel liest sie. Zur Laufzeit berechnete Schriftgrößen (Linse: Schrift gegen den Zoom) setzt das Skript als `style`; das sind keine Design-Werte. Strichbreiten und Strichmuster, die ein Skript als SVG-Attribut für eine einzelne Zeichnung setzt, bleiben Inhalt des Skripts.

**Elementdaten:** `data/chemistry/elements.json` hat je Symbol ein Objekt `{ name, number, mass, en, group, period, category }` (`name` ist ein i18n-Schlüssel, `category` einer der Schlüssel aus `categories`). Gelesen nur über `js/engine/elements.js`.

**Akzent:** Die Erklärung bringt ihren Akzent mit (`accent`), er gilt im Player vor dem der Seite.

**Bleibt fest in der Regel** (CSS-Mechanik der SVG-Zeichnung): `font-family: var(--font)`, `text-anchor`, `dominant-baseline`, `stroke-linecap`, `stroke-linejoin`, `pointer-events`, `vector-effect`, `fill: none`, `stroke: none`, Übergänge und `@keyframes expl-blink`.

**Abgrenzung:** Zu den Bühnen-Regeln gehören nur die Zeichnungs-Klassen unter `.expl-stage` und `.expl-lines`/`.expl-image`. Textkarte ([Schritte](steps.md)) und Player-Rahmen (`.expl-dialog`, `.expl`, Fläche von `.expl-stage`, `.expl-card`, `.expl-nav`, `.expl-dots`) stehen oben.

**Bilder auf der Bühne:** Ein Skript, das ein SVG-Bild zeigt (z. B. den Pfeil in „Formel umstellen“), holt es über `D.image(path)` (`inlineSvg` aus `js/core/dom.js`). Ein eigenes Custom Element gibt es nicht.

## Schrift und Farben auf der Bühne

Gilt für alle Bühnen: Lösungswege im Probetest, Schritt-für-Schritt-Lernkarten und Übungen.

- **Alle Schrift in KaTeX** (Ziel für alle Bühnen, in allen Fächern): Rechnungen, Formeln und jede Beschriftung (Achsen, Punktnamen, Seitenlängen, Zahlen, Zeichen zwischen Steinen). Keine Schrift als SVG-Text in neuen Bühnen; die Physik- und Chemie-Bühnen setzen ihre Beschriftungen noch als SVG-Text nach der 20-px-Regel (Übergang, „Beschriftungen als SVG-Text auf der PC-Bühne“ oben), bis sie umgestellt sind. Kein KaTeX sind nur die Bilder selbst (Zeichnungen, Steine, Flächen, Linien, Pfeile).
  - **Beschriftung im Bild:** `texLabel(D, x, y, tex, { anchor, tone, hidden, parent })` in `js/explain/katex-lines.js` setzt eine Beschriftung als `foreignObject.expl-label` mit `div.expl-lines.expl-lines--label` (Anker über `.expl-lines--start` / `.expl-lines--end`, sonst mittig; senkrecht immer mittig auf `y`). Schriftgröße und Farbe wie die Rechenzeilen (`.expl-lines`), Gewicht normal wie KaTeX. `tone` färbt die ganze Beschriftung, `\st{…}{…}` einen Teil; ein unbekanntes Farbwort zeichnet ohne Farbe und gibt eine Warnung. Text mit `·`, `−`, `²` wandelt `toTex` um, Wörter `textTex` (`\text{…}`). Darauf gebaut: Zeichen, Exponenten und Zählzahlen in `bricks.js`, Achsennamen, Achsenzahlen (schwarz), Punkte und `label` in `coordinate-plane.js`, Zeichen und Zahlen in `root-basics.js`, Seitenlängen, Summen und Formeln in `binomial-formulas.js`, Stufen in `order-of-operations.js`.
  - **Größe:** 24 px auf dem Bildschirm, wenn eine Einheit des Bildes ein Pixel ist; das gilt im Bild eines Lernkarten-Schritts im Aufbau der [Lösungsweg-Bühne](#lösungsweg-bühne). In einer Szene, die noch als SVG mit Ausschnitt gezeichnet wird, wächst und schrumpft die Beschriftung mit dem Ausschnitt.
- **Farben:** Möglich sind nur die Farben der Tabelle (`\st{Farbwort}{…}` in Formeln, `<b class="st-Farbwort">` im Kartentext). Wie gefärbt wird, steht im Skill `schuelergerecht-erklaeren` (`vorgehen/mathe.md`, „Farben“).

  | Farbwort | Farbe |
  |---|---|
  | `red` | rot (`--st-red`) |
  | `purple` | lila (`--st-purple`) |
  | `blue` | blau (`--st-blue`) |
  | `green` | grün (`--st-green`) |
  | `yellow` | gelb (`--st-yellow`) |
  | `orange` | orange (`--st-orange`) |
  | `dark` oder – | schwarz (`--expl-lines-dark` bzw. ungefärbt) |


## Lösungsweg-Bühne

Gilt für die Lösungswege im Probetest (`openWorkedSolution` in `js/engine/explainer.js`, `solutionLines` in `js/explain/katex-lines.js`) und für die Schritte der Lernkarten, die in diesem Aufbau gebaut sind (`sceneLines`, unten unter „Lernkarten-Schritt“); Übungen behalten ihren Aufbau. Schrift und Farben nach [Schrift und Farben auf der Bühne](#schrift-und-farben-auf-der-bühne). Welche Inhalte, sagt der Skill `schuelergerecht-erklaeren`.

Die Bühne zeigt Formelzeilen (KaTeX) in festem Aufbau, in jedem Schritt gleich, alles sofort (kein Einblenden nacheinander); ein Schritt kann dazu ein Bild zeigen (Zeichen- und Ableseaufgaben). Sie ist HTML, kein SVG: `div.expl-lines.expl-lines--solution` steht direkt in `div.expl-stage` (das SVG der Vorlage ist `hidden`), mittig, mit der festen Schriftgröße der Klasse `.expl-lines`; nichts wird gemessen oder verkleinert, es gibt keinen Ausschnitt (`viewBox`). Sie erweitert den vorhandenen Block `.expl-lines` (`js/explain/katex-lines.js`, `solutionLines`) nach seinem Muster: neue Teile sind Elemente `.expl-lines__…`, Spielarten Modifikatoren `.expl-lines--…`. Die Rechenzeilen sind das vorhandene Raster `.expl-lines__grid` mit `.expl-lines__left`, `.expl-lines__equals`, `.expl-lines__term`.

**Rechenschritt**
```
div.expl-lines.expl-lines--solution      Spalte (untereinander, anders als `.expl-lines` allein), mittig
  div.expl-lines__top                    die ganze Aufgabe, wie der Schritt davor endet
    span.expl-lines__op                  rechts daneben, nur bei Gleichungen: die Umformung („| −p“)
  hr.expl-lines__rule                    gestrichelte Linie
  div.expl-lines__grid                   die Rechenzeilen, am „=“ ausgerichtet
  hr.expl-lines__rule                    gestrichelte Linie
  div.expl-lines__image                  nur mit Bild: Zeile, mittig, das SVG des Schritts (`inlineSvg`, Texte übersetzt), feste Höhe
  div.expl-lines__result                 Ergebnis des Schritts
```
**Letzter Schritt:** statt `div.expl-lines__result` der Kasten `div.expl-lines__final` mit dem Endergebnis ohne Farben (Aussehen unter „Farben“). Bei einer Zeichenaufgabe ist das Bild das Ergebnis: Der Kasten entfällt, oder er steht unter dem Bild (ein abgelesener Punkt).

**Bild im Schritt:** Das Bild ist nur ein Element der HTML-Bühne, nie wird die Bühne selbst ein SVG. Es steht nach den Zeilen (mit Zeilen nach der zweiten Linie, ohne Zeilen gleich nach der ersten), darunter `div.expl-lines__result` oder `div.expl-lines__final`, ohne weitere Linie. Die Bilder sind feste Dateien in der Bildsprache der Lochkarten (Gitter ganzer Einheiten, Farben aus der Tabelle unter [Schrift und Farben auf der Bühne](#schrift-und-farben-auf-der-bühne), Anstiegsdreieck gestrichelt), gezeichnet mit `tools/images/<subject>.py` ([Daten: Probetest](data.md#probetest)). Der Player lädt alle Bilder des Lösungswegs, bevor er aufgeht; fehlt eines, bleibt der Schritt ohne Bild (Warnung).

**Vorab-Schritt** („Vorab“, ohne Rechnen)
```
div.expl-lines.expl-lines--solution.expl-lines--preview
  div.expl-lines__top                    die Aufgabe
  hr.expl-lines__rule                    dieselbe Linie wie im Rechenschritt
  div.expl-lines__pattern                Muster oder Ziel, Spalte für Spalte genau unter der Aufgabe
```
Aufgabe und Muster stehen spaltengleich: Der Autor schreibt beide mit gleich vielen Teilen (`top` und `pattern` als Liste, ein Eintrag je Glied oder Rechenzeichen), die Seite macht jede Spalte so breit wie ihren breiteren Eintrag. Von Hand gesetzte Platzhalter (`\hphantom`) gibt es nicht. Die Linie ist immer `hr.expl-lines__rule`, nie eine Linie in der Formel (`\hline`, `\hdashline`).

- Braucht ein Schritt keine Rechenzeile (z. B. nur die Umformungsangabe), folgt auf die Linie gleich `div.expl-lines__result`. Den Kasten `div.expl-lines__final` gibt es genau dann, wenn der Schritt `final` hat ([Daten: Probetest](data.md#probetest)).
- **Farben:** die vorhandenen Bühnen-Farben `--st-…` über `\st{…}{…}` in der Formel und `<b class="st-…">` im Kartentext ([Daten: Probetest](data.md#probetest)); grau `--expl-lines-faded`, schwarz `--expl-lines-dark`. Unmarkiertes: in `div.expl-lines__top` grau (der Teil, der in diesem Schritt nicht betrachtet wird, in jedem Rechenschritt, auch im ersten; schwarz über den Modifikator `div.expl-lines__top.expl-lines__top--dark` nur in Lernkarten-Schritten ohne `grey`), in `div.expl-lines__grid` und `div.expl-lines__result` schwarz. Kasten `__final`: Fläche leicht grün, Rand kräftiger grün, beide aus `--success` mit `color-mix` in der Werte-Datei, wie `--choice-fill` in `css/values/quiz.css`; keine neue Farbe.
- **Werte** (`css/values/player.css`; die Zahl der Spalten im Vorab setzt die Seite als `--expl-lines-columns` am Element):

  | Klasse | Variable | wirkt auf | Wert |
  |---|---|---|---|
  | `.expl-lines--solution` | `--expl-lines-solution-gutter` | gap zwischen Aufgabe, Linie, Zeilen und Ergebnis (keine Beziehung passt) | `--sp-3` |
  | `.expl-lines__top` | `--expl-lines-top-color` | color | `--expl-lines-faded` |
  | `.expl-lines__top` | `--expl-lines-op-gutter` | gap Aufgabe → Umformung (keine Beziehung passt) | `--sp-4` |
  | `.expl-lines__top--dark` | `--expl-lines-top-color` | color | `--expl-lines-dark` |
  | `.expl-lines__rule` | `--expl-lines-rule-border` | border-top | 2px dashed `--border-strong` |
  | `.expl-lines__rule` | `--expl-lines-rule-width` | width | 100% (so breit wie die breiteste Zeile) |
  | `.expl-lines__rule` | `--expl-lines-rule-min-width` | min-width | 8em (kurze Rechnungen) |
  | `.expl-lines__final` | `--expl-lines-final-fill` | background | color-mix(in srgb, `--success` 10%, transparent) |
  | `.expl-lines__final` | `--expl-lines-final-border` | border | 2px solid `--success` |
  | `.expl-lines__final` | `--expl-lines-final-radius` | border-radius | `--r-md` |
  | `.expl-lines__final` | `--expl-lines-final-inner` | padding (keine Beziehung passt) | `--sp-2` `--sp-4` |
  | `.expl-lines__image svg` | `--expl-lines-image-height` | height (Breite aus dem Seitenverhältnis, höchstens die Bühne) | 260px |

**Lernkarten-Schritt** (`sceneLines(D, step, { grey, picture, beside, long })` in `js/explain/katex-lines.js`; in Erklärungen mit `brickExplanation` als `S.board(step, options)`)

Derselbe Rahmen wie im Probetest (`solutionLines`), mit fester Schriftgröße 24 px, alles sofort, ohne Ausschnitt. `step` hat die Felder eines Probetest-Schritts (`top`, `op`, `lines`, `result`, `final`), geschrieben als Zeilen aus Stücken wie bei `katexLines` (Text, `[Farbwort, Text]`, `fr(…)`, `"="` bzw. `"= "` am Anfang für die Spalte des „=“); `top`, `result`, `final` auch als ein TeX-Text, `op` als TeX nach dem Strich. Ohne `top` zeigt der Schritt nur sein Bild. `final` steht ohne Farben im Kasten.
- **Grau:** wie im Probetest. Mit `grey: true` ist Unmarkiertes in `div.expl-lines__top` grau (der Teil, der in diesem Schritt nicht betrachtet wird), in jedem Rechenschritt, auch im ersten. Ohne `grey` ist es schwarz: nur in Schritten, die keinen Teil der Aufgabe herausgreifen (z. B. die ganze Rechnung am Stück).
- **Bild:** Mit `picture` (`viewBox` des Bildes als „x y Breite Höhe“) wird das SVG der Bühne das Bild des Schritts in `div.expl-lines__image`; die Szene zeichnet und bewegt darin wie bisher (`D.el`, `bricks.js`, `coordinate-plane.js`). Eine Einheit des Bildes ist ein Pixel (Breite als `--expl-lines-image-width` am SVG, gesetzt vom Skript aus dem `viewBox`), so haben Beschriftungen die Größe der Zeilen. Die Zeilen stehen dann in `div.expl-lines__calc` unter dem Bild, mit `beside: true` rechts daneben (`.expl-lines--beside`); die zweite Linie steht dort nur vor einem Ergebnis. Ob daneben oder darunter, sagt das Maßblatt der Szene (PC daneben, Handy darunter). `long: true` gibt dem Rahmen `.expl-lines--long` (kleinere Schrift der Handy-Bühne) für Zeilen, die sonst breiter als die Handy-Bühne wären.
- **Wechsel der Szene:** `stage.js` holt das SVG zurück in `div.expl-stage`, entfernt den Rahmen und das `hidden`, bevor die nächste Szene beginnt; die Szene bekommt den Kasten der Bühne als `D.stage`.
- **Handy:** Die Bühne zeigt Bild oder Rechnung ([Bild und Rechnung umschalten](#bild-und-rechnung-umschalten)). Ist das Gezeigte höher als die Bühne, scrollt die Bühne (`.expl-stage--tall` mit `.expl-lines--solution`); die Textkarte bleibt.

```
div.expl-lines.expl-lines--solution.expl-lines--drawn[.expl-lines--beside]   nur mit Bild
  div.expl-lines__image                  svg der Bühne, eine Einheit = 1 px
  div.expl-lines__calc                   Spalte, mittig: top, Linie, grid, Linie, result oder final
```

| Klasse | Variable | wirkt auf | Wert |
|---|---|---|---|
| `.expl-lines--beside` | `--expl-lines-beside-gutter` | column-gap Bild → Zeilen (keine Beziehung passt) | `--sp-4` |

## Bild und Rechnung umschalten

**PC:** nur in Erklärungen mit `zoom: true` (heute die Karten mit Koordinatensystem über `planeExplanation`) und nur in Schritten mit Bild neben den Zeilen (`.expl-lines--drawn.expl-lines--beside`, [Lernkarten-Schritt](#lösungsweg-bühne)). Die Bühne hat zwei Zustände, `data-view` an `div.expl-stage.expl-stage--zoom`:
- **Bild** (`picture`): Das Bild füllt die Bühne bis auf den Platz der Rechnung, mittig in seinem Kasten; die Zeilen stehen klein daneben.
- **Rechnung** (`calc`): Die Zeilen in ihrer Größe (`.expl-lines`), mittig im Rest; das Bild klein in der Ecke oben links.

**Ablauf je Schritt** (`stageZoom` in `js/engine/stage.js`): Jeder Schritt beginnt im Zustand Bild, auch nach ↻, Zurück und Weiter. Ist die Szene fertig (`data-scene-done`), bleibt das Bild 1,5 s stehen (`ZOOM_DELAY`, Lesepause, auch bei reduzierter Bewegung), dann gleitet die Bühne zur Rechnung (Breite und Höhe des Bild-Kastens, Schriftgröße der Zeilen; reduzierte Bewegung: ohne Gleiten). Hat das Kind im Schritt selbst umgeschaltet, schaltet die Bühne nicht mehr von selbst. Schritte ohne Bild: kein Knopf, kein Zustand. Handy: gleicher Ablauf, Wechsel ohne Gleiten.

**Knopf** `button.btn.expl-zoom` (Vorlage `html/templates/explainer.html`): sieht aus wie `.btn.expl-replay` (Rand, Ecken, durchsichtig aus `.btn`), quadratisch. Er steht in derselben Zelle von `.expl` wie die Bühne (`grid-area: 1 / 1`, PC oben rechts, Handy oben links, über der Bühne mit `--z-raised`), in beiden Zuständen an derselben Stelle. Im Zustand Bild zeigt er `span.expl-zoom__formula` („f(x)“, kursiv in der Schrift von KaTeX) und schaltet zur Rechnung; im Zustand Rechnung `svg.expl-zoom__picture` (Rahmen mit Berg und Sonne, Strich 1.6 wie die übrigen Symbole) und schaltet zum Bild. `aria-label` aus `explainer.show-calc` bzw. `explainer.show-picture`. Tippen auf das Bild (`.expl-lines__image`) schaltet ebenso.

```
div.expl                                  Raster
  div.expl-stage.expl-stage--zoom[data-view]   Zelle 1 / 1, Größen-Container (`container-type: size`)
    div.expl-lines--solution.expl-lines--drawn.expl-lines--beside   Spalten: Bild-Kasten auto | Zeilen minmax(0, 1fr)
      div.expl-lines__image               Kasten oben links; svg füllt ihn (100 % × 100 %, Bild mittig)
      div.expl-lines__calc                mittig im Rest
  button.btn.expl-zoom                    Zelle 1 / 1, rechts oben
```

**Handy** (Hochformat-Bühne): in jeder Erklärung mit Handy-Fassung, in jedem Schritt mit Bild und Zeilen (`.expl-lines__image` und `.expl-lines__calc`). `div.expl-stage.expl-stage--flip` mit `data-view`: Die Bühne zeigt nur das Bild (`picture`, `.expl-lines__calc` aus) oder nur die Zeilen (`calc`, `.expl-lines__image` aus). Das Bild ist höchstens so hoch wie die Bühne (`max-height: 100%`), mittig; Tippen darauf schaltet. Ablauf und Knopf wie auf dem PC, ohne Gleiten; der Knopf steht oben links. Zeilen, die oben über die erste Linie hinausragen, kann der Knopf verdecken (offen).

Das Bild-Seitenverhältnis setzt `sceneLines` als `--expl-lines-image-ratio` am Rahmen (Laufzeit-Wert, nicht in der Werte-Datei).

| Klasse | Variable | wirkt auf | Wert |
|---|---|---|---|
| `.expl-stage--zoom` | `--expl-stage-zoom-room` | Platz der kleinen Rechnung neben dem großen Bild (über `--expl-stage-zoom-box-width`) | 196px |
| `.expl-stage--zoom` | `--expl-stage-zoom-calc-size` | font-size der Zeilen im Zustand Bild | 16px |
| `.expl-stage--zoom[data-view="calc"]` | `--expl-stage-zoom-calc-size` | | 1em |
| `.expl-stage--zoom` | `--expl-stage-zoom-time` | transition (Gleiten) | 0.6s |
| `.expl-stage--zoom .expl-lines__image` | `--expl-stage-zoom-box-width` | width des Bild-Kastens | calc(100cqw - `--expl-stage-zoom-room`) |
| `.expl-stage--zoom .expl-lines__image` | `--expl-stage-zoom-box-height` | height des Bild-Kastens | 100cqh |
| `.expl-stage--zoom[data-view="calc"] .expl-lines__image` | `--expl-stage-zoom-box-width` | mindestens ein Viertel der Bühne | max(25cqw, min(140px, 160px * `--expl-lines-image-ratio`)) |
| `.expl-stage--zoom[data-view="calc"] .expl-lines__image` | `--expl-stage-zoom-box-height` | Breite durch Seitenverhältnis | calc(max(25cqw, min(140px, 160px * `--expl-lines-image-ratio`)) / `--expl-lines-image-ratio`) |
| `.expl-zoom` | `--btn-width` | width (quadratisch) | `--control-height` |
| `.expl-zoom` | `--pad-button` | padding | 0 |
| `.expl-zoom` | `--expl-zoom-offset` | margin zum Rand der Bühne (keine Beziehung passt) | `--sp-2` |
| `.expl-zoom` | `--expl-zoom-side` | justify-self (PC rechts, schmaler Player links) | end; schmal (`.expl .expl-zoom`): start |
| `.expl-zoom` | `--expl-zoom-icon` | width, height des Bild-Symbols | 1.25em |
| `.expl-zoom` | `--expl-zoom-formula-font` | font-family von „f(x)“ | KaTeX_Math, serif |
| `.expl-zoom` | `--expl-zoom-formula-style` | font-style | italic |
| `.expl-zoom` | `--expl-zoom-formula-weight` | font-weight | `--weight-text` |
| `.expl-zoom` | `--expl-zoom-formula-size` | font-size | `--fs-lg` |
