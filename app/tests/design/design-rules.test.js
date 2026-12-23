// Level C: the rule files of app/css hold rules only (DESIGN.md › Grundsätze, point 4 „Eine Quelle für jedes
// Design-Mittel“, and › Variablen-Tabellen, „Wo was steht“). Every value that carries design (length ≠ 0, colour,
// duration, weight, size, opacity between 0 and 1) stands in a value file and the rule reads it as var(--…).
// A number written straight into a rule escapes the tables: design-values.test.js cannot see it, and the next
// change of the table does not reach it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rules, cssFiles } from "../harness/design-tables.js";

// rule files: base.css, pages.css, learning-window.css and css/engine/ (not theme.css with colours and shadows,
// not css/values/, not the finished building blocks in lib/)
const RULE_FILES = ["app/css/base.css", "app/css/pages.css", "app/css/learning-window.css", ...cssFiles("app/css/engine")];
const ruleFileRules = rules.filter(r => RULE_FILES.includes(r.file));

// „Ausnahmen CSS-Mechanik“ of the core, as numbers that may stand in a rule
function mechanical(number, property, value, queries) {
  if (/^-?0(\.0+)?[a-z%]*$/i.test(number)) return true;                                   // 0 in any unit
  if (number === "100%" || number === "1fr") return true;
  if (number === "50%" && (property === "border-radius" || /^clip-path$/.test(property))) return true;   // circle; sr-only inset(50%)
  if (/^-?1px$/.test(number)) return true;                                                 // ±1px for borders; sr-only 1px
  if (number === "0.01ms" && queries.some(q => q.includes("prefers-reduced-motion"))) return true;
  if (/^-?1$/.test(number) && /^(flex|flex-grow|flex-shrink|order|opacity|grid-area|line-height|animation-iteration-count)$/.test(property)) return true;
  return false;
}

// Known numbers in rules, each named by the design files themselves; open whether they become variables.
const KNOWN = {
  ".page--fit height": "DESIGN.md › Seitenrahmen: page--fit is height: 100dvh",
  ".game-dialog--fixed height": "design/games.md: height at most screen − 2 × --sp-6 (100dvh in the rule)",
  ".expl-lines__op grid-column": "design/player.md › Lösungsweg-Bühne: the operation stands right beside the equation (grid line 2)",
  ".expl-lines__op grid-row": "design/player.md › Lösungsweg-Bühne: the operation spans both lines of the equation",
  ".expl-stage .seat animation": "design/player.md › Bühne: Farben, Werte, Regeln: transitions and @keyframes expl-blink stay in the rule",
  ".game-head__name .panel__icon width": "design/games.md: icon size 1em named in the table row of its colour",
  ".game-head__name .panel__icon height": "design/games.md: icon size 1em named in the table row of its colour",
  ".rc-sentence-big line-height": "design/cards.md: line-height 1.9 named in the table row of --rc-sentence",
  ".learn-round__ico aspect-ratio": "square icon in the round button (aspect-ratio: 1), mechanics like 50 % for a circle",
  ".expl-lines--preview .expl-lines__rule grid-column": "the line spans the whole grid row (1 / -1), mechanics like 100 %",
};

const numbersIn = value => {
  let rest = value.replace(/"[^"]*"|'[^']*'|url\([^)]*\)/g, "");
  while (/var\([^()]*\)/.test(rest)) rest = rest.replace(/var\([^()]*\)/g, "");
  return rest.match(/#[0-9a-f]{3,8}\b|(?<![\w-])-?\d*\.?\d+[a-z%]*/gi) ?? [];
};

test("the rule files of app/css write no design value as a number, only var(--…)", () => {
  const found = [], seen = new Set();
  for (const r of ruleFileRules) {
    for (const [property, raw] of r.declarations) {
      const value = raw.replace(/\s*!important$/, "");
      // tokens are variables on :root in base.css; every other variable belongs to a value file
      if (property.startsWith("--")) {
        if (!(r.file === "app/css/base.css" && r.selectors.join() === ":root" && !r.queries.length))
          found.push(`${r.file}  ${r.selectors.join(", ")} { ${property}: ${value} }  (a variable set in a rule file)`);
        continue;
      }
      const bad = numbersIn(value).filter(n => !mechanical(n, property, value, r.queries));
      if (!bad.length) continue;
      const key = `${r.selectors.join(", ")} ${property}`;
      if (Object.hasOwn(KNOWN, key)) { seen.add(key); continue; }
      found.push(`${r.file}  ${key}: ${value}`);
    }
  }
  assert.ok(ruleFileRules.length > 300, `only ${ruleFileRules.length} rules read in the rule files`);
  assert.deepEqual(found, [], "numbers or colours in rule files (put them into the value file and read var(--…)):\n" + found.join("\n"));
  const stale = Object.keys(KNOWN).filter(k => !seen.has(k));
  assert.deepEqual(stale, [], "KNOWN lists rules that no longer have a number: " + stale.join(", "));
});

// DESIGN.md › Grundsätze, point 4: no ID selectors; no !important except [hidden] and reduced motion.
test("the CSS of app/css has no ID selectors and !important only for [hidden] and reduced motion", () => {
  const own = rules.filter(r => r.file.startsWith("app/css/"));
  const found = [];
  for (const r of own) {
    for (const s of r.selectors) if (/#[a-z_-]/i.test(s.replace(/\[[^\]]*\]/g, ""))) found.push(`${r.file}  ${s} (ID selector)`);
    const allowed = r.selectors.every(s => /\[hidden\]$/.test(s)) || r.queries.some(q => q.includes("prefers-reduced-motion"));
    for (const [property, value] of r.declarations)
      if (/!important$/.test(value) && !allowed) found.push(`${r.file}  ${r.selectors.join(", ")} { ${property}: ${value} }`);
  }
  assert.ok(own.length > 1000, `only ${own.length} rules read in app/css`);
  assert.deepEqual(found, [], "not allowed:\n" + found.join("\n"));
});
