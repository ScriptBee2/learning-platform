# Architektur Lernportal

Wie Katalog, Profile, Inhalte und Engines zusammenspielen. Aussehen und Schreibregeln: `DESIGN.md` (Kern, immer zuerst) und `design/` (eine Datei je Baustein).

## Aufruf und Navigation

| URL | Inhalt |
|---|---|
| `/?<id>` bzw. `index.html?id=<id>` | Startseite: Fächer, in denen das Profil mindestens ein Modul sieht |
| `html/page.html?view=hub&fach=<fach>&id=<id>` | Fach-Übersicht: sichtbare Module des Fachs |
| `html/page.html?view=thema&modul=<modul-id>&id=<id>` | Thema mit Engines |
| `html/<thema>.html?id=<id>` | eigene Seite (Typ `custom`) |
| `…#<erklärung>` | öffnet eine Schritt-für-Schritt-Erklärung direkt |

**Handy (bis 600 px):** Themenseite und eigene Seiten eines Themas (`page--thema`, z. B. das Periodensystem) haben oben eine Kopfzeile (`.thema-kopf`: Zurück, Haus, Titel) und unten die Leiste (`baueLeiste` aus `js/page/leiste.js`): ein Eintrag für die Seite selbst („Wissen“, im Periodensystem „PSE“) und einer je Panel mit `data-baustein` (Name aus dem Panel-Titel oder `data-kurz`). Styles dafür am Ende von `css/base.css`. Ein Fenster wird zur Ansicht zwischen Kopf und Leiste mit `overlay--ansicht` (setzt die Leiste) oder `overlay--ansicht-fest` (fest im HTML, z. B. der Bindungsfilm). Periodensystem auf dem Handy: Umschalter „Hauptgruppen“/„Alle“ (`data-modus` an der Tafel), Stoffgruppen über der Tafel (dieselben Knöpfe, auf dem Handy in `#psWerkzeug` umgehängt), Element-Blatt über den ganzen Schirm; „Bindung“ in der Leiste startet „Bindung bauen“, ein Wechsel der Ansicht beendet es. Niedrige Handys (`@media (max-width: 600px) and (max-height: 760px)`, z. B. 375 × 667 oder jedes Handy mit eingeblendeten Browserleisten) bekommen je Datei einen eigenen Block mit weniger Luft und kleineren Größen (Quiz, Übungen, Wörter-Rennen, Periodensystem); die Tafel „Hauptgruppen“ schrumpft ihre Zeilen (`--ps-zeile-h` als Höchstwert). Gemeinsame Handy-Bausteine: `.kopf-link` (unterstrichener Knopf rechts in einer Titelzeile, „Beenden“/„Alle Spiele“, `css/base.css`), `.lern-rund` mit den Symbolen `--ico-zurueck`/`--ico-weiter`/`--ico-fertig` (runder Knopf, `css/lernfenster.css`, z. B. „Weiter“ im Quiz; dieselbe Form haben die Knöpfe im Lösungsweg der Übungen), `.maskottchen-ecke` (Maskottchen im Inhalt sitzt unten rechts mit Blase darüber wie das Tipp-Maskottchen, z. B. im Forscher-Labor). Ebenen: Maskottchen `--z-float` < Leiste `--z-leiste` < Fenster `--z-overlay`.

Ohne gültiges Profil zeigt jede Seite nur die Willkommensseite (`showWelcome` in `js/page/messages.js`, Gerüst `html/vorlagen/willkommen.html`, Styles in `css/seiten.css`; lädt `seiten.css` nach, wo die Seite es nicht einbindet). Module außerhalb des Profils zeigen „nicht freigeschaltet“. Alle Links tragen `id` (und ein ausdrücklich gewähltes `lang`) weiter, siehe `js/core/navigation.js`. `home.html` leitet auf `index.html` weiter.

## Katalog: `data/catalog.json`

Einzige Quelle dafür, was es gibt. Zugang regelt der Katalog nicht, das machen die Profile.

```json
{
  "sprachen": ["de", "en"], "standardSprache": "de",
  "start": { "sprachen": ["de", "en"] },
  "faecher": [{ "id": "mathe", "titel": { "de": "Mathe", "en": "Maths" }, "text": {…}, "accent": "mathe", "icon": "assets/icons/mathe.svg" }],
  "module": [{
    "id": "mathe-sek2-grundlagen", "fach": "mathe", "stufe": "sek2", "thema": "grundlagen",
    "titel": {…}, "seitentitel": {…}, "text": {…}, "accent": "green", "icon": "…", "draft": false,
    "sprachen": ["de"],
    "typen": [
      { "typ": "regelkarten", "slot": "main" },
      { "typ": "lernkarten", "slot": "aside" },
      { "typ": "uebungen", "slot": "aside" },
      { "typ": "tipps" }
    ],
    "explain": ["binomische-formeln"]
  }]
}
```

