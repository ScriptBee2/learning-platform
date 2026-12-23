# Formeln (KaTeX)

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: wie Formeln gesetzt und geschrieben werden (`js/core/math.js`, `lib/katex/`), in allen Fächern.
**Werte:** `css/values/formulas.css`.
**Inhalte:** Formeln stehen als TeX in den Inhaltsdateien (Felder der Art *TeX* und `$…$` in *HTML*, [data.md](data.md#inhalte)); Wörter in Formeln und die Makros je Sprache in `i18n/` unter `math.formula.…`.

KaTeX 0.19 liegt in `lib/katex/` und wird mit `renderToString` über die Helfer in `js/core/math.js` gesetzt:

| Helfer | Ergebnis | Wofür |
|---|---|---|
| `MathTex.tex(src, true)` | eigene Zeile, zentriert | Hauptformel (`.math-block`), Herleitungen |
| `MathTex.big(src)` | in der Zeile, volle Größe (`\displaystyle`) | Lochkarten, Beispielzeilen, Lernkarten; Übung: Aufgabe, Rechenzeilen, Regel, Ergebnis |
| `MathTex.html(text)` | Text mit `$…$`-Formeln, klein in der Zeile | Erklärtexte, Tipp und Satz in der Übung |
| `MathTex.html(text, true)` | wie oben, Formeln in voller Größe | Quizfragen, -antworten und der Term `.qz-term` (als `$…$`) |

## Schreibregeln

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
- **Chemische Formeln** in KaTeX mit `\mathrm{…}`, bis die Erweiterung mhchem eingebunden ist: `$\mathrm{MgCl_2}$`, `$\mathrm{Na^+}$`, `$\mathrm{Mg^{2+}}$`, `$\mathrm{2H_2 + O_2 \rightarrow 2H_2O}$`, Gleichgewicht `\rightleftharpoons`. `\ce{…}` geht noch nicht und wird nicht geschrieben. Ziel bleibt mhchem (`\ce{MgCl2}`, `\ce{2H2 + O2 -> 2H2O}`); die Erweiterung kommt dann lokal nach `lib/katex/` (nie von einem fremden Server), und die Formeln werden umgestellt. Mehr zur Chemie: [Chemie-Notation](chemistry.md).
- **Ausnahmen Unicode**, z. B. `(a − b)²`, H₂O:
  - Bilder (SVG, dort setzt KaTeX nicht)
  - die Sprechblase des Maskottchens (reiner Text)

## Größen (KaTeX)

KaTeX-Standard ist zu klein und zu dünn. `base.css` setzt (nicht entfernen):

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.katex` | `--katex-size` | font-size (jede Formel, relativ zur Umgebung) | 1.1em | wie PC |
| `.katex .msupsub .katex-sizing.reset-size6.size3` | `--katex-high` | font-size (Hochzahlen und Indizes, statt 70 %) | 0.8em | wie PC |
| `.katex .msupsub .mfrac .katex-sizing.reset-size3.size1` | `--katex-high-fraction` | font-size (Brüche im Exponenten) | 0.9em | wie PC |
| `.katex .katex-root .katex-sizing.reset-size6.size1` | `--katex-root` | font-size (Wurzelexponent) | 0.7em | wie PC |
| `.math-lines` | `--math-lines-size` | font-size (Formeln zum Lesen und Vergleichen: Beispiele, Lernkarten, Antworten) | `--fs-lg` | wie PC |

`.katex-display`: `margin: 0`, `padding` aus `pad-formula-block-vertical` und `-side`, waagerecht scrollbar, senkrecht nicht (`overflow-y: hidden`, sonst bekäme eine hohe Formel einen Scrollbalken).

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
