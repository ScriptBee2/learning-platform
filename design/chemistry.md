# Chemie-Notation

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: wie Formeln, Ionen, Elemente und Bindungen in Chemie geschrieben werden. Die Schreibregeln für KaTeX gelten dazu: [Formeln](formulas.md#schreibregeln).
**Inhalte:** Formeln in den Inhaltsdateien und in `i18n/`; Elementdaten aus `data/chemistry/elements.json` ([data.md](data.md#elementdaten)).

## Schreibweise

- Summenformeln, Ionen und Reaktionsgleichungen mit KaTeX nach den [Schreibregeln](formulas.md#schreibregeln) (`\mathrm{H_2O}`, `\mathrm{Na^+}`), überall außer in Bildern. In Bildern (SVG) als Unicode-Text: H₂O, CO₂, Na⁺, Cl⁻, Mg²⁺. Viele Formeln in Texten stehen noch als Unicode und werden nach und nach umgestellt.
- Elementsymbole mit großem Anfangsbuchstaben, Elementnamen auf Deutsch („Natrium“). Ein einzelnes Elementsymbol im Fließtext („das Element Na“) ist ein Wort, keine Formel.
- Bindungsstriche: in KaTeX `\mathrm{Cl{-}Cl}`, `\mathrm{O{=}O}`, `\mathrm{N{\equiv}N}`; in Bildern Cl–Cl (Halbgeviertstrich), O=O, N≡N.
- Farben der Stoffgruppen nur über `data-category` und die Tokens `--c-alkali` … aus `css/theme.css`.

## Molekül-Zeichnungen (SVG)

- Jede Bindung in einer eigenen Gruppe, die auf die Richtung gedreht wird; innen läuft die Bindung waagerecht. Dann stehen Keile und Striche immer richtig quer.
- Atome **nach** den Bindungen zeichnen, mit weißer Füllung. Dann sind die Bindungsenden sauber.
- Feste Maße für alle Moleküle auf einer Seite (Atomgröße, Bindungslänge).
- Feste Bereiche für Beschriftungen: Titel oben, Molekül in der Mitte, Winkel und Formel unten. So überlappt nichts.

## Geplant: mhchem

Die KaTeX-Zusatzdatei **mhchem** lokal nach `lib/katex/` legen (nicht von einem fremden Server laden), dann `\ce{2H2 + O2 -> 2H2O}`. Bis dahin gilt die [Schreibweise](#schreibweise) oben.

