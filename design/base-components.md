# Grundbausteine: Knöpfe, Auswahl, Anzeige, Dialoge

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: `css/base.css` (Bausteine), `css/learning-window.css` (`.learn-button`, `.learn-round`).
**Werte:** `css/values/base-components.css`.
**Inhalte:** keine eigenen. Knopf-Texte, die überall gleich sind (Schließen, Weiter, Zurück …), unter `common.…` in `i18n/`.

## Knöpfe

```
button.btn                               Zeile, mittig
  (Text)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `:root` | `--control-height` | height bzw. min-height aller Bedienelemente | 44px | 52px |
| `.btn` | `--btn-fill` | background | transparent | wie PC |
| `.btn` | `--btn-border` | border | 1px solid `--neutral` | wie PC |
| `.btn` | `--btn-font` | color | `--text` | wie PC |
| `.btn` | `--btn-size` | font-size | `--fs-md` | wie PC |
| `.btn` | `--btn-weight` | font-weight | `--weight-choice` | wie PC |
| `.btn` | `--btn-radius` | border-radius | `--r-md` | wie PC |
| `.btn` | `--btn-fill-hover` | background bei :hover (nicht an `:disabled`) | `--surface-hover` | – |
| `.btn` | `--btn-border-hover` | border-color bei :hover | `--text-muted` | – |
| `.btn` | `--btn-border-color` | border-color in Ruhe (zum Zurückstellen des Hovers am Handy) | `--neutral` | wie PC |
| `.btn` | `--btn-locked` | opacity bei :disabled | 0.35 | wie PC |
| `.btn--primary` | `--btn-fill` | | Akzent 30 % | wie PC |
| `.btn--primary` | `--btn-border` | | 1px solid Akzent-Rand | wie PC |
| `.btn--primary` | `--btn-font` | | `--accent-text` | wie PC |
| `.btn--primary` | `--btn-weight` | | `--weight-bold` | wie PC |
| `.btn--primary` | `--btn-fill-hover` | | Akzent 42 % | – |
| `.btn--primary` | `--btn-border-hover` | | `--accent` | – |
| `.btn--primary` | `--btn-border-color` | | Akzent-Rand | wie PC |
| `.btn--sm` | `--btn-border` | | none | wie PC |
| `.btn--sm` | `--btn-radius` | | `--r-pill` | wie PC |
| `.btn--sm` | `--btn-size` | | `--fs-sm` | wie PC |
| `.btn--sm` | `--btn-font` | | `--text-muted` | wie PC |
| `.btn` | `--btn-width` | width | auto | wie PC |
| `.btn` | `--btn-height` | min-height | `--control-height` | wie PC |
| `.btn` | `--btn-text` | text-align | center | wie PC |
| `.btn--block` | `--btn-width` | | 100% | wie PC |
| `.btn.is-done` | `--accent` | Farbe aller Akzent-Stufen des Knopfs | `--success` | wie PC |
| `.btn.is-done` | `--accent-text` | | `--success-text` | wie PC |

Höchstens ein `.btn--primary` je Bereich. `.btn-row`: Zeile mit Umbruch.

```
button.learn-button                        Zeile, mittig
  (Text)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.learn-button` | `--lb-fill` | background | – | `--surface` |
| `.learn-button` | `--lb-border` | border | – | 2px solid `--border-strong` |
| `.learn-button` | `--lb-font` | color | – | `--text-strong` |
| `.learn-button` | `--lb-size` | font-size | – | `--fs-md` |
| `.learn-button` | `--lb-weight` | font-weight | – | `--weight-bold` |
| `.learn-button` | `--lb-radius` | border-radius | – | `--r-pill` |
| `.learn-button` | `--lb-width` | width | – | 100% |
| `.learn-button` | `--lb-height` | min-height | – | `--control-height` |
| `.learn-button--main` | `--lb-fill` | | – | `--accent` |
| `.learn-button--main` | `--lb-border` | | – | 2px solid transparent |
| `.learn-button--main` | `--lb-font` | | – | `--on-accent` |

```
button.learn-round                         Zeile, mittig
  span.learn-round__ico                    Symbol (Maske)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.learn-round` | `--round-size` | width und height | – | `--control-height` |
| `.learn-round` | `--round-fill` | background | – | `--accent` |
| `.learn-round` | `--round-border` | border | – | none |
| `.learn-round` | `--round-radius` | border-radius | – | 50% |
| `.learn-round` | `--round-font` | color (das Symbol nimmt sie an) | – | `--on-accent` |
| `.learn-round` | `--round-symbol` | mask-image (Strich 2.6) an `.learn-round__ico` (die Variable steht am Knopf, damit Überschreibungen am Knopf ankommen) | – | `--ico-next` |
| `.learn-round` | `--round-symbol-color` | background an `.learn-round__ico` (die Variable steht am Knopf, damit Überschreibungen am Knopf ankommen) | – | currentColor (= Schriftfarbe des Knopfs) |
| `.learn-round` | `--round-symbol-size` | width an `.learn-round__ico`, Höhe über `aspect-ratio: 1` (die Variable steht am Knopf, damit Überschreibungen am Knopf ankommen) | – | 50% |

**Symbole** (Masken, SVG `viewBox="0 0 24 24"`, `fill="none"`, `stroke="black"`, `stroke-width` 2.6, `stroke-linecap` und `stroke-linejoin` round; als Daten-URL an `:root` in `css/learning-window.css`):

| Variable | Zeichen | Pfad |
|---|---|---|
| `--ico-back` | ‹ | `M15 5l-7 7 7 7` |
| `--ico-next` | › | `M9 5l7 7-7 7` |
| `--ico-done` | ✓ | `M5 12.5l4.5 4.5L19 7.5` |

Die Knöpfe der Navigation im Lösungsweg bleiben `.btn` und bekommen am Handy dieselbe Form wie `.learn-round` (Variablen in [Lern-Fenster](learning-window.md)).

`.learn-round` wirkt nur am Handy; am PC sieht der Knopf aus wie sein eigener Baustein (`.qz-next`: Pille).

```
button.close                             Zeile, mittig
  (×)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.close` | `--close-size` | width und height (Ausnahme von der Bedienhöhe: kleines Zeichen in der Ecke) | 36px | wie PC |
| `.close` | `--close-mark` | font-size | 1.75rem | wie PC |
| `.close` | `--close-font` | color | `--text-muted` | wie PC |
| `.close` | `--close-radius` | border-radius | `--r-sm` | wie PC |
| `.close` | `--close-fill` | background | transparent | wie PC |
| `.close` | `--close-border` | border | none | wie PC |
| `.close` | `--close-fill-hover` | background bei :hover | `--surface-hover` | – |
| `.close--on-accent` | `--close-font` | | `--accent-text` | wie PC |
| `.close--on-accent` | `--close-fill-hover` | | Akzent 42 % | – |

`.close` steht rechts außen in seiner Titelzeile.

```
button.head-link | button.exercise-link       Zeile, mittig
  (Text)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.head-link, .exercise-link` | `--link-height` | height | `--control-height` | wie PC |
| `.head-link, .exercise-link` | `--link-weight` | font-weight | `--weight-bold` | wie PC |
| `.head-link, .exercise-link` | `--link-fill` | background | transparent | wie PC |
| `.head-link, .exercise-link` | `--link-border` | border | none | wie PC |
| `.head-link` | `--link-size` | font-size | `--fs-sm` | wie PC |
| `.head-link` | `--link-font` | color | `--text-muted` | wie PC |
| `.head-link` | `--link-line` | text-decoration | underline | wie PC |
| `.head-link, .exercise-link` | `--link-line-gap` | text-underline-offset | 3px | wie PC |
| `.exercise-link` | `--link-size` | | `--fs-md` | wie PC |
| `.exercise-link` | `--link-font` | color | `--text` | wie PC |
| `.exercise-link` | `--link-line` | | none | wie PC |
| `.exercise-link` | `--link-line-hover` | text-decoration bei :hover | underline | – |
| `.exercise-link--tip[aria-expanded="true"]` | `--link-line` | | underline | wie PC |
| `.exercise-link--tip` | `--link-font` | | `--yellow-text` | wie PC |
| `.exercise-link--next` | `--link-font` | | `--text-muted` | wie PC |
| `.exercise-link--next` | `--link-font-hover` | color bei :hover (nur diese Variante ändert beim Hover die Farbe; die Unterstreichung bei Hover gilt für alle `.exercise-link`) | `--text-strong` | – |

```
button.btn.sbs-button                     Zeile (Inhalt links: `justify-content: flex-start` statt „mittig“ von `.btn`)
  span.sbs-dot                         Zeile, mittig
    svg                                  Dreieck
  span.sbs-button__text                   Spalte
    b                                    „Schritt für Schritt“
    small                                „Erklärung ansehen“

