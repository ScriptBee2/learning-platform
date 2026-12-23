# Testkonzept für `app/`

Dieses Dokument beschreibt, wie die Tests der Lernplattform aufgebaut sind, nach welchen Regeln neue Tests entstehen
und was heute geprüft wird. Prosa auf Deutsch; Code, Dateinamen, Testtitel und Kommentare in den Tests auf Englisch.

**Grenze:** Getestet wird, was unter `app/` liegt (Code, Daten, Texte, Profile), dazu die Design-Richtlinien
(`DESIGN.md`, `design/`), soweit Werkzeuge und Tests sie lesen.

---

## 1. Regeln für gute Tests

Nach *writing-good-tests* aus *superpowers* von Jesse Vincent (MIT-Lizenz), auf dieses Projekt angepasst.

**Jeder Test nennt den Fehler, den er fängt.** Vor dem Schreiben die Code-Änderung nennen, die ihn rot macht
(die *Prüffrage*). Findet sich keine, oder machen ihn nur absichtliche Entscheidungen rot (ein Text, eine Konstante),
ist er ein Änderungsmelder: dann das Verhalten prüfen, das von der Entscheidung abhängt.

**Soll-Werte unabhängig herleiten.** Nie mit dem getesteten Code ausrechnen. Fachliches (Formel, Bindungsart,
Rechenergebnis) kommt aus Lehrbuch oder Rechnung von Hand, nie aus der Inhaltsdatei, die geprüft wird. Zählbares
(Anzahl der Aufgaben, Titel von Kapiteln, Namen von Fächern) liest der Test aus der Datei oder von der Seite.

**Das Echte prüfen.** Ein Mock bekommt keine Prüfung. Gemockt wird nur die langsame oder externe Ebene (das Netz
in Logik-Tests), alles andere bleibt echt. Zufall und Uhr kommen von außen: Code, der mischt oder wartet, nimmt eine
Zufallsquelle als Parameter; im Browser steuert der Test die Zeit (Abschnitt 5, „Uhr“). Viele Zufallsläufe sind kein
Ersatz für eine feste Folge.

**Verhalten statt Quelltext.** Kein Test durchsucht Code nach Zeilen. Ausnahme: Vollständigkeit und Gültigkeit von
Daten und Verträgen (jeder Textschlüssel in jeder Sprache, jedes Bild vorhanden, der YAML-Kopf von `DESIGN.md`, die
Links zwischen den Design-Dateien). Sie fangen echte Fehler.

**Nichts doppelt, auf der schnellsten Ebene.** Die Fälle einer Regel prüft ein Logik- oder Datentest. Der Browser
prüft, was erst dort sichtbar wird (Klicken, Dialoge, Fokus, Handy), und je Verbindung zwischen zwei Teilen genau
einen Durchstich. Vor einem neuen Test nachsehen, ob schon einer denselben Fehler fängt.

**Rot aus dem richtigen Grund.** Ein neuer Test ist einmal rot gelaufen, mit der Meldung des gesuchten Fehlers.
War er vom ersten Lauf an grün, weil der Code schon da war, wird er mit einem eingebauten Fehler geprüft
(Mutations-Check, Abschnitt 5). Ein Test, der nichts finden kann, meldet das selbst („the test checks nothing“).

**Aufräumen gehört zur Änderung.** Wird Code gelöscht oder umgebaut, werden die Tests dazu im selben Schritt
angepasst. Kein Test bleibt für etwas stehen, das es nicht mehr gibt.

**Warnzeichen:** feste Wartezeit im Test; Bedienelemente über CSS-Klassen statt Rolle und Name; Soll-Wert hinter
Hilfsfunktionen des Codes; ein Test, der nur durch einen fehlenden Selektor rot werden kann; ein Test, der nie rot war.

## 2. Die Ebenen