- `id` ist immer `<fach>-<stufe>-<thema>` (der Test prüft das).
- `draft: true` = Entwurf: nur das Lehrer-Profil sieht das Modul (mit Badge „Entwurf“), Schüler nie, auch wenn es in ihrem Profil steht. Ein Entwurf darf noch Inhaltsdateien fehlen lassen; die Tests prüfen bei Entwürfen nur die Dateien, die es schon gibt. Ein freigegebenes Modul braucht jede Datei aus `typen` in jeder Sprache aus `sprachen`.
- Texte (`titel`, `text`, `seitentitel`) sind Schlüssel `"i18n:<fach>.<thema>.modul.titel"`; die Wörter stehen in `i18n/<sprache>.json`. Fehlt eine Sprache, gilt `standardSprache`.
- `sprachen` eines Moduls: in welchen Sprachen die Inhalte übersetzt sind. Die erste ist der Ersatz, wenn die gewünschte fehlt.
- `typen`: welche Bausteine das Modul hat. `slot` ist `main` (Hauptfläche) oder `aside` (Seitenleiste). `tipps` hat keinen Slot.
- Seitenleiste: Reihenfolge, Titel, Icon und Farbe legt jede Engine selbst fest (`export const PANEL = { title, icon, accent, rank }`), den Rahmen baut `panelHtml()` aus `js/core/panel.js`. Reihenfolge des Lernwegs: Lernkarten (1) → Übungen (2) → Quiz (3) → Spiele (4).
- Typ `custom`: `{ "typ": "custom", "href": "html/<thema>.html", "inhalte": ["texte", "quiz", "tipps"] }`. Die Seite startet mit `runCustomPage("<modul-id>", start)`: Profil prüfen, die genannten Inhaltsdateien laden, die Texte der Seite einsetzen, dann `start({ session, modul, content, texts })`, das `{ close }` für die eigenen Dialoge zurückgibt. Sie zeigt sich ganz in der Inhaltssprache.

## Profile: `profiles/<id>.json`

```json
{ "module": ["mathe-sek2-grundlagen"], "sprache": "de", "maskottchen": { "typ": "hamster", "name": "Dr. Hermann" } }
```

- Dateiname = ID: sechs Kleinbuchstaben, zufällig. Neues Profil: `npm run new-profile -- --module <id,id|*> [--sprache en] [--typ hamster|nacho|fisch|schildkroete] [--maskottchen "Name"]` gibt die ID aus.
- `maskottchen.typ`: `hamster`, `nacho`, `fisch` oder `schildkroete` (Registry in `js/core/mascot.js`); jeder Typ braucht `mascot.greeting.<typ>` in `i18n/<sprache>.json`.
- `"*"` = Lehrer: sieht alle Module, auch Entwürfe (mit Badge „Entwurf“). Schüler sehen nur eingetragene Module, Entwürfe nie.
- Zuordnung Name → ID nur lokal in `AGENTS.local.md` (gitignored).
- **Profile sind öffentlich** (öffentliches Repo, GitHub Pages). Die ID personalisiert die Ansicht, sie schützt nichts. In Profile gehören keine Namen, Noten oder sonstige personenbezogene Daten.

## Inhalte: `data/content/<fach>/<stufe>/<thema>/<typ>.json`

Jede Inhaltsdatei gibt es einmal für alle Sprachen. Wo Text steht, steht `"i18n:<schlüssel>"`; `loadResolved(pfad, lang)` aus `js/core/i18n.js` lädt die Datei und setzt die Texte der Sprache ein (siehe „Sprachen“).

