# Grundbausteine: Knöpfe, Auswahl, Anzeige, Dialoge

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: `css/base.css` (Bausteine), `css/lernfenster.css` (`.lern-knopf`, `.lern-rund`).
**Inhalte:** keine eigenen. Knopf-Texte, die überall gleich sind (Schließen, Weiter, Zurück …), unter `common.…` in `i18n/`.

## Knöpfe

```
button.btn                               Zeile, mittig
  (Text)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `:root` | `--bedienhoehe` | height bzw. min-height aller Bedienelemente | 44px | 52px |
| `.btn` | `--btn-flaeche` | background | transparent | wie PC |
| `.btn` | `--btn-rand` | border | 1px solid `--neutral` | wie PC |
| `.btn` | `--btn-schrift` | color | `--text` | wie PC |
| `.btn` | `--btn-groesse` | font-size | `--fs-md` | wie PC |
| `.btn` | `--btn-gewicht` | font-weight | 600 | wie PC |
| `.btn` | `--btn-radius` | border-radius | `--r-md` | wie PC |
| `.btn` | `--btn-flaeche-hover` | background bei :hover (nicht an `:disabled`) | `--surface-hover` | – |
| `.btn` | `--btn-rand-hover` | border-color bei :hover | `--text-muted` | – |
| `.btn` | `--btn-rand-farbe` | border-color in Ruhe (zum Zurückstellen des Hovers am Handy) | `--neutral` | wie PC |
| `.btn` | `--btn-gesperrt` | opacity bei :disabled | 0.35 | wie PC |
| `.btn--primary` | `--btn-flaeche` | | Akzent 30 % | wie PC |
| `.btn--primary` | `--btn-rand` | | 1px solid Akzent-Rand | wie PC |
| `.btn--primary` | `--btn-schrift` | | `--accent-text` | wie PC |
| `.btn--primary` | `--btn-gewicht` | | 700 | wie PC |
| `.btn--primary` | `--btn-flaeche-hover` | | Akzent 42 % | – |
| `.btn--primary` | `--btn-rand-hover` | | `--accent` | – |
| `.btn--primary` | `--btn-rand-farbe` | | Akzent-Rand | wie PC |
| `.btn--sm` | `--btn-rand` | | none | wie PC |
| `.btn--sm` | `--btn-radius` | | `--r-pill` | wie PC |
| `.btn--sm` | `--btn-groesse` | | `--fs-sm` | wie PC |
| `.btn--sm` | `--btn-schrift` | | `--text-muted` | wie PC |
| `.btn` | `--btn-breite` | width | auto | wie PC |
| `.btn` | `--btn-hoehe` | min-height | `--bedienhoehe` | wie PC |
| `.btn` | `--btn-text` | text-align | center | wie PC |
| `.btn--block` | `--btn-breite` | | 100% | wie PC |
| `.btn.is-done` | `--accent` | Farbe aller Akzent-Stufen des Knopfs | `--success` | wie PC |
| `.btn.is-done` | `--accent-text` | | `--success-text` | wie PC |

Höchstens ein `.btn--primary` je Bereich. `.btn-row`: Zeile mit Umbruch.

```
button.lern-knopf                        Zeile, mittig
  (Text)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.lern-knopf` | `--lk-flaeche` | background | – | `--surface` |
| `.lern-knopf` | `--lk-rand` | border | – | 2px solid `--border-strong` |
| `.lern-knopf` | `--lk-schrift` | color | – | `--text-strong` |
| `.lern-knopf` | `--lk-groesse` | font-size | – | `--fs-md` |
| `.lern-knopf` | `--lk-gewicht` | font-weight | – | 700 |
| `.lern-knopf` | `--lk-radius` | border-radius | – | `--r-pill` |
| `.lern-knopf` | `--lk-breite` | width | – | 100% |
| `.lern-knopf` | `--lk-hoehe` | min-height | – | `--bedienhoehe` |
| `.lern-knopf--haupt` | `--lk-flaeche` | | – | `--accent` |
| `.lern-knopf--haupt` | `--lk-rand` | | – | 2px solid transparent |
| `.lern-knopf--haupt` | `--lk-schrift` | | – | `--on-accent` |

```
button.lern-rund                         Zeile, mittig
  span.lern-rund__ico                    Symbol (Maske)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.lern-rund` | `--rund-groesse` | width und height | – | `--bedienhoehe` |
| `.lern-rund` | `--rund-flaeche` | background | – | `--accent` |
| `.lern-rund` | `--rund-rand` | border | – | none |
| `.lern-rund` | `--rund-radius` | border-radius | – | 50% |
| `.lern-rund` | `--rund-schrift` | color (das Symbol nimmt sie an) | – | `--on-accent` |
| `.lern-rund` | `--rund-symbol` | mask-image (Strich 2.6) an `.lern-rund__ico` (die Variable steht am Knopf, damit Überschreibungen am Knopf ankommen) | – | `--ico-weiter` |
| `.lern-rund` | `--rund-symbol-farbe` | background an `.lern-rund__ico` (die Variable steht am Knopf, damit Überschreibungen am Knopf ankommen) | – | currentColor (= Schriftfarbe des Knopfs) |
| `.lern-rund` | `--rund-symbol-groesse` | width an `.lern-rund__ico`, Höhe über `aspect-ratio: 1` (die Variable steht am Knopf, damit Überschreibungen am Knopf ankommen) | – | 50% |

**Symbole** (Masken, SVG `viewBox="0 0 24 24"`, `fill="none"`, `stroke="black"`, `stroke-width` 2.6, `stroke-linecap` und `stroke-linejoin` round; als Daten-URL an `:root` in `css/lernfenster.css`):

| Variable | Zeichen | Pfad |
|---|---|---|
| `--ico-zurueck` | ‹ | `M15 5l-7 7 7 7` |
| `--ico-weiter` | › | `M9 5l7 7-7 7` |
| `--ico-fertig` | ✓ | `M5 12.5l4.5 4.5L19 7.5` |

Die Knöpfe der Navigation im Lösungsweg bleiben `.btn` und bekommen am Handy dieselbe Form wie `.lern-rund` (Variablen in [Lern-Fenster](lernfenster.md)).

`.lern-rund` wirkt nur am Handy; am PC sieht der Knopf aus wie sein eigener Baustein (`.qz-next`: Pille).

```
button.close                             Zeile, mittig
  (×)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.close` | `--close-groesse` | width und height | `--bedienhoehe` | wie PC |
| `.close` | `--close-zeichen` | font-size | 1.75rem | wie PC |
| `.close` | `--close-schrift` | color | `--text-muted` | wie PC |
| `.close` | `--close-radius` | border-radius | `--r-sm` | wie PC |
| `.close` | `--close-flaeche` | background | transparent | wie PC |
| `.close` | `--close-rand` | border | none | wie PC |
| `.close` | `--close-flaeche-hover` | background bei :hover | `--surface-hover` | – |
| `.close--on-accent` | `--close-schrift` | | `--accent-text` | wie PC |
| `.close--on-accent` | `--close-flaeche-hover` | | Akzent 42 % | – |

`.close` steht rechts außen in seiner Titelzeile.

```
button.kopf-link | button.ueb-link       Zeile, mittig
  (Text)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.kopf-link, .ueb-link` | `--link-hoehe` | height | `--bedienhoehe` | wie PC |
| `.kopf-link, .ueb-link` | `--link-gewicht` | font-weight | 700 | wie PC |
| `.kopf-link, .ueb-link` | `--link-flaeche` | background | transparent | wie PC |
| `.kopf-link, .ueb-link` | `--link-rand` | border | none | wie PC |
| `.kopf-link` | `--link-groesse` | font-size | `--fs-sm` | wie PC |
| `.kopf-link` | `--link-schrift` | color | `--text-muted` | wie PC |
| `.kopf-link` | `--link-linie` | text-decoration | underline | wie PC |
| `.kopf-link, .ueb-link` | `--link-linie-abstand` | text-underline-offset | 3px | wie PC |
| `.ueb-link` | `--link-groesse` | | `--fs-md` | wie PC |
| `.ueb-link` | `--link-schrift` | color | `--text` | wie PC |
| `.ueb-link` | `--link-linie` | | none | wie PC |
| `.ueb-link` | `--link-linie-hover` | text-decoration bei :hover | underline | – |
| `.ueb-link--tip[aria-expanded="true"]` | `--link-linie` | | underline | wie PC |
| `.ueb-link--tip` | `--link-schrift` | | `--yellow-text` | wie PC |
| `.ueb-link--next` | `--link-schrift` | | `--text-muted` | wie PC |
| `.ueb-link--next` | `--link-schrift-hover` | color bei :hover (nur diese Variante ändert beim Hover die Farbe; die Unterstreichung bei Hover gilt für alle `.ueb-link`) | `--text-strong` | – |

```
button.btn.sfs-knopf                     Zeile (Inhalt links: `justify-content: flex-start` statt „mittig“ von `.btn`)
  span.sfs-punkt                         Zeile, mittig
    svg                                  Dreieck
  span.sfs-knopf__text                   Spalte
    b                                    „Schritt für Schritt“
    small                                „Erklärung ansehen“

