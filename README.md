# Learning Platform

A static, browser-based tutoring site for **Mathematics**, **Chemistry**, **German** and (in preparation) **English**. No build step and no dependencies to install. Each student gets a personal link that decides which topics they see and in which language.

Live: https://scriptbee2.github.io/learning-platform/?&lt;student-id&gt;

---

## What's inside

| Subject | Module | Content |
|---|---|---|
| Mathematics | `mathe-sek2-grundlagen` | Order of operations, signs, fractions, powers, roots, binomial formulas: rule cards, flashcards, practice exercises |
| Mathematics | `mathe-sek2-termumformung` | Factoring out, expanding, factorising, rational expressions, simplifying roots: rule cards, flashcards, **practice exercises with step-by-step solutions** |
| Chemistry | `chemie-sek2-periodensystem` | Periodic table: element details, bond builder, element quiz, step-by-step explainers |
| Chemistry | `chemie-sek2-bindungsarten` | Types of chemical bonds: rule cards, flashcards, quiz |
| German | `deutsch-os-kl5-grundlagen` | Parts of speech and word building, year 5: rule cards, exercises, **word games** (word catching, word race) |
| English | `englisch-os-kl5-grundlagen` | Draft, no content yet (only visible in the teacher view) |

---

## How it works

- `data/catalog.json` lists every subject and module and which content types (rule cards, flashcards, exercises, games, tips) each module has.
- `profiles/<id>.json` lists the modules one student sees, their language and their mascot's name. The profile `"*"` is the teacher view and also shows drafts.
- Content lives as language-neutral JSON in `data/content/<subject>/<level>/<topic>/<type>.json`. **Every text of the site** (interface, content, explanations, picture labels) lives once per language in `i18n/de.json` and `i18n/en.json`; data files and SVGs only hold keys like `"i18n:mathe.grundlagen.lochkarte.punkt-vor-strich.merksatz"`.
- `html/page.html` renders hubs and topics from the catalog with small engine modules in `js/engine/`. The two chemistry pages are bespoke and sit behind the same profile check.

Details: [`docs/architektur.md`](docs/architektur.md). Design and writing rules: [`DESIGN.md`](DESIGN.md) (core, read first) and one file per building block in [`design/`](design/).

> Profiles are public (public repo on GitHub Pages). The student ID personalises the view, it is not access control. Never put names or grades into a profile.

---

## Tech stack

| Layer | Detail |
|---|---|
| Structure | Plain HTML5, one shell page plus bespoke pages |
| Styling | Custom CSS design system (`css/base.css`, `css/engine/*.css`) |
| Logic | Vanilla JS ES modules, no framework, no bundler, no npm dependencies |
| Math | [KaTeX](https://katex.org/), bundled under `lib/katex/` |
| Mascots | Animated SVG figures: Hamster (`lib/hamster/`), Nacho the cat (`lib/nacho/`), a fish (`lib/fisch/`) and a turtle (`lib/schildkroete/`), chosen per profile |
| Tests | `node --test`: unit tests, data consistency, page tests in headless Chrome |

---

## Running locally

```
npm run serve        # python3 -m http.server 8087 --bind 0.0.0.0
```

Then open http://localhost:8087/?&lt;student-id&gt;. Opening the files directly (`file://`) does not work, because content is loaded with `fetch()`.

```
npm test             # needs Node ≥ 22 and Chrome or Chromium, found automatically (see docs/architektur.md)
npm run new-profile -- --module mathe-sek2-grundlagen,chemie-sek2-bindungsarten --sprache de
```

`new-profile` prints the new student ID. Keep the name → ID mapping in `AGENTS.local.md` (gitignored).

---

## Adding content

- **New rule card, flashcard, exercise or tip** → edit the JSON file of the module in `data/content/`. Schemas: `docs/architektur.md`.
- **New game** → a package folder `spiele/<id>/` with `<id>.html` (templates), `<id>.css` and `<id>.js`, registered in `GAMES` in `js/engine/spiele.js`. The package loads its own HTML and CSS. Details: `docs/architektur.md`.
- **New topic** → add a module to `data/catalog.json` (start with `"draft": true`), add its content files, run `npm test`, check it with the teacher profile, then remove `draft` and add it to student profiles. A draft may still lack content files, and it may already be in a student profile: students only see it once `draft` is gone.
- **New language** → add it to `sprachen` in the catalog, copy `i18n/de.json` to `i18n/<lang>.json` and translate that one file. No other file needs a copy. `npm test` checks that every key exists and placeholders match.