| Typ | Schema |
|---|---|
| `regelkarten` | `{ sections: [{ id, title, accent, text?, rules: [Regel] }] }`. Jede Lochkarte: Bild → Merksatz → Beispiel; keine typischen Fehler (`mistake`/`mistakes` verbietet der Test). **Kurze Rückseite** (Physik, Chemie, Mathe Grundlagen), sobald eine Regel `merksatz` und keine `formula` hat: `label`, `card` oder `cardText`, `bild?` (SVG unter `assets/bilder/<fach>/`, zeigt den Grund statt eines Warum-Textes; Texte leer mit `data-i18n`, Wörter in `i18n/<sprache>.json`), `merksatz`, dann entweder Wörter (`examples: [{ word, note? }]`) oder Formeln wie im Formel-Modus (`examples: [TeX \| { tex, note?, ok? }]`; der Merksatz darf `$…$` enthalten). **Formel-Modus** (Mathe), Regel: `label`, `card` (TeX, nur Zeichen, Zahlen, Einheiten – Wörter nur als `\htmlData{i18n=…}{}`) **oder** `cardText` (reiner Text für die Vorderseite, Zeilenumbruch mit `\n`), `title?`, `formula`, `condition?`, `inWords`, `steps?`, `whyLabel?`, `why`, `derivation?`, `examples: [TeX \| { tex, note?, ok? }]`. **Text-Modus** (Sprachen, ohne KaTeX), sobald ein Abschnitt `text: true` hat. Regel: `art`, `label`, `word` (Beispielwort, HTML), `rule` (Kurzbegriff), `merksatz`, `examples: [{ word, note? }]`. Sonderfall `art: "satz"`: `label`, `rule`, `words: [{ w, color }]`, `legend: [{ label, color }]`, jedes Wort als Chip in seiner Palettenfarbe |
| `lernkarten` | `{ cards: [{ front, section \| accent, merksatz?, intro?, ordered?, items?: [{ label, tex \| text }], itemsInRow? (Formeln nebeneinander), points?: [{ term, text }], explainBtn?, pictures?: [{ src, caption?, nurPc?, captionNurPc? }] }] }`. `section` übernimmt die Farbe des Regelkarten-Abschnitts. Reihenfolge auf der Rückseite: Merksatz, Formeln, Stichpunkte, Schritt-für-Schritt-Knopf, kleine Bilder |
| `uebungen` | `{ tasks: [{ topic, level: easy\|medium\|hard, type, q \| qHtml, note, ergebnis? \| ergebnisHtml?, solution: [{ title, rule?, text?, tex? }] }] }`. `topic` = `id` eines Regelkarten-Abschnitts. `q`/`ergebnis` sind TeX (groß gesetzt), `qHtml`/`ergebnisHtml` reines HTML für Aufgaben ohne Formeln (Sprachen); HTML gewinnt, wenn beides da ist |
| `quiz` | `{ topics?: { <id>: "Name" }, fragen: [{ topic, level: easy\|medium\|hard, q, opts: ["richtig", "falsch", …], fixed?, a? }] }`. Erste Antwort ist richtig, angezeigt wird gemischt; mit `fixed: true` bleibt die Reihenfolge und `a` ist der Index der richtigen. `q`, `opts` sind HTML (kein Tipp: das Quiz fragt ohne Hilfe ab) mit `$…$` für TeX. `topic` = Regelkarten-Abschnitt oder Schlüssel aus `topics`. Mathe fragt nach dem *Erkennen* (welche Regel, was zuerst), gerechnet wird in `uebungen`. Je Stufe mindestens rund 25 Fragen, damit sich Runden à 10 nicht wiederholen |
| `spiele` | `{ spiele: [{ id, titel, untertitel, icon, accent, soon? }], …Inhalt der Spiele }`. `id` wählt das Spiel aus `GAMES` (siehe Engines); unbekannte IDs oder `soon: true` erscheinen als „Bald“. Wort-Spiele (`wortfangen`, `wortrennen`): `arten: { <key>: { label, hint, accent, words: ["…"] } }`, mindestens zwei Wortarten (Spiele brauchen Störwörter). Forscher-Labor (`forscherlabor`): `versuche: [{ id, name, frage, antworten: [richtige zuerst, …], warum, labels: { … }, sortiert? }]`; `id` wählt die Zeichnung aus `js/engine/spiele/forscherlabor-versuche.js`, `labels` sind die Beschriftungen im Bild, `name` erscheint in der Auswertung bei den kniffligen, `sortiert: true` zeigt die Antworten nach Text sortiert (A, B, C) statt gemischt. Sortierband (`sortierband`): `sortierband: [{ name, kisten: [{ name, farbe, dinge: [{ name, icon, warum? }] }] }]`; jedes Thema mindestens zwei Kisten, `farbe` ist der Schildrand der Kiste, `warum` die Erklärung bei Denkfallen (sonst „… gehört zu …“) |
| `tipps` | `{ tips: ["…"] }` |

Texte in `i18n/` dürfen HTML und Formeln in `$…$` enthalten (nur eigene, vertrauenswürdige Inhalte). Texte aus dem Katalog sind reiner Text und werden beim Einsetzen escaped. Die Startseiten-Tipps liegen in `data/content/start/tipps.json` (Texte `start.tipps.tipp-<n>`).

## Engines: `js/engine/<typ>.js`