ul.sfs-zeilen                            Spalte (Abstand davor wie beim Erklär-Knopf: `abstand-kasten`)
  li  (je Erklärung)
    button.sfs-zeile                     Zeile, verteilt, Höhe aus dem Inhalt (kein `.btn`; eigene Regeln)
      (Name)
      span.sfs-punkt                     Zeile, mittig
        svg                              Dreieck
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.sfs-knopf` | `--btn-flaeche` | background | Akzent 30 % | wie PC |
| `.sfs-knopf` | `--btn-schrift` | color | `--accent-text` | wie PC |
| `.sfs-knopf` | `--btn-breite` | width | 100% | wie PC |
| `.sfs-knopf` | `--btn-text` | text-align | left | wie PC |
| `.sfs-knopf` | `--btn-rand` | border | 1px solid Akzent-Rand | wie PC |
| `.sfs-knopf` | `--btn-radius` | border-radius | `--r-md` | wie PC |
| `.sfs-knopf` | `--btn-flaeche-hover` | background bei :hover | Akzent 42 % | – |
| `.sfs-knopf` | `--btn-rand-hover` | border-color bei :hover | `--accent` | – |
| `.sfs-knopf` | `--btn-rand-farbe` | | Akzent-Rand | wie PC |
| `.sfs-knopf b` | `--sfs-titel` | font-size (Gewicht 700) | `--fs-md` | wie PC |
| `.sfs-knopf small` | `--sfs-unter` | font-size (Gewicht 400) | `--fs-sm` | wie PC |
| `.sfs-knopf small` | `--sfs-unter-blass` | opacity | 0.85 | wie PC |
| `.sfs-zeile` | `--sfs-zeile-flaeche` | background | `--surface` | wie PC |
| `.sfs-zeile` | `--sfs-zeile-rand` | border | 1px solid `--neutral` | wie PC |
| `.sfs-zeile` | `--sfs-zeile-radius` | border-radius | `--r-md` | wie PC |
| `.sfs-zeile` | `--sfs-zeile-flaeche-hover` | background bei :hover | Akzent 10 % | – |
| `.sfs-zeile` | `--sfs-zeile-rand-hover` | border-color bei :hover | `--accent` | – |
| `.sfs-zeile` | `--sfs-zeile-rand-farbe` | border-color in Ruhe | `--neutral` | wie PC |
| `.sfs-zeile` | `--sfs-zeile-schrift` | color | `--text-strong` | wie PC |
| `.sfs-zeile` | `--sfs-zeile-gewicht` | font-weight (Größe erbt `--fs-md`) | 600 | wie PC |
| `.sfs-zeile` | `--sfs-zeile-breite` | width (Text links) | 100% | wie PC |
| `.sfs-punkt` | `--sfs-punkt` | width und height | 36px | wie PC |
| `.sfs-punkt` | `--sfs-punkt-radius` | border-radius | 50% | wie PC |
| `.sfs-punkt svg` | `--sfs-dreieck` | width und height | 42% | wie PC |
| `.sfs-punkt` | `--sfs-punkt-flaeche` | background | `--accent-text` | wie PC |
| `.sfs-punkt` | `--sfs-punkt-rand` | border | none | wie PC |
| `.sfs-punkt` | `--sfs-punkt-ico` | color (Dreieck, `currentColor`) | `--surface` | wie PC |
| `.sfs-zeile .sfs-punkt` | `--sfs-punkt-flaeche` | | Akzent 30 % | wie PC |
| `.sfs-zeile .sfs-punkt` | `--sfs-punkt-rand` | | 1px solid Akzent-Rand | wie PC |
| `.sfs-zeile .sfs-punkt` | `--sfs-punkt-ico` | | `--accent-text` | wie PC |
| `.sfs-zeile .sfs-punkt` | `--sfs-punkt` | | 34px | wie PC |

`.sfs-knopf` gebaut von `explainKnopf(id, t)`, `.sfs-zeilen` von `explainZeilen([{ id, label }])`. Eine Karte hat das eine oder das andere.

## Auswahl und Anzeige

```
button.wahl                              (Aufbau setzt der Inhalt: .level-card, .qz-opt)
button.chip[aria-pressed]                Zeile, mittig
span.marke | span.badge                  in der Zeile (`.marke` inline, `.badge` `inline-block`); (Text)
p.eyebrow                                (Text)
span.tip[data-tip]                       (Begriff)
  span.tip__blase                        liegt über (direkt über dem Begriff)
    (Text)
    span.tip__zipfel                     liegt über (unten links an der Blase; `.tip--unten`: oben links)
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.wahl` | `--wahl-flaeche` | background | `--surface` | wie PC |
| `.wahl` | `--wahl-rand` | border | 2px solid `--line-control` | wie PC |
| `.wahl` | `--wahl-radius` | border-radius | `--r-md` | wie PC |
| `.wahl` | `--wahl-text` | text-align | left | wie PC |
| `.wahl` | `--wahl-hoehe` | min-height | `--bedienhoehe` | wie PC |
| `.wahl` | `--wahl-rand-hover` | border-color bei :hover | `--accent` | – |
| `.wahl` | `--wahl-rand-farbe` | border-color in Ruhe | `--line-control` | wie PC |
| `.wahl` | `--wahl-heben` | transform bei :hover (Hover nur `:hover:not(:disabled)`) | translateY(-2px) | – |
| `.wahl` | `--wahl-schatten-hover` | box-shadow bei :hover (nicht an `:disabled`) | 0 6px 14px `--accent` 30 % auf transparent | – |
| `.wahl` | `--wahl-deckkraft` | opacity | 1 | wie PC |
| `.wahl:disabled` | `--wahl-deckkraft` | | 0.45 | wie PC |
| `.qz-opt:disabled` | `--wahl-deckkraft` | (gesperrte Antworten bleiben voll sichtbar) | 1 | wie PC |
| `.chip` | `--chip-hoehe` | height | `--bedienhoehe` | wie PC |
| `.chip` | `--chip-flaeche` | background | `--surface` | wie PC |
| `.chip` | `--chip-rand` | border | 2px solid `--line-control` | wie PC |
| `.chip` | `--chip-schrift` | color | `--text` | wie PC |
| `.chip` | `--chip-groesse` | font-size (Gewicht 600) | `--fs-sm` | wie PC |
| `.chip` | `--chip-radius` | border-radius | `--r-pill` | wie PC |
| `.chip` | `--chip-rand-hover` | border-color bei :hover | `--accent` | – |
| `.chip` | `--chip-rand-farbe` | border-color in Ruhe | `--line-control` | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-flaeche` | | Akzent 18 % | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-rand` | | 2px solid `--accent` | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-rand-farbe` | | `--accent` | wie PC |
| `.chip[aria-pressed="true"]` | `--chip-schrift` | | `--accent-text` | wie PC |
| `.marke` | `--marke-flaeche` | background | Akzent 18 % | wie PC |
| `.marke` | `--marke-rand` | border | 1px solid Akzent-Rand | wie PC |
| `.marke` | `--marke-schrift` | color | `--text-strong` | wie PC |
| `.marke b` | `--marke-fett` | color (Gewicht 800) | `--accent-text` | wie PC |
| `.badge` | `--badge-flaeche` | background | `--neutral` 15 % | wie PC |
| `.badge` | `--badge-schrift` | color | `--text-muted` | wie PC |
| `.marke, .badge` | `--pille-groesse` | font-size | `--fs-sm` | wie PC |
| `.marke, .badge` | `--pille-radius` | border-radius | `--r-pill` | wie PC |
| `.marke, .badge` | `--pille-gewicht` | font-weight | 600 | wie PC |
| `.eyebrow` | `--eyebrow-schrift` | color | `--text-muted` | wie PC |
| `.eyebrow` | `--eyebrow-groesse` | font-size (Gewicht 700, `--lh-tight`, `text-transform: uppercase`) | `--fs-xs` | wie PC |
| `.eyebrow` | `--eyebrow-sperrung` | letter-spacing | 0.06em | wie PC |
| `.tip__blase` | `--tip-breite` | max-width | 260px | wie PC |
| `.tip__blase` | `--tip-flaeche` | background | `--paper` | wie PC |
| `.tip__blase` | `--tip-schatten` | box-shadow | `--shadow-blase` | wie PC |
| `.tip__blase` | `--tip-radius` | border-radius | 16px 16px 16px 6px | wie PC |
| `.tip__blase` | `--tip-groesse` | font-size | `--fs-sm` | wie PC |
| `.tip__blase` | `--tip-gewicht` | font-weight (nie vom Begriff erben) | 400 | wie PC |
| `.tip__blase` | `--tip-zeile` | line-height | 1.45 | wie PC |
| `.tip__blase` | `--tip-text` | text-align (nie vom Begriff erben) | left | wie PC |
| `.tip__blase` | `--tip-schreibung` | text-transform und letter-spacing (nie vom Begriff erben, z. B. aus einer Eyebrow) | none, normal | wie PC |
| `.tip__blase` | `--tip-ebene` | z-index | `--z-tooltip` | wie PC |
| `.tip__zipfel` | `--tip-zipfel-lage` | top (unter der Blase; die Regel liest `top: var(--tip-zipfel-lage)` und `bottom: var(--tip-zipfel-unten)` mit Ruhewert auto; `.tip--unten` stellt `--tip-zipfel-lage: auto` und `--tip-zipfel-unten: 100%` um) | 100% | wie PC |
| `.tip__zipfel` | `--tip-zipfel-unten` | bottom | auto | wie PC |
| `.tip--unten .tip__zipfel` | `--tip-zipfel-unten` | | 100% | wie PC |
| `.tip__zipfel` | `--tip-zipfel-links` | left (`.tip--end` stellt nach dem Schema `tip-zipfel-links`/`-rechts` um: left auto, right 16px) | 16px | wie PC |
| `.tip__zipfel` | `--tip-zipfel-breite` | width | 20px | wie PC |
| `.tip__zipfel` | `--tip-zipfel-hoehe` | height | 10px | wie PC |
| `.tip__zipfel` | `--tip-zipfel-form` | clip-path | polygon(0 0, 100% 0, 50% 100%) | wie PC |
| `.tip__zipfel` | `--tip-zipfel-flaeche` | background | `--paper` | wie PC |
| `.tip__blase` | `--tip-deckkraft` | opacity | 0 | wie PC |
| `.tip__blase` | `--tip-sichtbarkeit` | visibility | hidden | wie PC |
| `.tip:is(:hover, :focus-visible, .is-open) .tip__blase` | `--tip-deckkraft` | | 1 | wie PC |
| `.tip:is(:hover, :focus-visible, .is-open) .tip__blase` | `--tip-sichtbarkeit` | | visible | wie PC |
| `.tip__blase` | `--tip-schrift` | color | `--text-strong` | wie PC |
| `.tip__blase` | `--tip-links` | left | 0 | wie PC |
| `.tip__blase` | `--tip-rechts` | right | auto | wie PC |
| `.tip--end .tip__blase` | `--tip-links` | | auto | wie PC |
| `.tip--end .tip__blase` | `--tip-rechts` | | 0 | wie PC |
| `.tip__blase` | `--tip-oben` | top | auto | wie PC |
| `.tip__blase` | `--tip-unten` | bottom | 100% + 10px (Zipfel) + Tooltip → Begriff | wie PC |
| `.tip--unten .tip__blase` | `--tip-oben` | | 100% + 10px (Zipfel) + Tooltip → Begriff | wie PC |
| `.tip--unten .tip__blase` | `--tip-unten` | | auto | wie PC |
| `.tip--end .tip__blase` | `--tip-radius` | | 16px 16px 6px 16px | wie PC |
| `.tip--unten .tip__blase` | `--tip-radius` | | 6px 16px 16px 16px | wie PC |
| `.tip--unten.tip--end .tip__blase` | `--tip-radius` | | 16px 6px 16px 16px | wie PC |
| `.tip--unten .tip__zipfel` | `--tip-zipfel-form` | (sitzt oben an der Blase, zeigt nach oben) | polygon(50% 0, 100% 100%, 0 100%) | wie PC |
| `.tip__blase` | `--tip-weite` | width | max-content | wie PC |
| `.tip` | `--tip-zeiger` | cursor (der Begriff sieht sonst aus wie der Text um ihn) | help | wie PC |
| `.prose` | `--prose-zeile` | line-height (jede Klasse, die `--prose-zeile` setzt, liest sie selbst als `line-height`) | `--lh-relaxed` | wie PC |

