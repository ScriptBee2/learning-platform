# Funktion zeichnen

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [topic-page.md](topic-page.md), [formulas.md](formulas.md).
Beschreibt: `css/engine/draw-function.css`.
**Werte:** `css/values/draw-function.css`.
**Inhalte:** Startwerte aus `data/content/<subject>/<level>/<topic>/draw-function.json` (Aufbau: [data.md](data.md#funktion-zeichnen)); Texte unter `draw-function.…`. Das Koordinatensystem zeichnet `js/engine/draw-function.js`.

## Funktion zeichnen (`css/engine/draw-function.css`, `js/engine/draw-function.js`, `html/templates/draw-function.html`)

Panel in der Seitenleiste (Akzent `indigo`, Icon `graph`) mit dem Knopf „Funktion zeichnen“. Er öffnet ein Fenster mit zwei Geraden f und g im Koordinatensystem. Am Handy ist das Fenster eine Ansicht der unteren Leiste ([Themenseite](topic-page.md)).

**PC** (Dialog)
```
┌──────────────────────────────────────────────────────────────────────┐
│ ⌁ Funktion zeichnen – y = mx + n                                 [×] │
│  ┌────────────────────────┐ ┃☑     ▲          ▲     ● f(x) = ½x − 1   │
│  │        y               │ ┃      1          ▼     ● m = ½ steigend  │
│  │        │   (4 | 3)     │ ┃ f(x)=───  x + [−1]    ● n = −1          │
│  │        │  ╱            │ ┃      2                ● Nullstelle (2|0)│
│  │ ───────┼─╱────── x     │ ┃ Schnittpunkt S(2 | 0)                  │
│  │        │╱              │ ┃☑  g(x) = … (wie f)                      │
│  │        ●               │                                          │
│  └────────────────────────┘ [☑ Anstieg] [☑ NS und S] [☐ Punkt P]     │
└──────────────────────────────────────────────────────────────────────┘
```
**Handy** (Ansicht, ohne Titelzeile; eine Spalte, die Angaben stehen im Kasten unter der Gleichung)
```
┌────────────────────────────┐
│ ┌────────────────────────┐ │
│ │   Koordinatensystem    │ │
│ └────────────────────────┘ │
│ ┃☑     ▲                   │
│ ┃ f(x)=─── x + [−1]        │
│ ┃      ▼                   │
│ ┃ ● f(x) = ½x − 1          │
│ ┃ ● m = ½ steigend         │
│ ┃ ● n = −1                 │
│ ┃ ● Nullstelle (2 | 0)     │
│ ┃ Schnittpunkt …           │
│ ┃☐ g(x) = …                │
│ [☑ Anstieg] [☑ NS und S]   │
│ [☐ Punkt P]                │
└────────────────────────────┘
```
```
div.overlay  (Handy: .overlay--view)
  div.dialog.plot.accent-indigo                  Spalte
    header.plot__head                            Titelzeile mit × · Zeile · nur PC
      h2.plot__title                             Zeile, füllt den Rest
        svg.panel__icon
        (Name – Formel „y = mx + n“ in KaTeX, Text `draw-function.heading`)
      button.close
    div.plot__body                               PC Zeile (Bild | Seite), Handy Spalte · scrollt
      svg.plot__plane                            Koordinatensystem (viewBox 420 × 420, −8 … 8)
      div.plot__side                             Spalte · PC so breit wie der breiteste Kasten
        div.plot-line.plot-line--f               Kasten mit Linie links · Zeile, oben angeschlagen
          label.plot-line__tick > input          an oder aus
          div.plot-line__content                 Zeile (Handy: mit Umbruch, Angaben darunter)
            div.plot-eq                          Zeile, mittig
              span.plot-eq__name                 KaTeX „f(x) =“
              span.plot-frac                     Spalte: Zähler, Bruchstrich, Nenner
                span.plot-step.plot-step--m      Spalte: ▲, Zahl, ▼
                span.plot-frac__bar
                span.plot-step.plot-step--m
              span.plot-eq__x                    KaTeX „x +“
              span.plot-step.plot-step--n
            div.plot-line__info                  Spalte
              p.plot-row  (4×)                   Zeile: span.plot-dot, span.plot-row__text
        p.plot-cross                             Kasten mit Linie links
        div.plot-line.plot-line--g               wie f
        div.plot__options                        Kasten · Zeile mit Umbruch
          label.plot-option  (3×)                Zeile: input, Text
```

**Verhalten**
- **Pfeile:** ▲ eins mehr, ▼ eins weniger. Zähler (`rise`) −9 … 9, Nenner (`run`) −9 … 9 ohne 0 (die Pfeile springen über die 0), n −8 … 8. Zähler und Nenner stehen so, wie eingestellt oder gezogen (z. B. 2 über −3); in den Angaben steht m gekürzt mit positivem Nenner.
- **Ziehen im Gitter** (rastet auf ganze Zahlen ein): die grüne Kugel (0 | n) nur senkrecht, der Anstieg bleibt; die Kugel in der Farbe der Geraden (run | n + rise) setzt den Anstieg und bleibt, wo sie losgelassen wird, auch links der y-Achse (dann ist der Nenner negativ), nicht auf der y-Achse. Mit „Punkt P“ lässt sich der Punkt samt Blase ziehen; die Blase zeigt seine Koordinaten.
- **Haken** oben links im Kasten blendet die Gerade ein und aus; ausgeblendet ist der Rest des Kastens blass und nicht bedienbar.
- **Angaben je Gerade:** Funktionsgleichung, m mit „steigend“, „fallend“ oder „waagerecht“, n, Nullstelle (bei m = 0: „keine Nullstelle“ oder „liegt auf der x-Achse“).
- **Schnittpunkt:** nur mit beiden Geraden; sonst „Schnittpunkt: f und g einschalten“ in `--text-muted`. Gleiches m: „parallel, kein Schnittpunkt“ oder „liegen aufeinander“.
- **Optionen:** „Anstieg“ (gestricheltes Dreieck von (0 | n) zur Kugel der Geraden, mit den Zahlen von run und rise), „NS und S“ (Nullstellen und Schnittpunkt im Gitter), „Punkt P“.
- Die Werte bleiben, solange die Seite offen ist.

**Farben** (im Gitter und im Text gleich; KaTeX mit `\st{blue}`, `\st{purple}`, `\st{orange}`, `\st{green}`):

| Teil | Klasse | Farbe |
|---|---|---|
| Gerade f, ihre Kugel und Gleichung | `.plot-ink--f`, `.plot .st-blue` | `--plot-f` |
| Gerade g | `.plot-ink--g`, `.plot .st-purple` | `--plot-g` |
| m, Anstiegsdreieck, Pfeile von Zähler und Nenner | `.plot-ink--m`, `.plot .st-orange`, `.plot-step--m` | `--plot-m` |
| n (auch in den Angaben), Kugel (0 \| n), Pfeile von n, Schnittpunkt S | `.plot-ink--n`, `.plot .st-green`, `.plot-step--n` | `--plot-n` |
| Nullstellen, Punkt P | `.plot-ink--p` | `--plot-p` |

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.dialog.plot` | `--window-width` | | 1060px | 100% |
| `.plot` | `--plot-f` | color von `.plot-ink--f` | `--blue-text` | wie PC |
| `.plot` | `--plot-g` | color von `.plot-ink--g` | `--purple-text` | wie PC |
| `.plot` | `--plot-m` | color von `.plot-ink--m`, background von `.plot-frac__bar` | `--draw-amber-700` | wie PC |
| `.plot` | `--plot-n` | color von `.plot-ink--n`, Linie links von `.plot-cross` | `--green-text` | wie PC |
| `.plot` | `--plot-p` | color von `.plot-ink--p` | `--draw-slate-800` | wie PC |
| `.plot` | `--plot-grid` | color der Gitterlinien | color-mix(in srgb, var(--draw-slate-200) 55%, var(--surface)) | wie PC |
| `.plot` | `--plot-grid-major` | color jeder fünften Gitterlinie | `--draw-slate-200` | wie PC |
| `.plot` | `--plot-axis` | color der Achsen | `--draw-slate-800` | wie PC |
| `.plot` | `--plot-num` | color der Zahlen an den Achsen | `--draw-slate-500` | wie PC |
| `.plot` | `--plot-tag` | color der Schilder am Anstiegsdreieck | color-mix(in srgb, var(--draw-amber-700) 18%, var(--surface)) | wie PC |
| `.plot` | `--plot-bubble` | color der Blase von P | `--draw-slate-300` | wie PC |
| `.plot` | `--plot-face` | color der Fläche in der Blase | `--shine` | wie PC |
| `.plot` | `--plot-ring` | stroke (Ring um Kugeln und Punkte) | `--shine` | wie PC |
| `.plot` | `--plot-halo` | opacity des Scheins um die Kugeln | 0.16 | wie PC |
| `.plot` | `--plot-box-fill` | background der Kästen | `--surface-sunken` | wie PC |
| `.plot` | `--plot-box-line` | border-left (Breite) | 5px | wie PC |
| `.plot__head` | `--plot-head-display` | display | flex | none |
| `.plot__title` | `--plot-title-size` | font-size | `--fs-xl` | wie PC |
| `.plot__title` | `--plot-title-icon` | width und height von `.panel__icon` | 22px | wie PC |
| `.plot__body` | `--plot-direction` | flex-direction | row | column |
| `.plot__body` | `--plot-body-top` | padding-top (Titelzeile → Inhalt; am Handy ohne Titelzeile: Handy-Kopf → Inhalt) | `gap-title-content` | `--sp-5` |
| `.plot__plane` | `--plot-plane-width` | width | 460px | 100% |
| `.plot__plane` | `--plot-plane-fill` | background (am Handy liegt die Ansicht ohne Fläche auf dem Seitengrund; das Gitter braucht den hellen Grund) | `--surface` | wie PC |
| `.plot__side` | `--plot-side-width` | width | max-content | auto |
| `.plot-line` | `--plot-line-pad` | padding (keine Beziehung passt: oben · rechts · unten · links, links mit dem Haken) | `--sp-3` `--sp-6` `--sp-3` `--sp-3` | `--sp-3` `--sp-4` `--sp-3` `--sp-3` |
| `.plot-line` | `--plot-line-color` | border-left (Farbe), accent-color des Hakens | `--plot-f` | wie PC |
| `.plot-line--g` | `--plot-line-color` | | `--plot-g` | wie PC |
| `.plot-line__content` | `--plot-line-wrap` | flex-wrap | nowrap | wrap |
| `.plot-line__content` | `--plot-line-gap` | column-gap (Gleichung → Angaben, keine Beziehung passt) | `--sp-8` | wie PC |
| `.plot-line.is-off .plot-line__content` | `--plot-off` | opacity | 0.35 | wie PC |
| `.plot-eq` | `--plot-eq-size` | font-size | `--fs-2xl` | wie PC |
| `.plot-frac__bar` | `--plot-bar` | height | 2px | wie PC |
| `.plot-step__arrow` | `--plot-arrow-width` | width | 44px | wie PC |
| `.plot-step__arrow` | `--plot-arrow-height` | height | 18px | wie PC |
| `.plot-step__arrow svg` | `--plot-arrow-size` | width | 18px | wie PC |
| `.plot-step__value` | `--plot-value-width` | min-width | 46px | wie PC |
| `.plot-step__value` | `--plot-value-height` | height | 34px | wie PC |
| `.plot-step__value` | `--plot-value-fill` | background | `--shine` | wie PC |
| `.plot-step__value` | `--plot-value-border` | border | 2px solid `--draw-slate-200` | wie PC |
| `.plot-line__info` | `--plot-info-basis` | flex-basis (Handy: eigene Zeile unter der Gleichung) | auto | 100% |
| `.plot-line__tick input, .plot-option input` | `--plot-tick` | width und height | 22px | wie PC |
| `.plot-dot` | `--plot-dot` | width und height | 10px | wie PC |
| `.plot-cross` | `--plot-cross-pad` | padding (oben/unten · seitlich, keine Beziehung passt) | `--sp-3` `pad-box` | wie PC |

**Abstände:** Bild → Seite `gap-image`; Kasten → Kasten `gap-box`; Haken → Gleichung, Punkt → Text, Optionen innen `gap-beside`; Angaben untereinander `gap-mark`; am Handy Gleichung → Angaben `gap-section`; Optionen nebeneinander `gap-section`, Kasten der Optionen seitlich `pad-box`, Höhe einer Option `--control-height`. Die Maße im Koordinatensystem (Gitter 24 je Einheit, Kugel 8 mit Schein 15, Linien) stehen im Code.