Jede Engine exportiert `mount(slot, data, ctx)` und gibt `{ close }` zurück (schließt ihre Dialoge, z. B. wenn eine Erklärung aufgeht). `slot` ist das DOM-Element des Slots, `data` die Inhaltsdatei, `ctx` = `{ t, modul, typ, sections, math, mascot }`: Übersetzer, Katalog-Eintrag, Typ-Eintrag (z. B. `accent`), die Themen-Abschnitte des Moduls (aus den Regelkarten; Lernkarten und Übungen nehmen daraus Titel und Farben), KaTeX-Helfer in der Inhaltssprache (`createMath(lang)`) und das Maskottchen des Profils (`createNarrator(el)`, `showResult(el, erreicht, moeglich)`, `createRunner(el, { facing })` für Spiele, siehe unten). Dialoge legt die Engine selbst an, einmal pro Seite. Neue Engines in `js/engine/registry.js` eintragen. `js/page/thema.js` lädt Inhalte und Erklärungen, baut die Hülle und ruft die Engines in Katalog-Reihenfolge auf.

Engines: `regelkarten`, `lernkarten`, `uebungen`, `quiz`, `spiele`, `tipps`; dazu der Erklär-Player `explainer.js` (kein Katalog-Typ, sondern über `explain` im Modul).

**Feste Gerüste als Vorlagen:** Fenster, Panels, Startschirm, Blätter und Karten stehen als `<template data-vorlage="…">` in `html/vorlagen/<datei>.html` (`kern` = Panel und Startschirm, dazu `quiz`, `uebungen`, `regelkarten`). Eine Engine nennt ihre Dateien in `export const VORLAGEN = [...]`; `thema.js` lädt sie zusammen mit den Inhalten (`ladeVorlagen` aus `js/core/vorlagen.js`), eigene Seiten laden sie selbst (Periodensystem: Quiz). Danach klont `vorlage(name, t)` ohne Warten und übersetzt `data-i18n`/`data-i18n-attr` (`data-i18n-vor` setzt ein Zeichen davor, z. B. „← “). Das JS füllt nur ein: Texte per `textContent`, `innerHTML` nur für Inhalte, die als HTML/KaTeX aus den Daten kommen. Panel: `panel(t, PANEL, inhalt)` aus `js/core/panel.js`. Gestylt wird über Klassen, nicht über IDs (IDs bleiben nur, wo JS oder Tests ein Teil finden).

### Startfenster: `js/core/start.js`

- Quiz und Übungen öffnen mit demselben Startfenster: Titel mit Panel-Icon, Modulname, bei Übungen die Themenwahl (Chips), dann drei Stufen-Karten. Ein Klick auf eine Stufe startet; Karten ohne Inhalt sind gesperrt. „Nochmal“ am Ende führt zurück hierher.
- `startSchirm(t, { icon, title, sub, topics?, levels })` (Vorlagen `start`, `start-thema`, `start-stufe` in `html/vorlagen/kern.html`) + `bindStart(root, { onStart(topic, level), isEmpty? })`. Styles `.start`, `.topic-chip`, `.level-card` in `css/lernfenster.css`, zusammen mit dem Fenster-Gerüst von Quiz und Übungen; Farbe aus dem Akzent des Fensters.
- Das Seitenmenü zeigt nur noch den Start-Button.

### Laufende Runde auf dem Handy: `js/core/lernrunde.js`

- `lernRunde(overlay, t, { name, icon, frage, text, bleiben, mittendrin, beenden })` → `{ stufe(text), laeuft(an) }`, genutzt von Quiz und Übungen. Baut die Titelzeile (Name mit Icon, Stufe als Schildchen), „Beenden“ neben den Fortschrittspunkten und die Rückfrage von unten (Vorlagen `lern-titel`, `lern-beenden`, `lern-rueckfrage` in `kern.html`). Gefragt wird nur, wenn `mittendrin()` wahr ist.
- `is-laeuft` am Fenster: das Handy-CSS zeigt dann Titelzeile und Beenden und lässt das Maskottchen Pause machen. Am PC bleibt alles ausgeblendet.
- Fortschrittspunkte `.lern-punkte`/`.lern-punkt--ok|--no|--jetzt` (css/lernfenster.css): im Quiz immer, bei den Übungen nur auf dem Handy (am PC „Aufgabe 1 von 8“).
- Quiz auf dem Handy: Antworten A–D, Rückmeldung nur über die Antworten (✓/✗ wie am PC), bei falsch unten rechts der runde Weiter-Knopf, richtig bleibt 1,3 s stehen, Ergebnis mit einem Knopf „Beenden“. Übungen: Lösungsweg klappt unter der Aufgabe auf (Klasse `is-loesung`, am PC ersetzt er die Aufgabe), ‹ im ersten Schritt schließt ihn.

