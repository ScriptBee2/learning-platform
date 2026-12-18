# Learning Platform

A static, browser-based tutoring site for **Mathematics**, **Chemistry**, **German**, **Physics** and (in preparation) **English**. No build step and no dependencies to install. Each student gets a personal link that decides which topics they see and in which language.

Live: https://www.nubnub.eu/?id=&lt;student-id&gt;

---

## What's inside

| Subject | Module | Content |
|---|---|---|
| Mathematics | `math-sec-2-basics` | Order of operations, signs, fractions, powers, roots, binomial formulas: rule cards, flashcards, exercises, quiz |
| Mathematics | `math-sec-2-term-transformation` | Factoring out, expanding, factorising, rational expressions, simplifying roots: rule cards, flashcards, **exercises with step-by-step solutions**, quiz |
| Chemistry | `chemistry-sec-2-periodic-table` | Periodic table with element details, bond film, flashcards, quiz, step-by-step explainers |
| Chemistry | `chemistry-sec-2-bond-types` | Types of chemical bonds: rule cards, flashcards, quiz |
| German | `german-os-grade-5-basics` | Parts of speech and word building, year 5: rule cards, exercises, quiz, **word games** |
| Physics | `physics-os-grade-6-basics`, `physics-os-grade-6-motion` | Year 6 basics and motion: rule cards, flashcards, quiz, games |
| English | `english-os-grade-5-basics` | Draft, no content yet (only visible in the teacher view) |

---

## Layout

The site lives in `app/`. The `index.html` in the main folder only forwards to `app/`.

```
app/
  index.html          start page
  html/page.html      subject pages and topic pages (one shell)
  js/  css/  lib/     code, styles, finished building blocks (KaTeX, mascots, games, periodic table)
  data/               catalog.json, content per module, element data
  i18n/               every text of the site, once per language (de.json, en.json)
  profiles/           one file per student
  assets/             font, icons, images
  tests/              tests (node --test, pages in headless Chrome)
  tools/              new-profile.js, images/ (scripts that draw the card images)
DESIGN.md, design/    design and writing rules
```

- `app/data/catalog.json` lists every subject and module and which building blocks (rule cards, periodic table, flashcards, exercises, quiz, games, tips) each module has.
- `app/profiles/<id>.json` lists the modules one student sees, their language and their mascot. The module `"*"` is the teacher view and also shows drafts.
- Content lives as language-neutral JSON in `app/data/content/<subject>/<level>/<topic>/<type>.json`. Data files and SVGs only hold keys like `"i18n:math.basics.punch-card.multiply-before-add.key-fact"`; the words are in `app/i18n/`.

Data formats: [`design/data.md`](design/data.md). Design and writing rules: [`DESIGN.md`](DESIGN.md) (core, read first) and one file per building block in [`design/`](design/).

> Profiles are public (public repo). The student ID personalises the view, it is not access control. Never put names or grades into a profile.

---

## Running locally

```
npm run serve        # python3 -m http.server 8087 --bind 0.0.0.0
```

Then open http://localhost:8087/?id=&lt;student-id&gt;. Opening the files directly (`file://`) does not work, because content is loaded with `fetch()`.

```
npm test             # needs Node ≥ 22 and Chrome or Chromium (found automatically)
npm run new-profile -- --modules math-sec-2-basics,chemistry-sec-2-bond-types --language de --type hamster
```

`new-profile` prints the new student ID. Without `--name` the mascot is called after its kind.

---

## Adding content

- **New rule card, flashcard, exercise or tip** → edit the JSON file of the module in `app/data/content/`. Formats: [`design/data.md`](design/data.md).
- **New topic** → add a module to `app/data/catalog.json` (start with `"draft": true`), add its content files, run `npm test`, check it with the teacher profile, then remove `draft` and add it to student profiles.
- **New language** → add it to `languages` in the catalog, copy `app/i18n/de.json` to `app/i18n/<lang>.json` and translate that one file.
