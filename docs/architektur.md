# Architektur Lernportal

Wie Katalog, Profile, Inhalte und Engines zusammenspielen. Aussehen und Schreibregeln: `DESIGN.md`.

## Aufruf und Navigation

| URL | Inhalt |
|---|---|
| `/?<id>` bzw. `index.html?id=<id>` | Startseite: Fächer, in denen das Profil mindestens ein Modul sieht |
| `html/page.html?view=hub&fach=<fach>&id=<id>` | Fach-Übersicht: sichtbare Module des Fachs |
| `html/page.html?view=thema&modul=<modul-id>&id=<id>` | Thema mit Engines |
| `html/<thema>.html?id=<id>` | eigene Seite (Typ `custom`) |
| `…#<erklärung>` | öffnet eine Schritt-für-Schritt-Erklärung direkt |

Ohne gültiges Profil zeigt jede Seite nur die Willkommensseite („Bitte verwende deinen persönlichen Link.“). Module außerhalb des Profils zeigen „nicht freigeschaltet“. Alle Links tragen `id` (und ein ausdrücklich gewähltes `lang`) weiter, siehe `js/core/navigation.js`. `home.html` leitet auf `index.html` weiter.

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
      { "typ": "uebungen", "slot": "aside", "accent": "green" },
      { "typ": "tipps" }
    ],
    "explain": ["binomische-formeln"]
  }]
}
```

- `id` ist immer `<fach>-<stufe>-<thema>` (der Test prüft das).
- Texte für die Oberfläche (`titel`, `text`, `seitentitel`) sind Objekte je Sprache. Fehlt eine Sprache, gilt `standardSprache`.
- `sprachen` eines Moduls: in welchen Sprachen Inhaltsdateien existieren. Die erste ist der Ersatz, wenn die gewünschte fehlt.
- `typen`: Reihenfolge = Reihenfolge auf der Seite. `slot` ist `main` (Hauptfläche) oder `aside` (Seitenleiste). `tipps` hat keinen Slot.
- Typ `custom`: `{ "typ": "custom", "href": "html/<thema>.html", "inhalte": ["texte", "quiz", "tipps"] }`. Die Seite startet mit `runCustomPage("<modul-id>", start)`: Profil prüfen, die genannten Inhaltsdateien laden, die Texte der Seite einsetzen, dann `start({ session, modul, content, texts })`, das `{ close }` für die eigenen Dialoge zurückgibt. Sie zeigt sich ganz in der Inhaltssprache.

## Profile: `profiles/<id>.json`

```json
{ "module": ["mathe-sek2-grundlagen"], "sprache": "de", "maskottchen": { "typ": "hamster", "name": "Dr. Hermann" } }
```

- Dateiname = ID: sechs Kleinbuchstaben, zufällig. Neues Profil: `npm run new-profile -- --module <id,id|*> [--sprache en] [--typ hamster|nacho|fisch] [--maskottchen "Name"]` gibt die ID aus.
- `maskottchen.typ`: `hamster`, `nacho` oder `fisch` (Registry in `js/core/mascot.js`); jeder Typ braucht `mascot.greeting.<typ>` in `data/i18n/`.
- `"*"` = Lehrer: sieht alle Module, auch Entwürfe (mit Badge „Entwurf“). Schüler sehen nur eingetragene Module, Entwürfe nie.
- Zuordnung Name → ID nur lokal in `AGENTS.local.md` (gitignored).
- **Profile sind öffentlich** (öffentliches Repo, GitHub Pages). Die ID personalisiert die Ansicht, sie schützt nichts. In Profile gehören keine Namen, Noten oder sonstige personenbezogene Daten.

## Inhalte: `data/content/<fach>/<stufe>/<thema>/<typ>.<sprache>.json`

| Typ | Schema |
|---|---|
| `regelkarten` | `{ sections: [{ id, title, accent, rules: [Regel] }] }`. Regel: `label`, `card` (TeX), `title?`, `formula`, `condition?`, `inWords`, `steps?`, `whyLabel?`, `why`, `derivation?`, `examples: [TeX \| { tex, note?, ok? }]`, `mistakes?: [{ wrong, right, note? }]` |
| `lernkarten` | `{ cards: [{ front, section \| accent, intro?, ordered?, items: [{ label, tex \| text }], explainBtn? }] }`. `section` übernimmt die Farbe des Regelkarten-Abschnitts |
| `uebungen` | `{ tasks: [{ topic, level: easy\|medium\|hard, type, q, note, ergebnis?, solution: [{ title, rule?, text?, tex? }] }] }`. `topic` = `id` eines Regelkarten-Abschnitts |
| `tipps` | `{ tips: ["…"] }` |

Texte in Inhaltsdateien und in `data/i18n/` dürfen HTML und Formeln in `$…$` enthalten (nur eigene, vertrauenswürdige Inhalte). Texte aus dem Katalog sind reiner Text und werden beim Einsetzen escaped. Die Startseiten-Tipps liegen in `data/content/start/tipps.<sprache>.json`.

## Engines: `js/engine/<typ>.js`

Jede Engine exportiert `mount(slot, data, ctx)` und gibt `{ close }` zurück (schließt ihre Dialoge, z. B. wenn eine Erklärung aufgeht). `slot` ist das DOM-Element des Slots, `data` die Inhaltsdatei, `ctx` = `{ t, profile, modul, typ, sections, math }`: Übersetzer, Profil, Katalog-Eintrag, Typ-Eintrag (z. B. `accent`), KaTeX-Helfer in der Inhaltssprache (`createMath(lang)`) und die Themen-Abschnitte des Moduls (aus den Regelkarten; Lernkarten und Übungen nehmen daraus Titel und Farben). Dialoge legt die Engine selbst an, einmal pro Seite. Neue Engines in `js/engine/registry.js` eintragen. `js/page/thema.js` lädt Inhalte und Erklärungen, baut die Hülle und ruft die Engines in Katalog-Reihenfolge auf.

## Sprachen

- **Oberfläche:** `data/i18n/<sprache>.json`, Zugriff über `t("schlüssel", { platzhalter })`. Jede Sprache hat genau die Schlüssel der Standardsprache (der Test prüft das).
- **Sprachwahl:** `?lang=` in der URL, sonst `sprache` im Profil, sonst `standardSprache`.
- **Inhalte:** pro Sprache eine Datei. Fehlt die Übersetzung, kommt der Inhalt in der ersten Sprache des Moduls, die Oberfläche bleibt in der gewählten Sprache.
- Neue Sprache: in `catalog.sprachen` eintragen, `data/i18n/<sprache>.json` anlegen, Inhalte nach und nach übersetzen und in `sprachen` des Moduls ergänzen.
- **Eigene Seiten:** sichtbare Texte im HTML tragen einen Schlüssel (`data-t`, `data-t-html` für Text mit Markup, `data-t-attr="aria-label:key;title:key"`), JS-Texte laufen über `texts(key, params)`. Die Texte stehen in `texte.<sprache>.json` des Moduls.
- **Erklärungen:** Titel, Szenentexte und Beschriftungen in der Animation stehen in `data/explain/<id>.<sprache>.json` (`{ title, short, subtitle, scenes: [{ title, text }], labels }`). Im Code nur `D.t("key", params)`. Optional liefert `prepare(lang)` zusätzliche Daten in den Werkzeugkasten (Chemie: Elementnamen).
- **Elementnamen:** `data/chemie/elemente.<sprache>.json`, geladen über `loadElementNames(lang)` aus `js/chemie/elements.js`.
- **Formeln** bleiben gleich. Sprachabhängig gesetzt werden nur `\div` (Deutsch „:“) und `\kgV`/`\ggT` (Englisch LCM/HCF), siehe `LANGUAGE_MACROS` in `js/core/math.js`; jede Sprache braucht dort einen Eintrag. Wörter in `\text{…}` werden übersetzt, Dezimalkomma wird zum Punkt.
- Der Test prüft, dass jede Übersetzung genau die Struktur der deutschen Datei hat.

## Tests

`npm test` (Node ≥ 22, Chrome; anderer Pfad über `CHROME_PATH`):

- `tests/unit/`: reine Logik aus `js/core/` und `tools/`.
- `tests/integration/data.test.js`: Katalog, Inhalte, Profile und Oberflächentexte passen zusammen.
- `tests/integration/pages.test.js`: echte Seiten in Headless-Chrome über einen eigenen Testserver mit Profilen aus `tests/fixtures/profiles/`.