### Lernkarten: `js/engine/lernkarten.js`

- Im Seitenmenü steht ein **Karteikasten**: farbige Reiter abwechselnd links/rechts, flache Holzfront mit Etikett („6 Karten“). Hover/Fokus zieht eine Karte heraus („Karte öffnen →“). Klick öffnet die große Karte im Dialog.
- `createLernkarten(box, cards, { t, size? })` → `{ open(index), close }` baut Kasten und Dialog. `cards: [{ front, body, color? | style? }]`: `body` ist das fertige HTML der Rückseite, `color` eine Akzentfarbe (`setAccent`), `style(element)` färbt Reiter und Dialog selbst (z. B. `data-cat` im Periodensystem). `size` z. B. `"sm"` für den schmalen Dialog.
- `mount` baut die Rückseiten aus der `lernkarten`-Datei (Formel-Liste) und ruft `createLernkarten`. Die Chemie-Seiten rufen `createLernkarten` direkt: Bindungsarten mit eigenen Karten (`{ front, color, body }`), das Periodensystem mit selbst gebauten Rückseiten.
- `fillCardBox(box, cards, t)` baut nur den Kasten (ohne Dialog). Styles `.card-box*` in `css/engine/lernkarten.css` (auch im Periodensystem eingebunden).
- Trefferfläche ist nur die sichtbare Form (Reiter + Kartenfläche), nicht das Rechteck neben dem Reiter; Karten haben unten keinen Rand und werden hinter der Front abgeschnitten.

### Quiz: `js/engine/quiz.js`

- `mount` baut das Panel, `createQuiz(data, ctx)` → `{ open, close }` den Dialog: Stufe wählen → 10 Fragen → Ergebnis mit Maskottchen („Nochmal“ führt zurück zur Stufenwahl).
- Die Chemie-Seiten nutzen `createQuiz` direkt mit ihrer eigenen `quiz`-Datei; ihr Panel-Button heißt `#quizBtn`.
- **Keine ständigen Wiederholungen:** Je Modul (`storeKey`) merkt sich `localStorage` die gestellten Fragen. `pickSet` nimmt zuerst ungesehene, Themen reihum; erst wenn eine Stufe ganz durch ist, beginnt das Gedächtnis neu.
- Styles in `css/engine/quiz.css` (Präfix `qz`), immer Quiz-Lila.

### Spiele: `js/engine/spiele.js`, Spiel-Pakete in `spiele/<id>/`