ul.sbs-rows                            Spalte (Abstand davor wie beim Erklär-Knopf: `gap-box`)
  li  (je Erklärung)
    button.sbs-row                     Zeile, verteilt, Höhe aus dem Inhalt (kein `.btn`; eigene Regeln)
      (Name)
      span.sbs-dot                     Zeile, mittig
        svg                              Dreieck
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.sbs-button` | `--btn-fill` | background | Akzent 30 % | wie PC |
| `.sbs-button` | `--btn-font` | color | `--accent-text` | wie PC |
| `.sbs-button` | `--btn-width` | width | 100% | wie PC |
| `.sbs-button` | `--btn-text` | text-align | left | wie PC |
| `.sbs-button` | `--btn-border` | border | 1px solid Akzent-Rand | wie PC |
| `.sbs-button` | `--btn-radius` | border-radius | `--r-md` | wie PC |
| `.sbs-button` | `--btn-fill-hover` | background bei :hover | Akzent 42 % | – |
| `.sbs-button` | `--btn-border-hover` | border-color bei :hover | `--accent` | – |
| `.sbs-button` | `--btn-border-color` | | Akzent-Rand | wie PC |
| `.sbs-button b` | `--sbs-title` | font-size (Gewicht 700) | `--fs-md` | wie PC |
| `.sbs-button small` | `--sbs-below` | font-size (Gewicht 400) | `--fs-sm` | wie PC |
| `.sbs-button small` | `--sbs-below-pale` | opacity | 0.85 | wie PC |
| `.sbs-row` | `--sbs-row-fill` | background | `--surface` | wie PC |
| `.sbs-row` | `--sbs-row-border` | border | 1px solid `--neutral` | wie PC |
| `.sbs-row` | `--sbs-row-radius` | border-radius | `--r-md` | wie PC |
| `.sbs-row` | `--sbs-row-fill-hover` | background bei :hover | Akzent 10 % | – |
| `.sbs-row` | `--sbs-row-border-hover` | border-color bei :hover | `--accent` | – |
| `.sbs-row` | `--sbs-row-border-color` | border-color in Ruhe | `--neutral` | wie PC |
| `.sbs-row` | `--sbs-row-font` | color | `--text-strong` | wie PC |
| `.sbs-row` | `--sbs-row-weight` | font-weight (Größe erbt `--fs-md`) | `--weight-choice` | wie PC |
| `.sbs-row` | `--sbs-row-width` | width (Text links) | 100% | wie PC |
| `.sbs-dot` | `--sbs-dot` | width und height | 36px | wie PC |
| `.sbs-dot` | `--sbs-dot-radius` | border-radius | 50% | wie PC |
| `.sbs-dot svg` | `--sbs-triangle` | width und height | 42% | wie PC |
| `.sbs-dot` | `--sbs-dot-fill` | background | `--accent-text` | wie PC |
| `.sbs-dot` | `--sbs-dot-border` | border | none | wie PC |
| `.sbs-dot` | `--sbs-dot-ico` | color (Dreieck, `currentColor`) | `--surface` | wie PC |
| `.sbs-row .sbs-dot` | `--sbs-dot-fill` | | Akzent 30 % | wie PC |
| `.sbs-row .sbs-dot` | `--sbs-dot-border` | | 1px solid Akzent-Rand | wie PC |
| `.sbs-row .sbs-dot` | `--sbs-dot-ico` | | `--accent-text` | wie PC |
| `.sbs-row .sbs-dot` | `--sbs-dot` | | 34px | wie PC |

`.sbs-button` gebaut von `explainButton(id, t)`, `.sbs-rows` von `explainRows([{ id, label }])`. Eine Karte hat das eine oder das andere.

## Auswahl und Anzeige

```
button.choice                              (Aufbau setzt der Inhalt: .level-card, .qz-opt)
button.chip[aria-pressed]                Zeile, mittig
span.marker | span.badge                  in der Zeile (`.marker` inline, `.badge` `inline-block`); (Text)
p.eyebrow                                (Text)
span.tip[data-tip]                       (Begriff)
  span.tip__bubble                        liegt über (direkt über dem Begriff)
    (Text)
    span.tip__tail                     liegt über (unten links an der Blase; `.tip--bottom`: oben links)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.choice` | `--choice-fill` | background | `--surface` | wie PC |
| `.choice` | `--choice-border` | border | 2px solid `--line-control` | wie PC |
| `.choice` | `--choice-radius` | border-radius | `--r-md` | wie PC |
| `.choice` | `--choice-text` | text-align | left | wie PC |
| `.choice` | `--choice-height` | min-height | `--control-height` | wie PC |
| `.choice` | `--choice-border-hover` | border-color bei :hover | `--accent` | – |
| `.choice` | `--choice-border-color` | border-color in Ruhe | `--line-control` | wie PC |
| `.choice` | `--choice-lift` | transform bei :hover (Hover nur `:hover:not(:disabled)`) | translateY(-2px) | – |
| `.choice` | `--choice-shadow-hover` | box-shadow bei :hover (nicht an `:disabled`) | 0 6px 14px `--accent` 30 % auf transparent | – |
| `.choice` | `--choice-opacity` | opacity | 1 | wie PC |
| `.choice:disabled` | `--choice-opacity` | | 0.45 | wie PC |
| `.qz-opt:disabled` | `--choice-opacity` | (gesperrte Antworten bleiben voll sichtbar) | 1 | wie PC |
| `.chip` | `--chip-height` | height | `--control-height` | wie PC |
| `.chip` | `--chip-fill` | background | `--surface` | wie PC |
| `.chip` | `--chip-border` | border | 2px solid `--line-control` | wie PC |
| `.chip` | `--chip-font` | color | `--text` | wie PC |
| `.chip` | `--chip-size` | font-size (Gewicht 600) | `--fs-sm` | wie PC |
| `.chip` | `--chip-radius` | border-radius | `--r-pill` | wie PC |
| `.chip` | `--chip-border-hover` | border-color bei :hover | `--accent` | – |
| `.chip` | `--chip-border-color` | border-color in Ruhe | `--line-control` | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-fill` | | Akzent 18 % | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-border` | | 2px solid `--accent` | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-border-color` | | `--accent` | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-font` | | `--accent-text` | wie PC |
| `.marker` | `--marker-fill` | background | Akzent 18 % | wie PC |
| `.marker` | `--marker-border` | border | 1px solid Akzent-Rand | wie PC |
| `.marker` | `--marker-font` | color | `--text-strong` | wie PC |
| `.marker b` | `--marker-bold` | color (Gewicht 800) | `--accent-text` | wie PC |
| `.badge` | `--badge-fill` | background | `--neutral` 15 % | wie PC |
| `.badge` | `--badge-font` | color | `--text-muted` | wie PC |
| `.marker, .badge` | `--pill-size` | font-size | `--fs-sm` | wie PC |
| `.marker, .badge` | `--pill-radius` | border-radius | `--r-pill` | wie PC |
| `.marker, .badge` | `--pill-weight` | font-weight | `--weight-choice` | wie PC |
| `.eyebrow` | `--eyebrow-font` | color | `--text-muted` | wie PC |
| `.eyebrow` | `--eyebrow-size` | font-size (Gewicht 700, `--lh-tight`, `text-transform: uppercase`) | `--fs-xs` | wie PC |
| `.eyebrow` | `--eyebrow-lock` | letter-spacing | 0.06em | wie PC |
| `.tip__bubble` | `--tip-width` | max-width | 260px | wie PC |
| `.tip__bubble` | `--tip-fill` | background | `--paper` | wie PC |
| `.tip__bubble` | `--tip-shadow` | box-shadow | `--shadow-bubble` | wie PC |
| `.tip__bubble` | `--tip-radius` | border-radius | 16px 16px 16px 6px | wie PC |
| `.tip__bubble` | `--tip-size` | font-size | `--fs-sm` | wie PC |
| `.tip__bubble` | `--tip-weight` | font-weight (nie vom Begriff erben) | `--weight-text` | wie PC |
| `.tip__bubble` | `--tip-row` | line-height | 1.45 | wie PC |
| `.tip__bubble` | `--tip-text` | text-align (nie vom Begriff erben) | left | wie PC |
| `.tip__bubble` | `--tip-spelling` | text-transform (nie vom Begriff erben, z. B. aus einer Eyebrow; `letter-spacing: normal` steht fest in der Regel) | none | wie PC |
| `.tip__bubble` | `--tip-layer` | z-index | `--z-tooltip` | wie PC |
| `.tip__tail` | `--tip-tail-position` | top (unter der Blase; die Regel liest `top: var(--tip-tail-position)` und `bottom: var(--tip-tail-bottom)` mit Ruhewert auto; `.tip--bottom` stellt `--tip-tail-position: auto` und `--tip-tail-bottom: 100%` um) | 100% | wie PC |
| `.tip__tail` | `--tip-tail-bottom` | bottom | auto | wie PC |
| `.tip--bottom .tip__tail` | `--tip-tail-bottom` | | 100% | wie PC |
| `.tip__tail` | `--tip-tail-left` | left (`.tip--end` stellt nach dem Schema `tip-tail-left`/`-right` um: left auto, right 16px) | 16px | wie PC |
| `.tip__tail` | `--tip-tail-right` | right | auto | wie PC |
| `.tip__tail` | `--tip-tail-width` | width | 20px | wie PC |
| `.tip__tail` | `--tip-tail-height` | height | 10px | wie PC |
| `.tip__tail` | `--tip-tail-form` | clip-path | polygon(0 0, 100% 0, 50% 100%) | wie PC |
| `.tip__tail` | `--tip-tail-fill` | background | `--paper` | wie PC |
| `.tip__bubble` | `--tip-opacity` | opacity | 0 | wie PC |
| `.tip__bubble` | `--tip-visibility` | visibility | hidden | wie PC |
| `.tip__bubble` | `--tip-pointer` | pointer-events | none | wie PC |
| `.tip:is(:hover, :focus-visible, .is-open) .tip__bubble` | `--tip-opacity` | | 1 | wie PC |
| `.tip:is(:hover, :focus-visible, .is-open) .tip__bubble` | `--tip-visibility` | | visible | wie PC |
| `.tip.is-open .tip__bubble` | `--tip-pointer` | | auto | wie PC |
| `.tip__bubble` | `--tip-font` | color | `--text-strong` | wie PC |
| `.tip__bubble` | `--tip-left` | left | 0 | wie PC |
| `.tip__bubble` | `--tip-right` | right | auto | wie PC |
| `.tip--end .tip__bubble` | `--tip-left` | | auto | wie PC |
| `.tip--end .tip__bubble` | `--tip-right` | | 0 | wie PC |
| `.tip__bubble` | `--tip-top` | top | auto | wie PC |
| `.tip__bubble` | `--tip-bottom` | bottom | 100% + 10px (Zipfel) + Tooltip → Begriff | wie PC |
| `.tip--bottom .tip__bubble` | `--tip-top` | | 100% + 10px (Zipfel) + Tooltip → Begriff | wie PC |
| `.tip--bottom .tip__bubble` | `--tip-bottom` | | auto | wie PC |
| `.tip--end .tip__bubble` | `--tip-radius` | | 16px 16px 6px 16px | wie PC |
| `.tip--bottom .tip__bubble` | `--tip-radius` | | 6px 16px 16px 16px | wie PC |
| `.tip--bottom.tip--end .tip__bubble` | `--tip-radius` | | 16px 6px 16px 16px | wie PC |
| `.tip--bottom .tip__tail` | `--tip-tail-form` | (sitzt oben an der Blase, zeigt nach oben) | polygon(50% 0, 100% 100%, 0 100%) | wie PC |
| `.tip__bubble` | `--tip-spread` | width | max-content | wie PC |
| `.tip` | `--tip-cursor` | cursor (der Begriff sieht sonst aus wie der Text um ihn) | help | wie PC |
| `.prose` | `--prose-row` | line-height (jede Klasse, die `--prose-row` setzt, liest sie selbst als `line-height`) | `--lh-relaxed` | wie PC |

**Verhalten:** `.tip` öffnet bei :hover, Fokus oder Antippen (`.is-open`, `connectTips` in `js/core/tooltip.js`); nochmal Antippen schließt. Ein Tipp in die offene Blase lässt sie offen: Nur die angetippte Blase (`.is-open`) nimmt Klicks an, bei Hover und Fokus gehen sie hindurch. `.eyebrow` in `--accent-text` an `.rule-card__label`, `.exercise-type`, `.expl-card__step`. `<strong>`: `--text-strong` ohne Farbe. `<b>` färbt nur, wo eine Tabelle es nennt.

**Icons:** Strich-Icons als SVG, Strich 1.6, `currentColor`. Eigene Zeichen: Play-Dreieck in `.sbs-dot` gefüllt, `viewBox 0 0 24 24`, Pfad `M6 3.5v17l15-8.5z`, `fill: currentColor`; Pfeil `svg.rule-section__arrow` `viewBox 0 0 24 24`, Pfad `M6 9l6 6 6-6`, Strich 2.2, runde Enden; Masken immer `mask: <Symbol> center / contain no-repeat`. Griff der Seitenleiste: `span.sidebar__grip-ico` als Maske (Variable `--grip-symbol` an `:root`), `viewBox 0 0 24 24`, Pfad `M4 12h10M10 7l5 5-5 5M19 5v14` (Pfeil an Kante →|), Strich 1.8, runde Enden; zugeklappt um 180° gedreht. Panels und Leiste aus `ICONS` in `js/core/icons.js`, Fächer und Module aus dem Katalog.

## Dialoge

```
div.overlay                              liegt über (alles), Zeile, mittig (senkrecht: `--overlay-position`)
  div.dialog                             Spalte
    (Titelzeile)                         Zeile; trägt den Rand Dialog
    (Inhalt)                             füllt den Rest, scrollt (Ausnahme Erklär-Player: dort scrollt nur `.expl-steps`); trägt den Rand Dialog
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.overlay` | `--overlay-veil` | background | `--backdrop` | wie PC |
| `.overlay` | `--overlay-blur` | backdrop-filter | blur(3px) | wie PC |
| `.overlay` | `--overlay-position` | align-items | center | wie PC |
| `.overlay` | `--overlay-layer` | z-index | `--z-overlay` | wie PC |
| `.overlay` | `--overlay-top` | top | 0 | wie PC |
| `.overlay` | `--overlay-bottom` | bottom | 0 | wie PC |
| `.dialog` | `--window-width` | width | 480px | 100% |
| `.dialog` | `--window-max` | max-width | 100% | wie PC |
| `.dialog` | `--window-height` | max-height | 100dvh − 2 × Rand Overlay | wie PC |
| `.dialog` | `--dialog-radius` | border-radius | `--r-xl` | wie PC |
| `.dialog` | `--dialog-fill` | background | `--surface` | wie PC |
| `.dialog` | `--dialog-shadow` | box-shadow | `--shadow-lg` | wie PC |
| `.dialog` | `--dialog-entrance` | animation | pop 0.18s ease | wie PC |
| `.dialog` | `--dialog-overhang` | overflow (schneidet Streifen und farbige Titelzeilen an der Rundung ab; der Inhalt scrollt, nicht der Dialog) | hidden | wie PC |
| `.dialog.learn-window` | `--window-width` | | 560px | 100% |
| `.overlay:has(> .learn-window)` | `--overlay-position` | align-items (oben verankert statt mittig) | flex-start | – |
| `.overlay:has(> .bigcard)` | `--overlay-position` | (Handy: die Karte füllt den ganzen Bildschirm, Overlay-Rand 0) | center | stretch |
| `.dialog.expl-dialog` | `--window-width` | (im schmalen Player nach [Player](player.md) auch über 600 px 100%) | 900px | 100% |
| `.dialog.expl-dialog--wide` | `--window-width` | | 1180px | 100% |

`@keyframes pop` in `base.css`: von `scale(0.96)` und `opacity: 0`.

**Verhalten:** `role="dialog" aria-modal="true"` am `.dialog` (nicht am Overlay; bei der Rückfrage an `.learn-confirm__box`), Titel über `aria-labelledby` oder `aria-label`; das Ziel von `aria-labelledby` ist das Element, das nur den Titeltext enthält (das × steht daneben, nicht darin). Schließen per ×, Klick daneben und Escape. Beim Öffnen geht der Fokus in den Dialog (auf ein genanntes Element, sonst auf den Dialog selbst mit `tabindex="-1"`), alle anderen Kinder von `body` sind `inert` (ausgenommen bei einer Ansicht am Handy, `.overlay--view` und `.overlay--view-fixed`: dort werden nur `main` und `aside` unter der Ansicht `inert`; Handy-Kopf mit „zurück“ und Haus, die untere Leiste `nav.bottombar` (über sie wechselt man die Ansicht) und das Tipp-Maskottchen bleiben bedienbar); beim Schließen wird beides zurückgenommen und der Fokus kehrt zum auslösenden Element zurück. Ein Klick daneben schließt nur, wenn auch der Druck (`pointerdown`) auf dem Overlay begann (eine Textmarkierung, die daneben endet, schließt nicht).

**Erklärungen gehören zum Thema.** Eine Erklärung öffnet sich als Erklär-Player auf der Seite ihres Themas. Andere Seiten verlinken auf die Themenseite mit Anker (`html/page.html?view=topic&module=<module-id>#<explanation-id>`, z. B. `#octet-rule`, [data.md](data.md#aufruf-und-url-parameter)), Knöpfe auf derselben Seite nutzen `data-explain="…"`.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.tip__bubble`, `.tip__tail` | über dem Begriff (`.tip--bottom`: unter dem Begriff) |
| `.tip__tail` | unter der Blase (`.tip--bottom`: über der Blase), 16px vom linken Rand der Blase (`.tip--end`: vom rechten) |
