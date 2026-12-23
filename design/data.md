# Daten: Katalog, Profile, Inhalte, Texte

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: wie die App ihre Daten liest. Alle Pfade gelten relativ zu `app/`; aufgelöst werden sie über `ROOT` in `js/core/paths.js`.
**Inhalte:** `data/catalog.json`, `profiles/<id>.json`, `data/content/<subject>/<level>/<topic>/<type>.json`, `data/explain/<id>.json`, `data/chemistry/elements.json`, `i18n/<lang>.json`.

## Aufruf und URL-Parameter

| Seite | Adresse | liest |
|---|---|---|
| Startseite | `index.html?id=<id>` | `js/pages/start.js` |
| Fachseite | `html/page.html?view=subject&subject=<subject-id>&id=<id>` | `js/pages/page.js` |
| Themenseite | `html/page.html?view=topic&module=<module-id>&id=<id>` | `js/pages/page.js` → `js/pages/topic.js` |

| Parameter | Wirkung |
|---|---|
| `id` | Profil-ID. Nur sechs Kleinbuchstaben gelten (`/^[a-z]{6}$/`). Fehlt sie, ist sie falsch oder gibt es die Datei nicht (404): Willkommensseite. |
| `view` | nur auf `html/page.html`: `subject` oder `topic`. Anderer Wert: Meldung „nicht freigeschaltet“ ([Themenseite](topic-page.md#ergänzungen-text-auf-der-vorderseite-entwurf-fehlende-inhalte)). |
| `subject` | Fach-ID. Unbekannt oder ohne sichtbares Modul: Meldung „nicht freigeschaltet“. |
| `module` | Modul-ID. Unbekannt oder für das Profil nicht sichtbar: Meldung „nicht freigeschaltet“. |
| `lang` | Sprache, nur wenn sie in `languages` des Katalogs steht. Sonst gilt sie nicht ([Sprachen](#sprachen)). |
| `#<explanation-id>` | nur auf der Themenseite: öffnet die Erklärung, wenn die ID in `explain` des Moduls steht. Auch bei `hashchange`. |

- Jeder Link der App trägt `id` und eine ausdrücklich gewählte `lang` weiter (`js/core/navigation.js`). Eine Sprache aus dem Profil steht nicht im Link.
- Ladefehler jeder Art (Katalog, Inhalt des Hauptteils, Vorlagen, KaTeX) zeigen die Fehleranzeige ([Fehleranzeige](start-and-subject-pages.md#fehleranzeige-ladefehler-csspagescss)). Ein Panel, dessen Datei fehlt, fällt nur weg (Warnung in der Konsole).

## Katalog

`data/catalog.json` sagt, was es gibt. Wer was sieht, sagen die Profile. Gelesen in `js/core/catalog.js`.

```json
{
  "languages": ["de", "en"],
  "defaultLanguage": "de",
  "subjects": [{ "id": "math", "title": "i18n:math.subject.title", "text": "i18n:math.subject.text",
                 "accent": "math", "icon": "assets/icons/math.svg" }],
  "modules": [{
    "id": "math-sec-2-basics", "subject": "math", "level": "sec-2", "topic": "basics",
    "title": "i18n:math.basics.module.title", "pageTitle": "i18n:math.basics.module.page-title",
    "text": "i18n:math.basics.module.text", "accent": "green", "icon": "assets/icons/math-basics.svg",
    "draft": false, "languages": ["de", "en"],
    "types": [{ "type": "rule-cards", "slot": "main" }, { "type": "flashcards", "slot": "aside" }, { "type": "tips" }],
    "explain": ["order-of-operations", "binomial-formulas"]
  }]
}
```

| Feld (oben) | Pflicht | Wirkung |
|---|---|---|
| `languages` | ja | Sprachen, die `?lang=` und das Profil wählen dürfen |
| `defaultLanguage` | ja | Sprache ohne `?lang=` und ohne Sprache im Profil |
| `start` | – | steht in der Datei (`{ languages }`), wird nicht gelesen |

### Fach

| Feld | Pflicht | Wirkung |
|---|---|---|
| `id` | ja | Ordner unter `data/content/`, erster Teil der Modul-ID und der Schlüssel |
| `title` | ja | `i18n:`-Verweis; Post-it der Startseite, Titel der Fachseite |
| `accent` | ja | Akzent des Fachs (`accent-<accent>`): Post-it, Karteikarten, Themenseite |
| `icon` | ja | SVG für Post-it |
| `text` | – | steht in den Daten, wird nicht gelesen |

### Modul

| Feld | Pflicht | Wirkung |
|---|---|---|
| `id` | ja | immer `<subject>-<level>-<topic>` (`app/tests/data/catalog.test.js`) |
| `subject`, `level`, `topic` | ja | Ordner der Inhalte: `data/content/<subject>/<level>/<topic>/` |
| `title`, `text` | ja | `i18n:`-Verweise; Karteikarte der Fachseite. `title` ist auch der Modulname in Quiz und Übungen. |
| `pageTitle` | – | Titel der Themenseite und des Tabs; ohne ihn gilt `title` |
| `icon` | ja | SVG der Karteikarte |
| `draft` | – | `true` = Entwurf, siehe unten |
| `types` | ja | Bausteine des Moduls, siehe [Typen von Bausteinen](#typen-von-bausteinen) |
| `explain` | – | IDs der Erklärungen, die `#<id>` auf dieser Themenseite öffnet |
| `accent` | – | steht in den Daten, wird nicht gelesen (Karte und Seite nehmen den Akzent des Fachs) |
| `languages` | – | steht in den Daten, wird nicht gelesen |

**Entwurf und sichtbar** (`js/core/profile.js`):

| Profil | sieht |
|---|---|
| `modules` enthält `"*"` (Lehrer) | jedes Modul, auch Entwürfe; die Karteikarte trägt das Badge der Klasse (`level.<level>` aus `level`) und bei Entwürfen `card.draft` |
| sonst (Schüler) | nur Module aus `modules`, die kein Entwurf sind |

Ein Fach erscheint auf der Startseite, sobald das Profil eines seiner Module sieht.

### Typen von Bausteinen

`types: [{ type, slot? }]`. Ein unbekannter `type` fällt weg (Warnung). `slot` (`main`, `aside`) steht in den Daten, die App liest ihn nicht: Rolle und Reihenfolge legt `js/pages/topic.js` fest.

| `type` | Rolle | Engine | Inhaltsdatei |
|---|---|---|---|
| `rule-cards` | Hauptteil (Kapitel mit Lochkarten) | `js/engine/rule-cards.js` | `rule-cards.json` |
| `periodic-table` | Hauptteil (Tafel) | `js/engine/periodic-table.js` | `periodic-table.json` |
| `mock-test` | Hauptteil (Probetest) | `js/engine/mock-test.js` | `mock-test.json` |
| `flashcards` | Panel 1 | `js/engine/flashcards.js` | `flashcards.json` |
| `exercises` | Panel 2 | `js/engine/exercises.js` | `exercises.json` |
| `quiz` | Panel 3 | `js/engine/quiz.js` | `quiz.json` |
| `draw-function` | Panel 4 | `js/engine/draw-function.js` | `draw-function.json` |
| `bond` | Panel 5, braucht `periodic-table` | `js/engine/bond.js` | `bond.json` |
| `games` | Panel 6 | `js/engine/games.js` | `games.json` |
| `tips` | Tipp-Maskottchen, kein Panel | `js/core/mascot.js` | `tips.json` |

- Hauptteil ist der erste `rule-cards`-, `periodic-table`- oder `mock-test`-Eintrag. Ohne Hauptteil: Fehleranzeige.
- Panels stehen immer in der Reihenfolge der Tabelle, egal wie `types` sortiert ist.

## Profile

`profiles/<id>.json`, gelesen in `js/core/profile.js`. Dateiname = ID (sechs Kleinbuchstaben, zufällig).

```json
{ "modules": ["math-sec-2-basics", "chemistry-sec-2-periodic-table"], "language": "de",
  "mascot": { "type": "hamster", "name": "Dr. Hermann" } }
```

| Feld | Pflicht | Wirkung |
|---|---|---|
| `modules` | ja | Modul-IDs; `"*"` = Lehrer. Fehlt das Feld oder ist es keine Liste: leer. |
| `language` | – | Sprache, wenn kein `?lang=` gilt; nur wenn sie in `languages` des Katalogs steht |
| `mascot.type` | – | `hamster`, `nacho`, `fish` oder `turtle`. Fehlt er: `hamster`. Unbekannt: `hamster` mit Warnung. |
| `mascot.name` | – | Name der Figur. Leer oder fehlt: `mascot.name.<type>` aus `i18n/`. |

- Jeder Typ braucht `mascot.greeting.<type>` und `mascot.name.<type>` in `i18n/<lang>.json`. Die Figur liegt in `lib/<type>/` ([Maskottchen](mascot.md#maskottchen)).
- **Profile sind öffentlich.** Die ID personalisiert, sie schützt nichts. Keine Namen, Noten oder andere personenbezogene Daten in Profile. Die Zuordnung Name → ID steht nur lokal (gitignored).
- **Anlegen:** `npm run new-profile -- --modules <id,id,…|*> [--language de|en] [--type <figur>] [--name "<Name>"]` ruft `tools/new-profile.js` (ID aus `tools/profile-id.js`) und schreibt `profiles/<id>.json` im Format oben.

## Inhalte

`data/content/<subject>/<level>/<topic>/<type>.json`, eine Datei je Typ für alle Sprachen. Die Startseite liest dazu `data/content/start/tips.json`.

- Jeder Text steht als `"i18n:<key>"`. Die Engine ersetzt die Verweise mit `resolveTexts(raw, t)` ([Sprachen](#sprachen)); Formeln und Zahlen stehen direkt in der Datei.
- Bildpfade (`image`, `pictures[].src`) gelten relativ zu `app/`, heute `assets/images/<subject>/<name>.svg`. Eingesetzt mit `inlineSvg` ([Bilder (SVG)](cards.md#bilder-svg)).
- Stufen (`level`) in Quiz und Übungen: `easy`, `medium`, `hard`.
- Spalte **Art**: *Text* = als Text gesetzt (kein HTML); *HTML* = HTML mit `$…$`-Formeln (`MathTex.html`); *TeX* = eine Formel ([Formeln (KaTeX)](formulas.md)).

### Lochkarten

`rule-cards.json`, Engine `js/engine/rule-cards.js`. Aussehen: [Themenseite: Kapitel und Lochkarten](topic-page.md#themenseite-kapitel-und-lochkarten-cssenginerule-cardscss), [Die Karte im Dialog](cards.md#die-karte-im-dialog).

`{ sections: [Abschnitt] }`; jeder Abschnitt wird ein Kapitel.

| Abschnitt | Pflicht | Art | Wirkung |
|---|---|---|---|
| `id` | ja | – | Kapitel-ID; `topic` in Übungen, `section` in Lernkarten verweisen darauf |
| `title` | ja | Text | Kapitelname, auch Themen-Chip in Übungen |
| `accent` | ja | – | Farbe des Kapitels und seiner Lernkarten |
| `text` | – | – | `true` = Text-Modus (Sprachen, [Sprach-Themen: Text-Modus der Regelkarten](cards.md#sprach-themen-text-modus-der-regelkarten)) |
| `rules` | ja | – | Lochkarten |

**Vorderseite** (jede Karte):

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `label` | ja | Text | Name auf der Karte, Titel im Dialog |
| `card` | eins davon | TeX | Formel auf der Karte |
| `cardText` | eins davon | Text | Text statt Formel, Zeilen mit `\n`; gewinnt vor `card` |
| `word`, `rule` | Text-Modus | HTML, Text | Beispielwort und Kurzbegriff statt Formel |

**Rückseite.** Lang, wenn die Karte `formula` hat und der Abschnitt nicht im Text-Modus ist; sonst kurz.

| Feld | Rückseite | Pflicht | Art | Wirkung |
|---|---|---|---|---|
| `image` | kurz | – | Pfad | Bild oben |
| `keyFact` | kurz | – | HTML | Merksatz |
| `examples` | kurz, lang | – | – | siehe unten |
| `kind` | kurz, Text-Modus | – | – | nur `"sentence"` wirkt: Satz mit Wort-Chips statt Merksatz und Beispielen |
| `words: [{ w, color }]` | `sentence` | ja | HTML | ein Chip je Wort in Akzentfarbe `color` |
| `legend: [{ label, color }]` | `sentence` | ja | Text | Legende der Farben |
| `title` | lang | – | Text | Dialogtitel statt `label` |
| `formula` | lang | ja | TeX | Hauptformel |
| `condition` | lang | – | HTML | Bedingung unter der Formel |
| `inWords` | lang | – | HTML | Formel in Worten |
| `steps` | lang | – | HTML je Eintrag | nummerierte Schritte |
| `why`, `whyLabel` | lang | – | HTML, Text | Kasten „Warum?“ (`whyLabel` ersetzt die Überschrift) |
| `derivation` | lang | – | TeX | Herleitung im Warum-Kasten |

`examples`: Liste aus
- `"<TeX>"` oder `{ tex, note?, ok? }`: Formelzeile, `note` (HTML) daneben, `ok: true/false` färbt die Notiz;
- `{ word, note? }`: Wortzeile, `word` HTML, `note` Text. Wörter gelten, wenn der Abschnitt im Text-Modus ist oder jedes Beispiel ein Wort ist.

```json
{ "label": "i18n:math.basics.punch-card.multiply-before-add.title", "card": "a + b \\cdot c = a + (b \\cdot c)",
  "image": "assets/images/math/multiply-before-add.svg",
  "keyFact": "i18n:math.basics.punch-card.multiply-before-add.key-fact",
  "examples": ["3 + \\underbrace{4 \\cdot 2}_{8} = 11"] }
```

### Lernkarten

`flashcards.json`, Engine `js/engine/flashcards.js`. Aussehen: [Lernkarten-Kasten](cards.md#lernkarten-kasten-cssengineflashcardscss), [Ergänzungen](cards.md#ergänzungen-wort-beispiele-stichpunkte-bilder-der-lernkarte-legende).

`{ cards: [Karte] }`. Reihenfolge auf der Rückseite wie in der Tabelle.

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `front` | ja | Text | Reiter im Kasten, Titel im Dialog |
| `section` | – | – | Kapitel-ID der Lochkarten → Farbe; ohne: Farbe des Fachs |
| `keyFact` | – | HTML | Merksatz |
| `intro` | – | HTML | Absatz nach dem Merksatz (heute in keiner Datei) |
| `items: [{ label, tex \| text }]` | – | Text; TeX bzw. HTML | Formel-Liste |
| `itemsInRow` | – | – | `true` = Formeln nebeneinander |
| `points: [{ term, text }]` | – | Text, HTML | Stichpunkte „**term**: text“ |
| `pictures: [{ src, caption?, pcOnly?, captionPcOnly? }]` | – | Pfad, HTML | kleine Bilder; `pcOnly`/`captionPcOnly` blenden Bild bzw. Unterschrift am Handy aus |
| `explainBtn` | – | – | ID einer Erklärung: ein Knopf, der sie öffnet |
| `explains: [{ label, explainBtn }]` | – | Text | mehrere Erklärungen als Zeilen (nur ohne `explainBtn`) |

```json
{ "front": "i18n:math.basics.flashcard.arithmetic-rules.title", "section": "arithmetic-rules",
  "keyFact": "i18n:math.basics.flashcard.arithmetic-rules.key-fact",
  "items": [{ "label": "i18n:math.basics.flashcard.arithmetic-rules.example", "tex": "(2 + 1) \\cdot 3^2 - 4 = 23" }],
  "explainBtn": "order-of-operations" }
```

### Quiz

`quiz.json`, Engine `js/engine/quiz.js`. Aussehen und Regeln: [Quiz](quiz.md#quiz), [Richtige Antwort und Reihenfolge](quiz.md#richtige-antwort-und-reihenfolge-a-fixed).

`{ questions: [Frage] }`

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `level` | ja | – | Stufe; eine Runde = bis zu 10 Fragen einer Stufe |
| `question` | ja | HTML | Frage (Formeln groß) |
| `options` | ja | HTML je Eintrag | Antworten |
| `a` | – | – | Index der richtigen Antwort, sonst 0. Außerhalb von `options`: Frage fällt weg (Warnung). |
| `fixed` | – | – | `true` = Reihenfolge der Daten, sonst gemischt |
| `term` | – | TeX | Term groß über der Frage; derselbe Term nicht zweimal in einer Runde |
| `topic` | – | – | steht in allen Dateien, das Quiz liest es nicht (keine Themenwahl) |

```json
{ "topic": "arithmetic-rules", "level": "easy", "term": "3 + 4 \\cdot 5",
  "question": "i18n:math.basics.quiz.question.first",
  "options": ["$4 \\cdot 5$", "$3 + 4$", "i18n:math.basics.quiz.either"] }
```

### Übungen

`exercises.json`, Engine `js/engine/exercises.js`. Aussehen: [Übung und Lösungsweg](exercise.md#übung-cssengineexercisescss-jsengineexercisesjs), [Text-Aufgaben (Sprachen)](exercise.md#text-aufgaben-sprachen).

`{ tasks: [Aufgabe] }`; eine Runde = bis zu 8 Aufgaben aus Thema und Stufe.

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `topic` | ja | – | Kapitel-ID der Lochkarten; nur Kapitel mit Aufgaben werden Themen-Chips |
| `level` | ja | – | Stufe |
| `type` | – | Text | Aufgabenart über der Aufgabe („Berechne“) |
| `question` | eins davon | TeX | Aufgabe als Formel |
| `questionHtml` | eins davon | HTML ohne KaTeX | Text-Aufgabe; gewinnt vor `question` |
| `result` / `resultHtml` | eins davon | TeX / HTML | Ergebnis unter „Ergebnis zeigen“; `resultHtml` gewinnt (fehlen beide, zeigt die Übung einen leeren Kasten) |
| `note` | – | HTML | Tipp; ohne `note` kein Tipp-Knopf |
| `solution: [{ title, text?, tex? }]` | ja | Text, HTML, TeX | Lösungsweg, ein Schritt je Eintrag. `tex` wird an `\Rightarrow` und an `=` in Zeilen geteilt. |

```json
{ "topic": "arithmetic-rules", "level": "easy", "type": "i18n:math.basics.exercise.kind.calculate",
  "question": "3 + 4 \\cdot 2", "note": "i18n:math.basics.exercise.arithmetic-rules-001.note", "result": "11",
  "solution": [{ "title": "i18n:…solution-1.heading", "text": "i18n:…solution-1.text", "tex": "3 + \\mathbf{4 \\cdot 2} = 3 + 8" }] }
```

### Probetest

`mock-test.json`, Engine `js/engine/mock-test.js`. Aussehen: [Probetest](mock-test.md).

`{ tests: [Test] }`; ein Test: `{ id, kind?, title, lead?, minutes, tasks: [Aufgabe] }`, eine Aufgabe: `{ points, prompt, parts: [Teilaufgabe] }`.

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `id` | ja | – | eindeutig im Modul; Teil der Text-Schlüssel |
| `kind` | – | `"mixed"` | gemischter Test aus mehreren Themen: steht in der Seitenleiste unter „Gemischte Tests“; ohne `kind` ein Einzelthema |
| `title` | ja | Text | Name des Tests nach seinem Thema („Terme und Gleichungen“); beim gemischten Test die Themen aufgezählt („Umstellen, lineare Funktionen, binomische Formeln, Wurzeln“) |
| `lead` | – | Text | Arbeitsauftrag über den Aufgaben |
| `minutes` | ja | Zahl | Zeit für „Auf Zeit“ |
| `points` | ja | Zahl | BE der Aufgabe; der Test zählt sie zusammen |
| `prompt` | – | Text | nur was für alle Teilaufgaben gilt („Beachten Sie die Definitionsbedingungen.“); der Auftrag zu a oder b steht in der Teilaufgabe |
| `parts` | ja | – | Teilaufgaben (unten) |

**Teilaufgabe:** `label` („a“), die Felder einer [Übung](#übungen) `question`, `result`, `note` (ohne `topic`, `level`, `type`), dazu `image`, `resultImage` und `solution`.

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `label` | ja | Text | „a“, die Seite schreibt „a)“ |
| `prompt` | – | Text | Auftrag nur dieser Teilaufgabe, im Kasten über der Formel |
| `question` | ja, außer mit `image` | TeX | die Aufgabe als Formel |
| `image` | – | Pfad | Bild in der Aufgabe unter der Formel, z. B. ein Graph zum Ablesen (`assets/images/<subject>/mock-<test-id>-<Aufgabe>-<Teil>-<was>.svg`) |
| `note` | – | Text | Tipp (nur „Üben“) |
| `result` | ja, außer mit `resultImage` | TeX | Ergebnis unter „Ergebnis zeigen“ |
| `resultImage` | – | Pfad | Bild als Ergebnis, z. B. der fertige Graph bei einer Zeichenaufgabe; steht unter `result` |
| `solution` | – | Liste | die Schritte des Lösungswegs (unten); ohne `solution` kein „Lösungsweg zeigen“ |

Bilder sind feste SVG-Dateien aus `tools/images/<subject>.py` in der Bildsprache der Lochkarten-Bilder (Koordinatensystem: [Lochkarten-Bilder](cards.md#bilder-svg)); ihre Texte stehen wie dort in `i18n/` (`<subject>.image.<Bild>.<n>`).

**Schritt des Lösungswegs** (Aussehen: [Lösungsweg-Bühne](player.md#lösungsweg-bühne)):

| Feld | Pflicht | Art | Wirkung |
|---|---|---|---|
| `title` | ja | Text | Überschrift des Schritts, 2–4 Wörter |
| `preview` | – | `true` | Vorab-Schritt „Vorab“: `top` und `pattern`, keine Zeilen |
| `top` | ja | TeX | die ganze Aufgabe, wie der Schritt davor endet |
| `op` | – | TeX | nur wenn beide Seiten umgeformt werden: Umformung neben `top` bei Gleichungen („\mid -p“) |
| `pattern` | nur Vorab | Liste TeX | Muster oder Ziel unter der Aufgabe; im Vorab ist auch `top` eine Liste, gleich lang, ein Eintrag je Glied oder Rechenzeichen; die Seite stellt sie spaltengleich untereinander |
| `lines` | – | Liste TeX | je Handlung eine Zeile |
| `image` | – | Pfad | Bild des Schritts (SVG, wie `image` der Teilaufgabe), unter den Zeilen; z. B. „bei $n$ starten, Anstieg abtragen“ |
| `result` | – | TeX | Ergebnis des Schritts unter der zweiten Linie (unter dem Bild, wenn es eines gibt) |
| `final` | letzter Schritt, außer er hat `image` | TeX | Endergebnis im Kasten, ohne Farben; bei einer Zeichenaufgabe ist das Bild das Ergebnis, der Kasten entfällt oder steht darunter (abgelesener Punkt) |
| `cards` | ja | Liste Text | Karten des Schritts, Schlüsselwort mit `<b class="st-…">`; Anzahl und Inhalt regelt der Skill `schuelergerecht-erklaeren` |

Farben: In den TeX-Feldern markiert `\st{green}{…}` (auch `red`, `purple`, `blue`, `yellow`, `orange`, `dark`) den Teil, um den es im Schritt geht; auf den Karten dieselbe Farbe mit `<b class="st-green">…</b>`. In Schritten mit Koordinaten-Bild haben Formel und Karte die Farben des Bildes: Anstieg `orange`, $n$ `green`, $f$ `blue`, $g$ `purple`, gesuchter Punkt `green`, wo $n$ nicht gefärbt ist.

Fester Umbruch `\\` in `top`, `lines`, `result` oder `final`: vorgemerkt für eine Handy-Fassung des Probetests (gibt es noch nicht); die Seite liest ihn als Leerzeichen.

### Spiele

`games.json`, Engine `js/engine/games.js`, Spiele in `lib/games/<id>/`. Aussehen: [Spiele: Auswahl und Rahmen](games.md#spiele-auswahl-und-rahmen).

`{ games: [Spiel], kinds?, experiments?, conveyor? }`. Das Spiel bekommt die ganze Datei (`create(game, data, ctx)`).

| `games[]` | Pflicht | Wirkung |
|---|---|---|
| `id` | ja | wählt das Paket aus `GAMES`: `word-catch`, `word-race`, `research-lab`, `conveyor`. Unbekannt: Post-it „Bald“. |
| `title` | ja | Name (Text). Ohne `id` oder `title` fällt der Eintrag weg. |
| `subtitle` | – | Untertitel auf dem Startschirm (Wörter-Fangen) |
| `icon` | – | Emoji auf dem Post-it |
| `accent` | – | Farbe von Post-it und Spielfenster |
| `soon` | – | `true` = „Bald“ |

| Inhalt | für | Felder |
|---|---|---|
| `kinds: { <key>: … }` | `word-catch`, `word-race` | `label` (Text), `hint` (Text), `words: ["…"]`, `keyFact` und `examples: ["…"]` für den Merkzettel (HTML); `accent` steht in den Daten, wird nicht gelesen |
| `experiments: [ … ]` | `research-lab` | `id` (Zeichnung aus `EXPERIMENT_IDS` in `lib/games/research-lab/research-lab-experiments.js`), `name` (Auswertung), `question` (HTML), `answers` (richtige zuerst), `why` (Erklärung des Maskottchens), `labels: { … }` (Beschriftungen der Zeichnung), `sorted?` (`true` = nach Text sortiert statt gemischt) |
| `conveyor: [ … ]` | `conveyor` | je Thema `name`, `keyFact`, `examples` (Merkzettel bei weniger als der Hälfte richtig), `bins: [{ name, color, things: [{ name, icon, why? }] }]`; `color` ist eine CSS-Farbe (heute Hex) für das Schild der Kiste |

```json
{ "games": [{ "id": "research-lab", "title": "i18n:physics.basics.game.game-research-lab.title",
              "subtitle": "i18n:physics.basics.game.game-research-lab.subtitle", "icon": "🔬", "accent": "purple" }],
  "experiments": [{ "id": "shadow", "name": "i18n:…experiment-shadow.name", "question": "i18n:…experiment-shadow.question",
                    "answers": ["i18n:…answer-1", "i18n:…answer-2", "i18n:…answer-3"], "why": "i18n:…experiment-shadow.why",
                    "labels": { "flashlight": "i18n:…caption.flashlight", "wall": "i18n:…caption.wall" } }] }
```

### Tipps

`tips.json`, gelesen von `showTips` in `js/core/mascot.js` ([Maskottchen](mascot.md#maskottchen)).

`{ tips: ["i18n:<subject>.<topic>.tip.tip-<n>", …] }`; Startseite: `data/content/start/tips.json` mit `start.tips.tip-<n>`.

### Periodensystem

`periodic-table.json`, Engine `js/engine/periodic-table.js` ([Periodensystem](periodic-table.md#periodensystem)).

| Feld | Pflicht | Wirkung |
|---|---|---|
| `outerExceptions: { <Symbol>: <n> }` | – | Außenelektronen, die von der Regel abweichen (Element-Blatt) |

```json
{ "outerExceptions": { "Cr": 1, "Cu": 1, "Pd": 0, "Lr": 3 } }
```

Die Elemente selbst kommen aus [Elementdaten](#elementdaten).

### Bindung

`bond.json`, Engine `js/engine/bond.js`; braucht die Tafel des Hauptteils ([Bindungsleiste (Seite)](periodic-table.md#bindungsleiste-seite)).

| Feld | Pflicht | Wirkung |
|---|---|---|
| `molecules: [{ id, formula }]` | – | bekannte Moleküle; Name aus `chemistry.periodic-table.text.film.mol.<id>` |
| `anions: ["<Symbol>", …]` | – | Nichtmetalle, deren Ionenverbindung einen Namen bekommt |

```json
{ "molecules": [{ "id": "water", "formula": "H₂O" }], "anions": ["F", "Cl", "O"] }
```

### Funktion zeichnen

`draw-function.json`, Engine `js/engine/draw-function.js` ([Funktion zeichnen](draw-function.md)). Alle Felder sind Startwerte; fehlt eines oder ist es ungültig, gilt der Standard in Klammern.

| Feld | Pflicht | Wirkung |
|---|---|---|
| `lines.f`, `lines.g`: `{ rise, run, n, shown }` | – | Gerade $y = \tfrac{rise}{run}\,x + n$: `rise` ganz −9 … 9, `run` ganz −9 … 9 ohne 0, `n` ganz −8 … 8; `shown` an oder aus (f: 1, 1, 0, an; g: −1, 1, 2, aus) |
| `show: { gradient, points, point }` | – | Anstiegsdreieck, Nullstellen und Schnittpunkt, Punkt P (an, an, aus) |
| `point: [x, y]` | – | Lage des Punktes P, ganz −8 … 8 (4, 3) |

```json
{ "lines": { "f": { "rise": 1, "run": 2, "n": -1, "shown": true }, "g": { "rise": -2, "run": 1, "n": 4, "shown": false } },
  "show": { "gradient": true, "points": true, "point": false }, "point": [4, 3] }
```

## Erklärungen

| Datei | Inhalt |
|---|---|
| `data/explain/<id>.json` | `{ title, subtitle, scenes: [{ title, text, viewBox?, phoneViewBox? }], labels: { … } }`; Texte als `i18n:`-Verweise auf `<subject>.explanation.<id>.…`. `viewBox`/`phoneViewBox`: Ausschnitt der Bühne je Szene, schreibt nur `npm run fit-drawings`, nie von Hand ([Erklär-Player](player.md#erklär-player)) |
| `js/explain/<id>.js` | Bühne (Code); so viele Szenen wie `scenes` |

- Geöffnet über `explainBtn`/`explains` einer Lernkarte, `data-explain` auf der Seite oder `#<id>` (nur IDs aus `explain` des Moduls).
- `labels` sind die Beschriftungen der Bühne; der Code holt sie mit `D.t("<key>")`.
- Aufbau von Szenen, Bühne und Handy-Fassung: [Erklär-Player](player.md#erklär-player).

## Elementdaten

`data/chemistry/elements.json`: `{ elements: { <Symbol>: { name, number, mass, en, group, period, category } }, categories: { <key>: "i18n:…" } }`. Gelesen nur über `js/engine/elements.js` (`loadElements`, `loadCategories`, `elementName`). Namen: `chemistry.element.<Symbol>`, Stoffgruppen: `chemistry.element-group.<key>`. Mehr: [Erklär-Player](player.md#erklär-player) und [Periodensystem](periodic-table.md#periodensystem).

## Sprachen

Alle Texte stehen in `i18n/de.json` und `i18n/en.json`, flache Schlüssel. Regeln für Schlüssel, HTML und SVG: [Alle Texte zentral in `i18n/`](i18n.md#alle-texte-zentral-in-i18n).

**Sprache wählen** (`chooseLanguage` in `js/core/session.js`): `?lang=` → `language` des Profils → `defaultLanguage`. Jede Stufe zählt nur, wenn die Sprache in `languages` des Katalogs steht.

**Laden** (`js/core/i18n.js`):

| Funktion | Wirkung |
|---|---|
| `loadTranslator(lang)` | lädt `i18n/de.json` und darüber `i18n/<lang>.json`; liefert `t(key, params)` und `t.lang` |
| `t(key, { name })` | Text mit Platzhaltern `{name}` |
| `resolveTexts(value, t)` | ersetzt jedes `"i18n:<key>"` in einem JSON-Wert (Katalog, Inhalte, Erklärungen, Tipps) |

**Rückfall:**
- Fehlt ein Schlüssel in `en.json`, kommt der deutsche Text. Das gilt auch für ganze Module ohne englische Texte (heute Deutsch und Physik).
- Fehlt er auch in `de.json`, steht der Schlüssel selbst da (einmal Warnung in der Konsole).
- Lässt sich `i18n/<lang>.json` nicht laden, gilt Deutsch; die Sprache wird dann nicht in Links weitergegeben.

**Schlüssel der Daten** (aus den echten Dateien):

| Quelle | Muster |
|---|---|
| Katalog | `<subject>.subject.title`, `<subject>.<topic>.module.title`/`.page-title`/`.text` |
| Lochkarten | `<subject>.<topic>.punch-card.…` |
| Lernkarten | `<subject>.<topic>.flashcard.…` |
| Quiz | `<subject>.<topic>.quiz.…` |
| Übungen | `<subject>.<topic>.exercise.…` (Aufgabenart: `….exercise.kind.<kind>`) |
| Spiele | `<subject>.<topic>.game.…` |
| Tipps | `<subject>.<topic>.tip.tip-<n>`, Startseite `start.tips.tip-<n>` |
| Texte einer Seite | `<subject>.<topic>.text.…` (z. B. `chemistry.periodic-table.text.…`) |
| Erklärungen | `<subject>.explanation.<id>.…` |
| Probetest | `<subject>.mock-test.<test-id>.…` |
| Bildtexte | `<subject>.image.<image>.<n>`, `<subject>.image.word.<name>` |
| Elemente | `chemistry.element.<Symbol>`, `chemistry.element-group.<key>` |

**Formeln in Texten** ([Formeln (KaTeX)](formulas.md), [Schreibregeln](formulas.md#schreibregeln)):
- In HTML-Feldern steht eine Formel als `$…$`; TeX-Felder sind ganz Formel.
- Ein Wort in einer Formel: `\htmlData{i18n=<key>}{}`. KaTeX schreibt daraus `data-i18n`, `setMath` füllt das Wort danach mit `translateDom`.
- Schreibweise je Sprache über Makros aus `math.formula.divided`, `.comma`, `.lcm`, `.gcd` (`loadMath` in `js/core/math.js`).