- `spiele.js` baut nur das Panel in der Seitenleiste und die Spielauswahl. Welche Spiele es gibt, steht im Verzeichnis `export const GAMES = { wortfangen, wortrennen, forscherlabor, sortierband }`.
- **Ein Spiel = ein Modul** mit `create(spiel, data, ctx)` → `{ open, close, fenster }`. `spiel` ist der Eintrag aus `spiele`, `data` die ganze Spieldatei (also auch `arten`), `ctx` wie bei den Engines. Das Spiel legt seinen Dialog einmal an; `open()` zeigt den Startschirm, `close()` stoppt alles, blendet aus und ruft danach `ctx.nachSchliessen?.()`. `fenster` ist ein Promise auf das Overlay (sobald das Paket geladen ist).
- **Handy:** Spielauswahl und Spiel sind Ansichten der unteren Leiste (`.overlay--ansicht`, `js/page/leiste.js`). Wählt man ein Spiel, wandert die Klasse von der Auswahl ans Spiel; schließt sich das Spiel selbst, wandert sie zurück und die Auswahl öffnet wieder. Die Leiste folgt der Klasse. `spiele.js` setzt jedem Spiel den Spielkopf ein (Vorlage `spiel-kopf` in `html/vorlagen/spiele.html`): Name mit Würfel, rechts „Alle Spiele“ (`data-action="close"`) oder „Beenden“ (`data-action="cancel"`), je nachdem, ob das Spiel gerade sein ✕ oder seinen Abbrechen-Knopf zeigt. Die Punkte liegen als Schild in der rechten oberen Ecke der Spielfläche (Spielzeile und Fläche teilen sich eine Rasterzelle). Was ein Spiel auf dem Handy anders anordnet, steht in seinem `<id>.css` unter `.overlay--ansicht`.
- **Zeitsteuerung nur über `createTimers()`** aus `js/core/timers.js` (`later`, `every`, `frame`, `clear`). Beim Abbrechen, Schließen und vor jedem neuen Schirm ruft das Spiel `timers.clear()`, damit nichts unsichtbar weiterläuft. Zufall über `pick`/`pickOther` aus `js/core/random.js` (`pickOther` gibt `null` zurück statt endlos zu suchen, wenn es keine andere Wahl gibt).
- **Spiel-Paket:** jedes Spiel ist ein Ordner `spiele/<id>/` mit
  - `<id>.html`: das Gerüst als `<template data-vorlage="…">` (Fenster, Schirme, Teile). Texte über `data-i18n`/`data-i18n-attr` (Schlüssel aus `i18n/`), Inhalte aus der Spieldatei setzt das JS per `textContent` (`innerHTML` nur, wo die Spieldatei bewusst HTML liefert: Merksätze, Labor-Fragen). Bildpfade (`src`) gelten relativ zum Paketordner, Bilder liegen in `spiele/<id>/bilder/`. Ein übersetzter Satz mit hervorgehobenem Teil („Fang alle **Nomen**!“): `textMitLuecke` aus `paket.js`.
  - `<id>.css`: alles Aussehen des Spiels, Klassen mit eigenem Präfix (`sb-` Sortierband, `wf-` Wörter-Fangen, `wr-` Wörter-Rennen, `labor-` Forscher-Labor). Am Fenster `--spiel-breite` setzen statt die Breite zu überschreiben. Zeichnungsfarben, die mehrfach vorkommen, als Palette oben in der Datei.
  - `<id>.js`: nur Verhalten. `ladePaket(new URL("./", import.meta.url), id)` aus `js/engine/spiele/paket.js` holt Templates und CSS (einmal je Seite); `open()` wartet darauf. `vorlage(vorlagen, name, t)` klont und übersetzt ein Template. Knöpfe über `data-action` und einen Klick-Zuhörer am Fenster. Zustände als Klassen; nur ständig wechselnde Werte (Positionen, Tempo) setzt das JS als Style oder CSS-Variable. Maße aus dem Layout lesen statt feste px-Zahlen.
  - **Alle Spielfenster gleich groß, nichts springt:** 790 × 560 (`--fenster-breite`, `--spiel-hoehe` an `.spiel-dialog` in `spiele.css`), nie größer als der Bildschirm. Dialog mit `spiel-dialog--fest`; darunter eine `.spiel-flaeche`, in der Spiel, Start, Auswertung und Abbruch übereinander liegen (immer nur eins sichtbar). Die Spielszene füllt die Fläche (Rennen: mehr Himmel, Sortierband: Halle, Wörter-Fangen: Feld); die Labor-Bühne bekommt die Höhe unter der Frage-Zeile, ihre Breite folgt aus 2 : 1. Jeder Schirm muss hineinpassen (Labor-Auswertung mit bis zu 10 Chips: kleineres Maskottchen, Chips über die ganze Breite). Schirme schneiden ab (Konfetti); scrollen nur auf schmalen Bildschirmen und wenn der Bildschirm niedriger als das Fenster ist.
  - Auswertung: `ergebnisKnoten(kopf, merkHtml, knoepfe)` und `merkzettelHtml` aus `js/engine/spiele/merkzettel.js`.
  - Kein Shadow DOM: die Maskottchen bringen ihr CSS global mit und erscheinen auf den Schirmen (im Wörter-Rennen sogar im Spielfeld).
- **Styles:** Gemeinsames (Panel, Auswahl, Fenster, HUD, Schirme, runde Auswahlknöpfe `.spiel-race-opt`, Maskottchen, Merkzettel) in `css/engine/spiele.css`.
- **Neues Spiel:** Paket-Ordner anlegen und das Modul in `GAMES` eintragen, neue Texte unter `spiele.…` in `i18n/de.json` und `i18n/en.json`, Eintrag in `spiele` der Spieldatei. Bis das Modul fertig ist, steht der Eintrag mit `soon: true` als „Bald“ in der Auswahl.
- **Maskottchen als Spielfigur:** `const figur = ctx.mascot.createRunner(el, { facing: "right", shadow: true })`. Regel: **das Spiel bewegt, die Figur posiert.** Position und Sprunghöhe setzt das Spiel am Container (`el`), die Figur bleibt auf der Stelle und liefert nur die Pose. Größe über `--mascot-size` am Container. Hebt das Spiel den Container an, wandert der eingebaute Schatten mit; dann `shadow: false` und einen eigenen Schatten auf den Boden zeichnen.
  - Schleifen: `stand()`, `walk()`, `run()`, `swim()`, `air()` (Flugphase, wenn das Spiel die Luftzeit selbst bestimmt).
  - Einmal-Clips geben ein Promise zurück (`true` = fertig gespielt, `false` = von einem neuen Clip oder `destroy()` abgelöst) und kehren danach von selbst zur laufenden Schleife zurück: `jump(ms)`, `land(ms)`, `trip(ms)`, `cheer()`. `ms` streckt den Clip auf die Dauer des Spiels. Beim Sprung duckt sich die Figur bis 14 % der Dauer, springt bei 22 % ab und landet ab 80 %. Den Container also erst ab etwa 14 % anheben.
  - Die Figur erscheint in ihrer Seitenansicht (Schildkröte: Profil, ein Auge). Quiz, Tipps und Erzähler zeigen weiter die Vorderansicht.
  - `face("left" | "right")` dreht die Figur, `destroy()` räumt auf.
  - Figuren mit eigenen Spielclips (Liste in `figure.gameClips`): die Schildkröte. Die anderen nehmen bis dahin vorhandene Clips (Hüpfer statt Sprung) und blicken weiter nach vorn.
  - Ansehen und ausprobieren: `lib/schildkroete/dev/animationen.html`, Abschnitt „Spiele“ (Leertaste = Sprung).