| Ebene | Art | Was | Ordner |
|---|---|---|---|
| **A Logik** | Whitebox | reine Funktionen ohne DOM und ohne Laden | `logic/` |
| **B Daten und Verträge** | Blackbox | was `app/` aus den Daten braucht, ist da und gültig; Verträge zwischen Seite und Bausteinen | `data/`, `cross-page/engine-contract` |
| **C Design** | Blackbox | Design-Richtlinien gegen `app/css` als Text (YAML-Kopf, Variablen-Tabellen, Links) und die Werte der Tabellen, wie der Browser sie auf den echten Seiten berechnet | `design/`, `cross-page/design-computed` |
| **D Abläufe** | Blackbox | was Schüler und Lehrer tun, je Baustein | `flows/` |
| **E Querschnitt** | Blackbox | gilt für jede Seite und jeden Dialog: keine fremden Server, keine Konsolenfehler, Bilder benannt, Handy-Breite, Fokus, Tab, Escape, nichts abgeschnitten oder verdeckt | `cross-page/` |
| **F Werkzeuge** | Whitebox | Test-Helfer selbst (die Uhr) auf eigener Testseite | `tools/` |

## 3. Ordner

```
app/tests/
  logic/        A   eine Datei je Modul (profile, profile-id, session, i18n, navigation, random, bond)
  data/         B   Katalog, Texte, Farben, Erklärungen, Quizfragen, Periodensystem
  design/       C   design-head, design-links, design-values, design-rules
  flows/        D   start, subject, error, topic, card-content, quiz-answers, explanations, games, periodic-table
  cross-page/   E   pages (Liste PAGES), dialogs (Liste DIALOGS), engine-contract, layout; C design-computed
  tools/        F   clock, find-chrome
  harness/      app.js (Start, Konsole, Rollen, Eingaben), browser.js (Chrome über DevTools), clock.js,
                static-server.js, find-chrome.js, blank.html, views.js (Ansichten für die Aussehens-Tests),
                design-tables.js (Leser der Design-Tabellen und der CSS)
  fixtures/     profiles/ (Testprofile), clock/ (Testseite der Uhr)
```

Neue Seiten kommen in `PAGES` (`cross-page/pages.test.js`), neue Dialoge in `DIALOGS` (`cross-page/dialogs.test.js`),
neue Ansichten für das Aussehen in `VIEWS` (`harness/views.js`): Dann gelten die Querschnittsregeln für sie ohne neuen Test.

## 4. Starten

```
npm test                                  # alle Tests unter app/tests/
node --test app/tests/flows/topic.test.js # eine Datei
```

- Gebraucht werden Node 22 und ein Chrome/Chromium. Gesucht wird in dieser Reihenfolge: `CHROME_PATH`, der
  Playwright-Speicher (`npx playwright install chromium`, auf jedem Rechner dieselbe Version), die üblichen
  Installationsorte, `PATH`.
- `APP_TEST_WAIT_MS` (Standard 10000): wie lange ein Warten höchstens dauert. Unter Last (viele Dateien zugleich,
  langsamer Rechner) höher setzen statt Tests zu ändern.
- Jede Testdatei läuft in einem eigenen Prozess mit einem eigenen Chrome; `npm test` begrenzt, wie viele gleichzeitig laufen.

## 5. Einen Test schreiben

### Grundmuster im Browser (Ebene D und E)

```js
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, readJson, texts, resolver, waitForRole, click, dialogs } from "../harness/app.js";

const DE = texts("de");
const tx = resolver(DE);   // "i18n:<key>" aus Daten → Text
const FOLDER = "data/content/math/sec-2/basics";

let app, page;
before(async () => { app = await startApp(); page = app.page; });   // ein Tab für die ganze Datei
after(() => app?.close());

test("a rule card opens as a dialog named after it", async () => {
  const rule = readJson(`${FOLDER}/rule-cards.json`).sections[0].rules[0];
  await app.open("html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa");   // leerer Speicher
  await click(page, "button", tx(rule.label), { prefix: true });                     // wartet selbst
  await page.waitFor(`document.querySelector("[role=dialog]")`);
  assert.deepEqual((await dialogs(page)).map(d => d.name), [tx(rule.label)]);
});
```

