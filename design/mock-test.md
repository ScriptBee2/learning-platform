# Probetest

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md). Braucht außerdem: [base-components.md](base-components.md), [topic-page.md](topic-page.md), [learning-window.md](learning-window.md), [steps.md](steps.md), [player.md](player.md).
Beschreibt: `css/engine/mock-test.css`, `js/engine/mock-test.js`, `html/templates/mock-test.html`.
**Werte:** `css/values/mock-test.css`.
**Inhalte:** `data/content/<subject>/<level>/<topic>/mock-test.json`, Texte unter `<subject>.mock-test.<test-id>.…`. Oberfläche: `mock-test.…`. Aufbau der Datei: [data.md](data.md#probetest).

Ein Probetest ist ein echter Test zum Üben, in jedem Fach möglich. Er ist ein eigener Hauptteil der Themenseite (Typ `mock-test`, `MAIN`), Rahmen `page--scroll`. Das Kind rechnet auf Papier, wie in der Klassenarbeit; die App zeigt Aufgaben, Zeit, Ergebnis und Lösungsweg.

## Ablauf

1. **Warten:** Das Blatt ist verschwommen und nicht bedienbar (`inert`). Darüber der Startkasten mit Titel, „3 Aufgaben · 30 BE · 45 min“ und zwei Karten: **Auf Zeit** („mit Timer, ohne Hilfe“) und **Üben** („ohne Timer, mit Tipps“). Fokus auf „Auf Zeit“.
2. **Auf Zeit:** Die Zeit läuft rückwärts (`mm:ss`) im Kopf des Blatts, darunter „von 45 min · 30 BE“ und der Knopf „Fertig – Zeit stoppen“. Keine Tipps, keine Ergebnisse. Der Kopf bleibt beim Rollen oben stehen.
3. **Fertig** (Knopf oder Zeit um): Der Kopf zeigt „Fertig“ und „nach 31:48 von 45 min“; ist die Zeit um, „Zeit um“ in `--danger-text`. Jetzt hat jede Teilaufgabe „Ergebnis zeigen“.
4. **Üben:** Der Kopf zeigt „Üben“ und „30 BE · ohne Timer“. Jede Teilaufgabe hat gleich „Tipp“ (wenn es einen gibt) und „Ergebnis zeigen“.
5. **Ergebnis und Lösungsweg:** „Ergebnis zeigen“ deckt das Ergebnis unter der Aufgabe auf (Formel, bei Zeichenaufgaben das Bild des fertigen Graphen), darunter erscheint „Lösungsweg zeigen →“. Das öffnet den [Erklär-Player](player.md#erklär-player) wie bei den Bruch-Erklärungen in Grundlagen (`openWorkedSolution` in `js/engine/explainer.js`): Titel „Aufgabe 1 a)“, Untertitel „Lösungsweg“. Links die [Lösungsweg-Bühne](player.md#lösungsweg-bühne), rechts die Karten des Schritts.

Die App merkt sich nichts: Neu laden oder einen anderen Test wählen beginnt wieder beim Warten. Läuft die Zeit, fragt das Wechseln des Tests nicht nach.

## Am Handy gesperrt

Am Handy (bis 600 px, `PHONE`) öffnet sich kein Probetest. Die Karteikarte des Moduls bleibt auf der Fachseite sichtbar; Antippen öffnet statt der Themenseite den Hinweis (`js/parts/mock-test-phone.js`, Template `mock-test-phone` in `html/templates/mock-test.html`). Gefragt wird beim Antippen, nicht beim Aufbau der Seite.

- **Ebene:** modal über `openOverlay` ([Dialoge](base-components.md)), Schleier `--backdrop-soft` ohne Unschärfe. Escape, ×, „Okay“ und Tippen daneben schließen; der Fokus liegt auf „Okay“ und geht danach zurück zur Karte.
- **Figur:** das Maskottchen aus dem Profil (`loadFigure`, ruhig: `idleCalm`), unten rechts, 120 px. Fehlt die Figur, kommt die Blase allein.
- **Blase:** über der Figur, im Aussehen der Tipp-Blase am Handy, Zipfel unten rechts. Oben der Name der Figur als Eyebrow, darunter `mock-test.phone.text`, darunter der Knopf „Okay“ (`mock-test.phone.ok`, gelbe Pille), × oben rechts. Die fertige Tipp-Blase der Figuren hat keinen „Okay“-Knopf und wird nicht geändert; der Hinweis hat deshalb eine eigene Blase.
- **Direkter Link:** Wird die Themenseite eines Probetests am Handy direkt geöffnet, zeigt `page.js` die Fachseite seines Fachs mit offenem Hinweis.

```
div.overlay
  div.mock-test-phone                      role="dialog", aria-modal, aria-labelledby → Text · Spalte, rechts angeschlagen
    div.mock-test-phone__bubble            Spalte, links
      button.close.mock-test-phone__close  oben rechts in der Blase
      span.eyebrow.mock-test-phone__name   Name der Figur
      p.mock-test-phone__text
      button.mock-test-phone__ok           „Okay“
    div.mock-test-phone__figure            aria-hidden · die Figur
```

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.overlay:has(> .mock-test-phone)` | `--overlay-veil` | background | `--backdrop-soft` | wie PC |
| `.overlay:has(> .mock-test-phone)` | `--overlay-blur` | backdrop-filter | none | wie PC |
| `.mock-test-phone` | `--mock-test-phone-right` | right | 6px | wie PC |
| `.mock-test-phone` | `--mock-test-phone-bottom` | bottom | 6px | wie PC |
| `.mock-test-phone` | `--mock-test-phone-left` | left (so breit darf die Blase werden) | `--sp-4` | wie PC |
| `.mock-test-phone` | `--mock-test-phone-gutter` | gap (Blase → Figur, Platz für den Zipfel) | `--sp-3` | wie PC |
| `.mock-test-phone__figure` | `--mascot-size` | width, height | 120px | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-bubble-fill` | background | `--paper` | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-bubble-radius` | border-radius | `--r-lg` | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-bubble-shadow` | box-shadow | `--shadow-md` | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-bubble-inner` | padding | `--sp-3` `--sp-4` | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-bubble-gutter` | gap | `gap-eyebrow` | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-tail-right` | right des Zipfels | 26px | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-tail-size` | border-width des Zipfels (unten 0) | 10px | wie PC |
| `.mock-test-phone__bubble` | `--mock-test-phone-tail-bottom` | bottom des Zipfels | calc(-1 * var(--mock-test-phone-tail-size)) | wie PC |
| `.mock-test-phone__name` | `--eyebrow-font` | color | `--amber-text` | wie PC |
| `.mock-test-phone__text` | `--mock-test-phone-text-size` | font-size | `--fs-md` | wie PC |
| `.mock-test-phone__text` | `--mock-test-phone-text-color` | color | `--text-strong` | wie PC |
| `.mock-test-phone__ok` | `--mock-test-phone-ok-gap` | margin-top | `--sp-2` | wie PC |
| `.mock-test-phone__ok` | `--mock-test-phone-ok-fill` | background | `--yellow` | wie PC |
| `.mock-test-phone__ok` | `--mock-test-phone-ok-font` | color (Gewicht 700) | `--on-accent` | wie PC |
| `.mock-test-phone__ok` | `--mock-test-phone-ok-size` | font-size | `--fs-sm` | wie PC |
| `.mock-test-phone__ok` | `--mock-test-phone-ok-inner` | padding | `--sp-2` `--sp-4` | wie PC |

Die Spalte „PC“ gilt, obwohl der Hinweis nur am Handy erscheint: Die Werte stehen ohne Media-Query.

## Liste der Tests

Immer, auch bei nur einem Test:

- **PC:** Seitenleiste mit zwei Feldern (Icon `pencil`): „Einzelthemen“ (Tests ohne `kind`) und „Gemischte Tests“ (`kind: "mixed"`). Ein Feld ohne Test fehlt. Je Test eine Karte mit Titel und „30 BE · 45 min“, der offene Test `aria-pressed="true"`. Keine untere Leiste am Handy (nur ein Reiter).
- **Handy:** über dem Blatt eine Auswahl: ein Knopf mit dem Titel des offenen Tests und „Test 1 von 5 · 30 BE · 45 min“, darunter aufgeklappt die Liste aller Tests (dieselben Karten). Escape oder Tippen daneben klappt zu.

Die Tests heißen nach ihrem Thema, nicht „Test 1“. Ein Test darf mehr Aufgaben haben als ein anderer und Zeichen- oder Ableseaufgaben mit Bild enthalten (Felder: [Daten: Probetest](data.md#probetest)).

## Aufbau

```
div.mock-test                                      Spalte · PC: mittig, höchstens --mock-test-width breit
  div.mock-test__picker                            nur Handy
    button.choice.level-card.mock-test__picker-button   aria-expanded, aria-controls
      span.level-card__text
        span.level-card__name                      Titel des offenen Tests
        span.level-card__desc                      „Test 1 von 5 · 30 BE · 45 min“
      span.mock-test__picker-arrow                 rechts außen, „▾“ (offen „▴“), aria-hidden
    div.mock-test__picker-list  [hidden]           Spalte · liegt über (unter dem Knopf, volle Breite)
      button.choice.level-card  (je Test)          aria-pressed
  div.mock-test__stack                             Raster, alle Kinder in derselben Zelle (grid-area 1 / 1)
    div.paper.mock-test__sheet                     schlichtes Blatt: nur Beige, ohne Karos, Streifen und Randlinie · (data-state am div.mock-test: waiting | timed | done | practice)
      div.paper__content                           Spalte
        header.mock-test__head                     Zeile, verteilt; `align-items: flex-start` · im Lauf („timed“) bleibt er beim Rollen oben
          h2.mock-test__title
          div.mock-test__meta                      Spalte, rechts, Text rechts
            span.mock-test__clock                  Zeit („timed“), „Fertig“ („done“), „Üben“ („practice“); .is-over: „Zeit um“
            span.mock-test__info                   „30 BE“ / „von 45 min · 30 BE“ / „nach 31:48 von 45 min“ / „30 BE · ohne Timer“
            span.mock-test__info                   „45 min“ (nur „waiting“)
            button.btn.btn--primary.mock-test__stop   nur „timed“
        p.mock-test__lead                          Arbeitsauftrag des Tests
        section.mock-test__task  (je Aufgabe)      Spalte
          div.mock-test__task-head                 Zeile, verteilt
            span.eyebrow                           „Aufgabe 1“
            span.eyebrow                           „10 BE“
          p.mock-test__prompt                      nur was für alle Teilaufgaben gilt · fehlt ohne `prompt`
          div.mock-test__parts                     Raster · PC: zwei Spalten · Handy: eine
            div.mock-test__part  (je Teilaufgabe)  Spalte, links
              p.mock-test__part-head               eine Zeile Fließtext wie der Auftrag der Aufgabe, bricht um
                b.mock-test__label                 „a)“
                span.mock-test__part-prompt        Auftrag nur dieser Teilaufgabe, direkt hinter „a)“ · fehlt ohne `prompt`
              div.mock-test__question              Formel (KaTeX) · fehlt bei einer Aufgabe nur aus Bild
              div.mock-test__image  [hidden]       nur mit Bild (`image`): Zeile, mittig, füllt die Breite, das SVG höchstens --mock-test-image-width breit
              div.mock-test__actions               Zeile mit Umbruch, füllt die Breite (`align-self: stretch`), unten angeschlagen (alle Kästen einer Reihe gleich hoch, so stehen die Knöpfe nebeneinander auf einer Höhe) · nur „done“ und „practice“
                button.exercise-link               „💡 Tipp“ (nur „practice“ und wenn es einen Tipp gibt), aria-expanded
                button.exercise-link               „Ergebnis zeigen“, rechts außen
              p.mock-test__tip  [hidden]
              div.mock-test__result  [hidden]      Spalte
                span.eyebrow                       „Ergebnis“
                div.mock-test__result-formula      fehlt, wenn das Ergebnis nur ein Bild ist
                div.mock-test__result-image  [hidden]   nur mit Ergebnis-Bild (`resultImage`, z. B. der fertige Graph): wie `__image`
              button.exercise-link.mock-test__solution  [hidden]   „Lösungsweg zeigen →“ · nur mit Lösungsweg
    div.mock-test__start                           nur „waiting“ · oben mittig in der Zelle, über dem Blatt
      div.mock-test__start-box                     Spalte, Text mittig
        h2.mock-test__start-title
        p.mock-test__start-summary                 „3 Aufgaben · 30 BE · 45 min“
        button.choice.level-card  (Auf Zeit, Üben)
section.panel  (Seitenleiste, PC, je Gruppe eins) Titel „Einzelthemen“ bzw. „Gemischte Tests“
  div.mock-test__list                              Spalte
    button.choice.level-card  (je Test)            aria-pressed
```

Die Karten sind die Stufen-Karten des Startschirms ([Lern-Fenster](learning-window.md)) ohne Balken. Neu für alle: `.level-card[aria-pressed="true"]` (Rand und Fläche in Akzent wie beim Chip).

| Klasse | Variable | wirkt auf | PC | Handy |
|---|---|---|---|---|
| `.mock-test` | `--mock-test-width` | max-width | 760px | none |
| `.mock-test` | `--mock-test-gutter` | gap (Auswahl → Blatt) | `gap-text-text` | wie PC |
| `.mock-test__sheet` | `--sheet-fill` | background | `--paper` (ohne Karos) | wie PC |
| `.mock-test__sheet` | `--sheet-shadow` | box-shadow | `--shadow-md` | wie PC |
| `.mock-test__sheet` | `--sheet-radius` | border-radius | `--r-sm` | wie PC |
| `.mock-test__sheet` | `--sheet-overhang` | overflow (der Kopf bleibt im Lauf oben stehen; mit hidden ginge das nicht) | visible | wie PC |
| `.mock-test__sheet .paper__content` | `--mock-test-content-gutter` | gap | `gap-section` | wie PC |
| `.mock-test__sheet .paper__content` | `--mock-test-blur` | filter | none | wie PC |
| `.mock-test__head` | `--mock-test-head-gutter` | gap (Titel ↔ Angaben) | `gap-box` | wie PC |
| `.mock-test__head` | `--mock-test-head-line` | border-bottom | 1.5px solid `--sidebar-edge` | wie PC |
| `.mock-test__head` | `--mock-test-head-inner` | padding (oben, unten zur Linie) | `gap-title-content` 0 | wie PC |
| `.mock-test__head` | `--mock-test-head-fill` | background (im Lauf liegt der Kopf über den Aufgaben) | `--paper` | wie PC |
| `.mock-test__title` | `--mock-test-title` | font-size (Gewicht 700) | `--fs-xl` | `--fs-lg` |
| `.mock-test__meta` | `--mock-test-meta-gutter` | gap | `gap-below` | wie PC |
| `.mock-test__meta` | `--mock-test-meta-size` | font-size (Gewicht 600) | `--fs-sm` | wie PC |
| `.mock-test__meta` | `--mock-test-meta-color` | color | `--text-muted` | wie PC |
| `.mock-test__clock` | `--mock-test-clock-size` | font-size (Ziffern gleich breit) | `--fs-2xl` | `--fs-xl` |
| `.mock-test__clock` | `--mock-test-clock-color` | color | `--text-strong` | wie PC |
| `.mock-test__clock.is-over` | `--mock-test-clock-color` | | `--danger-text` | wie PC |
| `.mock-test__stop` | `--mock-test-stop-gap` | margin-top | `gap-small-card` | wie PC |
| `.mock-test__lead` | `--mock-test-lead-size` | font-size | `--fs-sm` | wie PC |
| `.mock-test__lead` | `--mock-test-lead-color` | color | `--text-muted` | wie PC |
| `.mock-test__task` | `--mock-test-task-gutter` | gap | `gap-title-content` | wie PC |
| `.mock-test__parts` | `--mock-test-parts-columns` | grid-template-columns | repeat(2, 1fr) | 1fr |
| `.mock-test__parts` | `--mock-test-parts-gutter` | gap | `gap-box` | wie PC |
| `.mock-test__part` | `--mock-test-part-border` | border | 1.5px dashed `--sidebar-edge` | wie PC |
| `.mock-test__part` | `--mock-test-part-radius` | border-radius | `--r-sm` | wie PC |
| `.mock-test__part` | `--mock-test-part-inner` | padding | `pad-box` | wie PC |
| `.mock-test__part` | `--mock-test-part-gutter` | gap | `gap-section` | wie PC |
| `.mock-test__question` | `--mock-test-question-size` | font-size | `--fs-lg` | wie PC |
| `.mock-test__image`, `.mock-test__result-image` | `--mock-test-image-width` | max-width des SVG (Breite sonst 100 %, Höhe aus dem Seitenverhältnis) | 360px | wie PC |
| `.mock-test__actions` | `--mock-test-actions-gutter` | gap | `gap-button` | wie PC |
| `.mock-test__actions .exercise-link` | `--link-size` | font-size (Tipp und „Ergebnis zeigen“ leiser als die Aufgabe) | `--fs-sm` | wie PC |
| `.mock-test__actions .exercise-link` | `--link-weight` | font-weight | `--weight-choice` | wie PC |
| `.mock-test__actions .exercise-link` | `--link-font` | color | `--text-muted` | wie PC |
| `.mock-test__actions .exercise-link` | `--link-font-hover` | color beim Darüberfahren | `--text-strong` | – |
| `.mock-test__tip` | `--mock-test-tip-size` | font-size | `--fs-sm` | wie PC |
| `.mock-test__tip` | `--mock-test-tip-color` | color | `--text-muted` | wie PC |
| `.mock-test__result` | `--mock-test-result-fill` | background | Akzent 10 % auf `--paper` | wie PC |
| `.mock-test__result` | `--mock-test-result-radius` | border-radius | `--r-sm` | wie PC |
| `.mock-test__result` | `--mock-test-result-inner` | padding | `pad-explain-line` `pad-explain-line-left` | wie PC |
| `.mock-test__result` | `--mock-test-result-gutter` | gap | `gap-eyebrow` | wie PC |
| `.mock-test[data-state="waiting"] .mock-test__sheet .paper__content` | `--mock-test-blur` | | blur(6px) | wie PC |
| `.mock-test__start` | `--mock-test-start-top` | padding-top (Abstand zur Oberkante des Blatts) (keine Beziehung passt) | `--sp-16` | `--sp-12` |
| `.mock-test__start` | `--mock-test-start-side` | padding-left und -right | `pad-card` | wie PC |
| `.mock-test__start-box` | `--mock-test-start-width` | max-width | 360px | wie PC |
| `.mock-test__start-box` | `--mock-test-start-fill` | background | `--paper` | wie PC |
| `.mock-test__start-box` | `--mock-test-start-shadow` | box-shadow | `--shadow-md` | wie PC |
| `.mock-test__start-box` | `--mock-test-start-radius` | border-radius | `--r-lg` | wie PC |
| `.mock-test__start-box` | `--mock-test-start-inner` | padding | `pad-dialog` | `pad-sheet` |
| `.mock-test__start-box` | `--mock-test-start-gutter` | gap | `gap-text-text` | wie PC |
| `.mock-test__start-title` | `--mock-test-start-title` | font-size (Gewicht 700) | `--fs-xl` | wie PC |
| `.mock-test__start-summary` | `--mock-test-start-summary-color` | color | `--text-muted` | wie PC |
| `.mock-test__list` | `--mock-test-list-gutter` | gap | `gap-small-card` | wie PC |
| `.mock-test__picker-list` | `--mock-test-picker-list-gutter` | gap | `gap-small-card` | wie PC |
| `.mock-test__picker-list` | `--mock-test-picker-list-inner` | padding | `pad-explain-line` | wie PC |
| `.mock-test__picker-list` | `--mock-test-picker-list-fill` | background | `--paper` | wie PC |
| `.mock-test__picker-list` | `--mock-test-picker-list-shadow` | box-shadow | `--shadow-md` | wie PC |
| `.mock-test__picker-list` | `--mock-test-picker-list-radius` | border-radius | `--r-md` | wie PC |
| `.mock-test__picker-list` | `--mock-test-picker-list-layer` | z-index | `--z-float` | wie PC |
| `.level-card[aria-pressed="true"]` | `--choice-fill` | | Akzent 18 % auf `--surface` | wie PC |
| `.level-card[aria-pressed="true"]` | `--choice-border-color` | | `--accent` | wie PC |

Layout-Wechsel: `--mock-test-picker-display` (PC none, Handy flex).

## Lage außerhalb des Flusses

| Teil | Lage |
|---|---|
| `.mock-test__picker-list` | unter dem Knopf der Auswahl, volle Breite (`top: calc(100% + gap-beside)`, links und rechts 0); `.mock-test__picker` ist der Bezug |
| `.mock-test__start` | über dem Blatt in derselben Zelle (`position: relative`, `z-index` `--z-raised`; das verschwommene Blatt bildet eine eigene Ebene) |
| `.mock-test[data-state="timed"] .mock-test__head` | bleibt beim Rollen oben (`position: sticky`, `top` 0; am Handy unter dem Kopf der Seite, `--topic-head-h`) |