- **Maskottchen als Sprecher:** `const sprecher = ctx.mascot.createSpeaker(el)` setzt die Tipp-Figur mit Sprechblase in den Container `el` (statt unten links auf die Seite). Die Figur lugt hervor; `say(text, titel)` lässt sie hochhüpfen und den Text tippen, `hide()` duckt sie weg, `destroy()` räumt auf. Größe über `--mascot-tip-size` (Hamster: `--hamster-tip-size`) am Container. Das Forscher-Labor erklärt so nach jedem Versuch.
- **Forscher-Labor:** Versuch ansehen, Antwort tippen, der Versuch läuft ab, das Maskottchen erklärt („Richtig!“ / „Nicht ganz!“), richtige Vorhersage = 1 Punkt. Nach der Lesezeit (Tippdauer der Sprechblase + 3,5 s) kommt der nächste Versuch von selbst. Zeichnungen in `js/engine/spiele/forscherlabor-versuche.js` (`createLab(svg, timers)` → `show(id, labels)`, `run()`, `stop()`; neue Zeichnung auch in `VERSUCH_IDS` eintragen, der Test prüft die Spieldatei dagegen). Texte nur in der Spieldatei.
- **Sortierband:** Thema wählen, 10 Dinge fahren auf dem Förderband heran und werden in die richtige Kiste gezogen (Zeiger-Ereignisse, geht mit Maus und Finger). Richtig = 1 Punkt; falsch oder vom Band gefallen: die richtige Kiste leuchtet, ein Zettel oben in der Halle erklärt (3 s, mit `warum` 5 s). Das Band wird mit jedem Teil schneller. Maskottchen nur auf Start- und Auswertungsschirm.

## Sprachen

**Alle Texte stehen zentral in `i18n/de.json` und `i18n/en.json`**, je Sprache genau eine Datei mit flachen Schlüsseln. Daten, Bilder und HTML enthalten keine Wörter, nur Schlüssel. Die Regeln für Schlüssel und Formeln stehen in DESIGN.md, Abschnitt 13.