- `app.open(ziel)` leert `localStorage` und `sessionStorage`, öffnet eine Seite relativ zu `app/` und wartet, bis
  sie zur Ruhe gekommen ist (`settled`).
- Vor jeder Prüfung auf einen Zustand warten (`waitForRole`, `page.waitFor`), nie eine feste Zeit.
- Prüfungen mit Rolle und Namen. Klassen nur, wo es keine Rolle gibt oder `design/` sie als Vertrag nennt
  (z. B. die Kacheln des Periodensystems), dann mit `tap(page, selector)`.

### Grundmuster ohne Browser (Ebene A und B)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readJson } from "../harness/app.js";            // liest relativ zu app/
import { planBond } from "../../lib/periodic-table/bond.js";

const raw = readJson("data/chemistry/elements.json").elements;
const { molecules, anions } = readJson("data/content/chemistry/sec-2/periodic-table/bond.json");
const plan = (...symbols) => planBond(symbols.map(symbol => ({ symbol, ...raw[symbol] })),
  { molecules, anions, t: key => key, name: symbol => symbol });

test("a metal and a non-metal form an ionic bond", () => {
  // Mg gibt 2 Elektronen ab, Cl nimmt 1 auf → MgCl₂ (von Hand hergeleitet)
  assert.equal(plan("Mg", "Cl").formula, "MgCl₂");
});
```

Daten-Tests prüfen, dass der Leser überhaupt etwas findet (`assert.ok(checked >= 10, …)`), sonst wären sie bei
einem kaputten Leser grün.

### Helfer (`harness/app.js`)

| Helfer | Wozu |
|---|---|
| `startApp({ files, overrides })` | Server und Tab; eigene Dateien (`files`: URL-Pfad → Inhalt) und Ordner (`overrides`) |
| `withApp(options, async app => …)` | eigener Tab für einen Test (eigene Daten, eigene Uhr), danach geschlossen |
| `app.open(ziel)`, `app.requests` | Seite öffnen; alle Anfragen seit dem Öffnen |
| `app.allow(kind, RegExp, grund)` | eine erwartete Konsolenmeldung (`"error"` oder `"warning"`) in diesem Test erlauben; Muster eng, mit `^` und ohne `\|` |
| `allowMissing(app, pfad, warnung, grund)` | eine absichtlich weggenommene Datei: genau ihr 404 und genau die Warnung der Seite |
| `settled(page)` | warten, bis die Seite fertig ist: keine offene Anfrage für 300 ms, Schriften geladen, zwei Frames |
| `byRole`, `links`, `headings`, `dialogs` | sichtbare Elemente mit zugänglichem Namen |
| `waitForRole(page, role, name, { prefix })` | warten, bis es das Element gibt |
| `click(page, role, name, { prefix })` | echter Mausklick; wartet, bis das Element sichtbar und nicht verdeckt ist, und sagt sonst, was fehlt |
| `tap(page, selector, { index })` | echter Mausklick auf eine Klasse, wo es keine Rolle gibt |
| `focusOn`, `focusedName`, `press(page, key, { shift })` | Tastatur: Fokus setzen wie nach Tab, Taste drücken, Namen des Fokus lesen |
| `texts(lang)`, `resolver(t)`, `readJson(pfad)` | Soll-Texte wie die Seite sie lädt (fehlender Schlüssel = klare Meldung); Daten aus `app/` |
| `OPEN_DIALOGS` | Ausdruck für die offenen Dialoge in der Seite |
| `page.viewport(390, 844)` | Handy; immer in `try { … } finally { await page.viewport(); }` |

### Eigene Daten statt echter

Wo der Test wissen muss, was richtig ist (welche Quizantwort, welches Bild fehlt), bekommt er eigene Daten über
`files`, z. B. `{ "/app/data/content/math/sec-2/basics/quiz.json": JSON.stringify({ questions }) }`. Eine Datei
wegnehmen: `overrides: { "/app/lib/hamster/": path.join(FIXTURES, "does-not-exist") }`.

### Testprofile (`fixtures/profiles/`)

| ID | Wer | Module | Sprache, Figur |
|---|---|---|---|
| `aaaaaa` | Lehrer | alle (`*`), auch Entwürfe | Deutsch, Nacho |
| `bbbbbb` | Schüler | Mathe Grundlagen, Termumformung, Chemie Bindungsarten | Deutsch, Hamster |
| `cccccc` | Schüler | Mathe Grundlagen | Englisch, Hamster |
| `dddddd` | Schüler | Mathe Grundlagen, Englisch (Entwurf) | Deutsch, Fisch |
| `ffffff` | Schüler | ohne Modulliste | Deutsch, Schildkröte |

Die Profile liegen nur in den Tests; die echten Profile unter `app/profiles/` liest kein Test.

### Konsole: Fehler und Warnungen

Nach **jedem** Test prüft der Harness die Konsole jedes Tabs, den der Test benutzt hat: Jede Fehlermeldung, jede
nicht abgefangene Ausnahme, jede Warnung (`console.warn`) und jede fehlgeschlagene Anfrage macht ihn rot. Ein Test,
der einen Fehler absichtlich auslöst, erlaubt genau diese Meldung mit Grund:

```js
allowMissing(app, "/app/profiles/zzzzzz.json", null, "the profile does not exist; the browser logs the failed request");
app.allow("warning", /^quiz: question left out, answer \d+ is not one of its \d+ options: Broken question/, "…");
```

Das Muster beschreibt genau diese eine Meldung: ein Muster wie `/hamster/` oder `a|b` ließe jeden anderen Fehler
mit dem Wort durch. Vor der Prüfung wartet der Harness, bis jede offene Seite zur Ruhe gekommen ist (`settled`); ein
Tab, den `withApp` oder `after` schließt, wird beim Schließen ein letztes Mal geprüft.

Meldungen, die jede Seite schreiben darf, stehen mit Grund in `KNOWN` (`harness/app.js`); die Liste ist heute leer.
`page.errors` und `page.warnings` (seit dem letzten Laden) bleiben für Tests, die eine Meldung selbst prüfen.

### Uhr (`harness/clock.js`)

Die Zeit des Tabs läuft über DevTools „virtual time“ (kein Playwright, kein `page.clock`).

```js
await clock.install(page);        // erst nach dem Laden
await click(page, "button", …);   // Zeitgeber, die jetzt starten, sind steuerbar
await clock.advance(page, 5000);  // 5 s vergehen sofort; Laden über das Netz wird abgewartet
```

- Nur Zeitgeber, die nach `install` starten, sind steuerbar. `requestAnimationFrame` läuft dann alle 16 ms über die Uhr.
- Nach `uninstall` läuft die Zeit des Tabs nicht wieder in Echtzeit, sondern so schnell sie kann. Darum nutzt
  **jeder Test mit Uhr einen eigenen Tab** (`withApp`), sonst hängt das Ergebnis von der Reihenfolge ab.
- Zu zeigen, dass *nichts* mehr passiert (ein geschlossenes Spiel, ein geschlossener Film): Uhr vorspulen und mit
  einem `MutationObserver` Änderungen zählen. Ohne Uhr (eine Taste, die nichts tun soll): erst `settled(page)`,
  dann prüfen; sofort zu prüfen wäre immer grün.

### Mutations-Check

```
APP_MUTATION='[{"file":"js/pages/topic.js","from":"if (explaining.has(id)) return null;","to":""}]' \
  node --test --test-name-pattern="opens once" app/tests/flows/topic.test.js