**Verhalten:** `.tip` öffnet bei :hover, Fokus oder Antippen (`.is-open`, `tippsAntippbar` in `js/core/dom.js`); nochmal Antippen schließt. `.eyebrow` in `--accent-text` an `.rule-card__label`, `.ueb-type`, `.expl-card__step`. `<strong>`: `--text-strong` ohne Farbe. `<b>` färbt nur, wo eine Tabelle es nennt.

**Icons:** Strich-Icons als SVG, Strich 1.6, `currentColor`. Eigene Zeichen: Play-Dreieck in `.sfs-punkt` gefüllt, `viewBox 0 0 24 24`, Pfad `M6 3.5v17l15-8.5z`, `fill: currentColor`; Pfeil `svg.rule-section__pfeil` `viewBox 0 0 24 24`, Pfad `M6 9l6 6 6-6`, Strich 2.2, runde Enden; Masken immer `mask: <Symbol> center / contain no-repeat`. Griff der Seitenleiste: `span.sidebar__griff-ico` als Maske (Variable `--griff-symbol` an `:root`), `viewBox 0 0 24 24`, Pfad `M4 12h10M10 7l5 5-5 5M19 5v14` (Pfeil an Kante →|), Strich 1.8, runde Enden; zugeklappt um 180° gedreht. Panels und Leiste aus `ICONS` in `js/core/panel.js`, Fächer und Module aus dem Katalog.