- **Laden:** `js/core/i18n.js`. `loadTranslator(lang)` lädt `i18n/<lang>.json` (mit `de` als Ersatz) und liefert `t("schlüssel", { platzhalter })`; `t.roh(key)` liefert den Text ohne Platzhalter einzusetzen (für TeX wie `\frac{a}{b}`). `resolveTexts(wert, t)` ersetzt jedes `"i18n:<schlüssel>"` in einem JSON-Wert, `loadResolved(pfad, lang)` lädt und ersetzt in einem Schritt (Inhalte, Erklärungen, Elementnamen, Start-Tipps).
- **Sprachwahl:** `?lang=` in der URL, sonst `sprache` im Profil, sonst `standardSprache`.
- **Fehlende Übersetzung:** fehlt ein Inhaltsschlüssel in `en.json`, kommt der deutsche Text. Ist ein Modul gar nicht übersetzt (`sprachen` des Moduls), kommen seine Inhalte in der ersten Sprache des Moduls, die Oberfläche bleibt in der gewählten Sprache.
- **Neue Sprache:** in `catalog.sprachen` eintragen, `i18n/<sprache>.json` als Kopie von `de.json` anlegen und übersetzen, Formel-Schreibweise in `mathe.formel.*` setzen, die Sprache in `sprachen` der übersetzten Module ergänzen. Andere Dateien braucht es nicht.
- **HTML (eigene Seiten, Vorlagen, Spiele):** sichtbare Texte tragen einen Schlüssel (`data-i18n`, `data-i18n-html` für Text mit Markup, `data-i18n-attr="aria-label:key;title:key"`), `translateDom` aus `js/core/dom.js` setzt sie. JS-Texte laufen über `texts(key, params)`; die Texte einer eigenen Seite stehen unter `<fach>.<thema>.text.…`, `texte.json` des Moduls verweist darauf.
- **Erklärungen:** `data/explain/<id>.json` (`{ title, short, subtitle, scenes: [{ title, text }], labels }`) verweist auf `<fach>.erklaerung.<id>.…`. Im Code nur `D.t("key", params)`. Optional liefert `prepare(lang)` zusätzliche Daten in den Werkzeugkasten (Chemie: Elementnamen). Eine Datei pro Erklärung (`js/explain/<id>.js`), mit Handy-Fassung im Hochformat (`handy: { viewBox, scenes }`, Szenen aus einem Maßblatt je Bühne, siehe `design/player.md`); gemeinsame Zeichenteile eines Fachs im Werkzeugkasten `js/<fach>/zeichnen.js` (Chemie: Atome; Physik: Lampe, Strahlen, Schatten). Der Werkzeugkasten enthält keinen Text, Beschriftungen übergibt die Erklärung mit `D.t`.
- **Bilder** (`assets/bilder/<fach>/*.svg`): jedes Bild gibt es nur einmal. `js/core/bilder.js` lädt es per `fetch` und setzt es als echtes `<svg>` in die Seite (kein `<img>`), dann füllt `translateDom` die Texte in der Sprache des Inhalts. Jeder `<text>` ist leer und trägt `data-i18n="<fach>.bild.<bild>.<n>"` (oder `<fach>.bild.wort.<name>` für ein Wort, das der Bild-Werkzeugkasten aus `i18n/` holt). IDs im SVG bekommen beim Einsetzen einen Vorsatz, damit sich zwei Bilder auf einer Seite nicht stören. `tools/bilder/zeichnen.py` schreibt SVG und Bildtexte selbst.
- **Elementnamen:** `data/chemie/elemente.json` (Schlüssel `chemie.element.<Symbol>`, `chemie.stoffgruppe.<k>`), geladen über `loadElementNames(lang)` aus `js/chemie/elements.js`.
- **Formeln** gelten für alle Sprachen. `createMath(t)` aus `js/core/math.js` setzt die Schreibweise je Sprache über Makros aus `i18n/`: `\komma` (`mathe.formel.komma`), `\div` (`mathe.formel.geteilt`), `\kgV`/`\ggT` (`mathe.formel.kgv`/`ggt`). Ein Wort in einer Formel steht als `\htmlData{i18n=<schlüssel>}{}`; `math.js` setzt das Wort vor dem Zeichnen ein (als `\text{…}`, KaTeX mit `trust` nur für `\htmlData`).
- **Tests** (`tests/integration/data.test.js`): keine Sprachkopien, jeder benutzte Schlüssel existiert in `de.json`, `en.json` hat keine fremden Schlüssel, kein Inhaltsschlüssel ist ungenutzt, jede Sprache hat alle Oberflächen- und Bildschlüssel, Platzhalter gleich, SVG-Texte leer.

## Tests

`npm test` (Node ≥ 22 und Chrome oder Chromium). Läuft von überall: Pfade hängen nie davon ab, wo das Repo liegt. Den Browser sucht `tests/harness/find-chrome.js` in dieser Reihenfolge: `CHROME_PATH`, übliche Installationsorte (macOS, Linux, Windows; auch Edge), Programme im `PATH`, der Browser-Cache von Playwright (`npx playwright install chromium`, auch mit `PLAYWRIGHT_BROWSERS_PATH`). Unter Linux startet Chrome mit `--no-sandbox`, damit es auch in Containern und CI läuft. Ohne Browser schlagen nur die Seiten-Tests fehl, sofort und mit Hinweis, was zu tun ist.

- `tests/unit/`: reine Logik aus `js/core/`, `tools/` und der Browser-Suche des Test-Harness.
- `tests/integration/data.test.js`: Katalog, Inhalte, Profile und Oberflächentexte passen zusammen (bei Entwürfen nur vorhandene Inhaltsdateien).
- `tests/integration/pages.test.js`: echte Seiten in Headless-Chrome über einen eigenen Testserver mit Profilen aus `tests/fixtures/profiles/`. Die Fächer kommen aus dem Katalog, eine feste Liste gibt es nicht; die Spiele werden auch beim Abbrechen geprüft.