```

Der Server liefert die Datei mit der Änderung aus, auf der Platte ändert sich nichts. Der Test muss rot werden.
Nur für Läufe von Hand, nie in einer Testdatei setzen.

### Namen und Ablage

- Testtitel sind ein Satz über das Verhalten, auf Englisch: `"a broken #hash leaves the topic page as it is"`.
- Keine Kürzel und keine Verweise auf Dateien außerhalb des Repos in Titeln und Kommentaren; Verweise auf
  `design/…` mit Überschrift.
- Bildschirmfotos nur mit absolutem Pfad außerhalb des Repos, nie relativ (sie landen sonst im Repo).

## 6. Was `app/` dafür braucht

| # | Bedingung | Stand |
|---|---|---|
| 1 | Regeln in Modulen ohne `document`, `window` und `fetch` (`isVisible`, `chooseLanguage`, `planBond`, `resolveTexts` …) | erfüllt |
| 2 | Zufall von außen (`random.js`, Quiz-Auswahl); Zeit über die Uhr im Browser | teils: Zufall ja; die Quiz-Auswahl ist nicht mehr exportiert und wird nur im Browser geprüft |
| 3 | Bedienelemente mit Rolle und zugänglichem Namen; Schmuck mit `aria-hidden` | erfüllt (`cross-page/pages`, `dialogs`) |
| 4 | Musterseite mit jedem Baustein in jedem Zustand | offen; die Messung läuft heute auf den echten Seiten (`harness/views.js`), eine Musterseite würde die übrigen Zustände abdecken |
| 5 | Bewegung beachtet `prefers-reduced-motion` | teils: CSS und Bindungsfilm ja, Bühne der Erklärungen offen |
| 6 | Alles Laden über `paths.js` | erfüllt (`cross-page/pages`: jede Anfrage geht nach `app/`) |
| 7 | Jeder Einstieg fängt Fehler ab und zeigt die Fehleranzeige | erfüllt (`flows/error`) |

## 7. Was heute geprüft wird

| Datei | prüft | bewusst offen |
|---|---|---|
| `logic/profile-id` | jede ID des Werkzeugs `tools/profile-id.js` passt zur Regel der Seite; gleich verteilte Buchstaben | |
| `logic/profile` | Profil-ID, 404 vs. Serverfehler, wer welches Modul sieht (Lehrer, Schüler, Entwurf), Figurentyp | |
| `logic/session` | Sprache wählen, nur gültige Sprache wandert in Links | |
| `logic/i18n` | Platzhalter, Fallback Deutsch, `i18n:` in Daten | |
| `logic/navigation` | jeder Link trägt Profil und Sprache, zeigt in `app/` | |
| `logic/random` | Mischen und Auswählen mit fester Zufallsfolge | |
| `logic/bond` | Bindungsart und Formel von Hand (NaCl, MgCl₂, Al₂O₃, H₂O, NH₃, CO₂, Cl₂, O₂, N₂, Metall, Edelgas, Nebengruppe) | Polarität (ΔEN) |
| `data/catalog` | Modul-IDs, jede Inhaltsdatei da und JSON (Entwürfe dürfen fehlen) | |
| `data/texts` | jeder benutzte Textschlüssel (Code, Vorlagen, SVG) in jeder Sprache; jeder `i18n:`-Verweis in `app/data` in jeder Sprache | Module mit nur deutschem Inhalt (Liste `GERMAN_ONLY` mit Grund) |
| `data/colors` | jedes Fach hat seine Farbe in `app/css` | |
| `data/explanations` | Texte und Bilder jeder Erklärung | |
| `data/quiz` | jede Quizfrage hat Stufe, Frage, zwei verschiedene Antworten, `a` gültig | |
| `data/periodic-table` | Bibliothek ohne App-Code und `fetch`; jeder Text in jeder Sprache | |
| `design/*` | YAML-Kopf, Variablen-Tabellen und Links der Design-Richtlinien gegen `app/css`; jede genannte Variable wird gelesen; jede Variable einer Werte-Datei steht in einer Tabelle oder folgt einer Namensregel; Regel-Dateien ohne Zahlenwerte, ohne ID-Selektoren und `!important` | Zahlen, die die Design-Dateien selbst nennen (Liste `KNOWN` in `design-rules`) |
| `cross-page/design-computed` | jeder Tabellenwert, den eine Ansicht zeigt, ist der berechnete Wert (PC, Handy) | Zustände wie Hover und Fokus; nicht getroffene Zeilen werden nur gemeldet |
| `cross-page/layout` | nichts abgeschnitten, keine Formel abgeschnitten, kein Bedienelement verdeckt, Bedienhöhe am Handy | Spiele |
| `flows/start`, `subject`, `error` | Start- und Willkommensseite, Durchstich Start → Fach → Thema, Entwurf-Badge, Fehleranzeige | |
| `flows/topic` | Kapitel, Regelkarte, Lernkarte mit Schritt für Schritt, Übungsrunde, Sperre der Erklärungen (#hash, Doppelklick) | |
| `flows/card-content`, `quiz-answers` | was Karten und Aufgaben zeigen; richtige Antwort und Reihenfolge im Quiz (eigene Daten) | |
| `flows/explanations` | jede Szene jeder Erklärung (PC, Handy), schnelles Blättern, Bühne fehlt, Farben als Hex | |
| `flows/games` | Spielauswahl, Laden erst bei Wahl, Paket fehlt, Handy, geschlossenes Spiel läuft nicht weiter | nur Wortfang als Durchstich |
| `flows/periodic-table` | Element-Blatt (Schalen, Blättern, Zahlen je Sprache, Tooltips), Filter, Bindungsmodus, Film, Stopp-Ansicht, Handy-Hinweis | |
| `cross-page/pages` | je Seite: nur `app/`, Konsole sauber, Bilder benannt, kein Seitwärts-Rollen bei 320/390 px; Tab-Reihenfolge | |
| `cross-page/dialogs` | je Dialog: Fokus beim Öffnen, Tab bleibt drin, Escape schließt, Fokus zurück; Abbruchfrage am Handy | |
| `cross-page/engine-contract` | `MAIN` und `PANEL` jeder Engine: Felder, Icons, Texte in jeder Sprache | |
| `tools/clock` | die Uhr auf ihrer Testseite | |
| `tools/find-chrome` | Reihenfolge der Chrome-Suche auf einem gedachten Rechner (Linux, Windows) | |

## 8. Lücken

- **Quiz:** keine Wiederholung in einer Runde (dieselbe Frage oder derselbe Term), Fortschritt über Runden.
- **Übung:** grauer Vorschritt im Lösungsweg; Rechenprobe der Inhalte (Ergebnis aus dem Lösungsweg nachrechnen).
- **Spiele:** Regeln der Spiele mit vorgespulter Uhr; je Spiel ein Durchstich (heute nur Wortfang).
- **Erklärungen:** Deep-Link (`#id`) für jede Erklärung, nicht nur eine.
- **Dialoge:** `openOverlay` mit `view: "fixed"` und `keep` als eigener Fall.
- **Periodensystem:** `createBondFilm`, `fillElementSheet`, `createPeriodicTable`, `connectTips` nur über den Browser geprüft.
- **Seiten:** Physik Bewegung (nur Lernkarten) nicht in `PAGES`.
- **Ebene C:** Zeilen der Design-Tabellen für Zustände, die keine Ansicht zeigt (Liste im Bericht von `design-computed`).

## 9. Bewusst nicht getestet

- Konstanten wie `TILT` (`js/parts/cards.js`) und `FIGURES` (`js/core/mascot.js`) als Wert: Änderungsmelder. Ihre
  Wirkung prüfen `data/colors` und die Ablauf-Tests (Figur im Ergebnis, Figurentyp im Profil).
- Begrüßung nur einmal je Sitzung: Das hieße zeigen, dass *nichts* kommt; erst sinnvoll mit der Uhr auf der Startseite.
- Was KaTeX selbst tut; geprüft wird nur, dass keine Formel als Fehler (`.katex-error`) erscheint.