## Dialoge

```
div.overlay                              liegt über (alles), Zeile, mittig (senkrecht: `--overlay-lage`)
  div.dialog                             Spalte
    (Titelzeile)                         Zeile; trägt den Rand Dialog
    (Inhalt)                             füllt den Rest, scrollt (Ausnahme Erklär-Player: dort scrollt nur `.expl-steps`); trägt den Rand Dialog
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.overlay` | `--overlay-schleier` | background | `--backdrop` | wie PC |
| `.overlay` | `--overlay-unschaerfe` | backdrop-filter | blur(3px) | wie PC |
| `.overlay` | `--overlay-lage` | align-items | center | wie PC |
| `.dialog` | `--fenster-breite` | width | 480px | 100% |
| `.dialog` | `--fenster-max` | max-width | 100% | wie PC |
| `.dialog` | `--fenster-hoehe` | max-height | 100dvh − 2 × Rand Overlay | wie PC |
| `.dialog` | `--dialog-radius` | border-radius | `--r-xl` | wie PC |
| `.dialog` | `--dialog-flaeche` | background | `--surface` | wie PC |
| `.dialog` | `--dialog-schatten` | box-shadow | `--shadow-lg` | wie PC |
| `.dialog` | `--dialog-auftritt` | animation | pop 0.18s ease | wie PC |
| `.dialog` | `--dialog-ueberstand` | overflow (schneidet Streifen und farbige Titelzeilen an der Rundung ab; der Inhalt scrollt, nicht der Dialog) | hidden | wie PC |
| `.dialog.lern-fenster` | `--fenster-breite` | | 560px | 100% |
| `.overlay:has(> .lern-fenster)` | `--overlay-lage` | align-items (oben verankert statt mittig) | flex-start | – |
| `.overlay:has(> .bigcard)` | `--overlay-lage` | (Handy: die Karte füllt den ganzen Bildschirm, Overlay-Rand 0) | center | stretch |
| `.dialog.expl-dialog` | `--fenster-breite` | (im schmalen Player nach [Player](player.md) auch über 600 px 100%) | 900px | 100% |
| `.dialog.expl-dialog--breit` | `--fenster-breite` | | 1180px | 100% |

`@keyframes pop` in `base.css`: von `scale(0.96)` und `opacity: 0`.

**Verhalten:** `role="dialog" aria-modal="true"` am `.dialog` (nicht am Overlay; bei der Rückfrage an `.lern-rueckfrage__box`), Titel über `aria-labelledby` oder `aria-label`; das Ziel von `aria-labelledby` ist das Element, das nur den Titeltext enthält (das × steht daneben, nicht darin). Schließen per ×, Klick daneben und Escape.

**Erklärungen gehören zum Thema.** Eine Erklärung öffnet sich als Erklär-Player auf der Seite ihres Themas. Andere Seiten verlinken per Anker (`periodensystem.html#oktettregel`), Knöpfe auf derselben Seite nutzen `data-explain="…"`.

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.tip__blase`, `.tip__zipfel` | über dem Begriff (`.tip--unten`: unter dem Begriff) |
| `.tip__zipfel` | unter der Blase (`.tip--unten`: über der Blase), 16px vom linken Rand der Blase (`.tip--end`: vom rechten) |
