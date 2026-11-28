# Learning Platform

A static, browser-based tutoring site for **Mathematics** and **Chemistry**. No build step and no dependencies to install. Each student gets a personal link that decides which topics they see and in which language.

Live: https://scriptbee2.github.io/learning-platform/?&lt;student-id&gt;

---

## What's inside

| Subject | Module | Content |
|---|---|---|
| Mathematics | `mathe-sek2-grundlagen` | Order of operations, signs, fractions, powers, roots, binomial formulas: rule cards, flashcards, practice exercises |
| Mathematics | `mathe-sek2-termumformung` | Factoring out, expanding, factorising, rational expressions, simplifying roots: rule cards, flashcards, **practice exercises with step-by-step solutions** |
| Chemistry | `chemie-sek2-periodensystem` | Periodic table: element details, bond builder, element quiz, step-by-step explainers |
| Chemistry | `chemie-sek2-bindungsarten` | Types of chemical bonds: comparison table, flashcards, quiz |

---

## How it works

- `data/catalog.json` lists every subject and module and which content types (rule cards, flashcards, exercises, tips) each module has.
- `profiles/<id>.json` lists the modules one student sees, their language and their mascot's name. The profile `"*"` is the teacher view and also shows drafts.
- Content lives as JSON in `data/content/<subject>/<level>/<topic>/<type>.<lang>.json`; interface texts in `data/i18n/<lang>.json` (German and English).
- `html/page.html` renders hubs and topics from the catalog with small engine modules in `js/engine/`. The two chemistry pages are bespoke and sit behind the same profile check.

Details: [`docs/architektur.md`](docs/architektur.md). Design and writing rules: [`DESIGN.md`](DESIGN.md).

> Profiles are public (public repo on GitHub Pages). The student ID personalises the view, it is not access control. Never put names or grades into a profile.

---

## Tech stack

| Layer | Detail |
|---|---|
| Structure | Plain HTML5, one shell page plus bespoke pages |
| Styling | Custom CSS design system (`css/base.css`, `css/engine/*.css`) |
| Logic | Vanilla JS ES modules, no framework, no bundler, no npm dependencies |
| Math | [KaTeX](https://katex.org/), bundled under `lib/katex/` |
| Mascots | Animated SVG figures: Hamster (`lib/hamster/`) and Nacho the cat (`lib/nacho/`), chosen per profile |
| Tests | `node --test`: unit tests, data consistency, page tests in headless Chrome |

---

## Running locally

```
npm run serve        # python3 -m http.server 8087 --bind 0.0.0.0
```

Then open http://localhost:8087/?&lt;student-id&gt;. Opening the files directly (`file://`) does not work, because content is loaded with `fetch()`.

```
npm test             # needs Node ≥ 22 and Google Chrome (override with CHROME_PATH)
npm run new-profile -- --module mathe-sek2-grundlagen,chemie-sek2-bindungsarten --sprache de
```

`new-profile` prints the new student ID. Keep the name → ID mapping in `AGENTS.local.md` (gitignored).

---

## Adding content

- **New rule card, flashcard, exercise or tip** → edit the JSON file of the module in `data/content/`. Schemas: `docs/architektur.md`.
- **New topic** → add a module to `data/catalog.json` (start with `"draft": true`), add its content files, run `npm test`, check it with the teacher profile, then remove `draft` and add it to student profiles.
- **New language** → add it to `sprachen` in the catalog, add `data/i18n/<lang>.json` with every key, then add a translation next to every `*.de.json` file (content, `data/explain/`, `data/chemie/`). `npm test` checks that each translation has the same structure as the German file.
