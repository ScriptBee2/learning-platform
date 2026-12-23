// Level C: the YAML head of DESIGN.md (design values for design tools) must match the CSS variables of app/: the CSS is
// the source, the head a copy. Whoever changes app/css/theme.css or app/css/base.css updates the head in the same commit.
// Plus: every CSS variable the design guidelines name exists in the code of app/ or in a variable table, and is read.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const ROOT = new URL("../../../", import.meta.url);
const read = file => readFileSync(new URL(file, ROOT), "utf8");

// variables in the :root block of a CSS file → { name: value }
function rootVariables(css) {
  const start = css.indexOf(":root {");
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

// The head has only two levels below the groups (group → key → property) and values in "…"
function head(md) {
  assert.ok(md.startsWith("---\n"), "DESIGN.md does not start with a YAML head (---)");
  const lines = md.slice(4, md.indexOf("\n---\n", 4)).split("\n");
  const data = {};
  let group, key;
  for (const line of lines) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const [, indent, name, rest] = /^( *)([\w-]+):\s*(.*)$/.exec(line) ?? [];
    assert.ok(name, "line in the head cannot be read: " + line);
    const value = rest.replace(/^"(.*)"$/, "$1");
    if (indent.length === 0) { group = name; data[group] = rest ? value : {}; }
    else if (indent.length === 2) { key = name; data[group][name] = rest ? value : {}; }
    else data[group][key][name] = value;
  }
  return data;
}

const theme = rootVariables(read("app/css/theme.css"));
const base = rootVariables(read("app/css/base.css"));
const design = head(read("DESIGN.md"));
const isColour = value => /^(#[0-9a-fA-F]{3,8}|rgba?\([^()]*\))$/.test(value);
const unquoted = value => value.replace(/["']/g, "");

// both ways: every value of the head is in the CSS like this, and every variable of the group is in the head
function same(group, expected, file) {
  assert.deepEqual(Object.keys(design[group] ?? {}).sort(), Object.keys(expected).sort(),
    `DESIGN.md › ${group}: other keys than in ${file}`);
  for (const [name, value] of Object.entries(expected))
    assert.equal(design[group][name], value, `DESIGN.md › ${group}.${name} ≠ --${name} in ${file}`);
}

test("DESIGN.md has a name and a description in its YAML head", () => {
  assert.ok(design.name, "name missing");
  assert.ok(design.description, "description missing");
});

test("colors in the DESIGN.md head match the literal colors in app/css/theme.css", () => {
  same("colors", Object.fromEntries(Object.entries(theme).filter(([, value]) => isColour(value))), "app/css/theme.css");
});

test("rounded and spacing in the DESIGN.md head match app/css/base.css", () => {
  const starting = prefix => Object.fromEntries(Object.entries(base).filter(([name]) => name.startsWith(prefix)));
  same("rounded", starting("r-"), "app/css/base.css");
  same("spacing", starting("sp-"), "app/css/base.css");
});

test("typography in the DESIGN.md head matches font and font sizes in app/css/base.css", () => {
  const sizes = Object.keys(base).filter(name => name.startsWith("fs-"));
  assert.deepEqual(Object.keys(design.typography ?? {}).sort(), sizes.sort(), "DESIGN.md › typography: other keys than --fs-* in app/css/base.css");
  for (const name of sizes) {
    assert.equal(design.typography[name].fontSize, base[name], `DESIGN.md › typography.${name}.fontSize ≠ --${name}`);
    assert.equal(unquoted(design.typography[name].fontFamily), unquoted(base.font), `DESIGN.md › typography.${name}.fontFamily ≠ --font`);
  }
});

// Every variable the text of the design guidelines names must exist in app/ (set in CSS or from JS).
// Counted are names in `…` or var(…); names with "…" (e.g. `--c-…-text`) stand for a group and are not checked.
function files(folder, endings) {
  const out = [];
  for (const entry of readdirSync(new URL(folder, ROOT), { withFileTypes: true })) {
    const file = `${folder}/${entry.name}`;
    if (entry.isDirectory()) { if (entry.name !== "katex") out.push(...files(file, endings)); }
    else if (endings.some(e => entry.name.endsWith(e))) out.push(file);
  }
  return out;
}

// Variable tables of the building blocks (| `.class` or `:root` | `--variable` | …) set target values; their variables
// count as known (whether the CSS has them is checked by design-values.test.js).
function tableVariables(text) {
  return new Set([...text.matchAll(/^\|\s*`[.:][^`]*`\s*\|\s*`--([a-z][a-z0-9-]*)`/gm)].map(([, name]) => name));
}

// the design guidelines: the core DESIGN.md (without its head) and the files in design/
const designText = () => [read("DESIGN.md").replace(/^---\n[\s\S]*?\n---\n/, ""),
  ...readdirSync(new URL("design", ROOT)).filter(n => n.endsWith(".md")).sort().map(n => read("design/" + n))].join("\n");

test("every CSS variable named in the design guidelines exists in the code of app/ or in a variable table", () => {
  const text = designText();
  const named = new Set([...text.matchAll(/(?<=[`(])--([a-z][a-z0-9-]*[a-z0-9])(?![a-z0-9-]*…)/g)].map(([, name]) => name));
  const code = ["app/css", "app/lib", "app/js", "app/html"].flatMap(f => files(f, [".css", ".js", ".html"])).map(read).join("\n");
  const set = new Set([...code.matchAll(/--([a-z][a-z0-9-]*)\s*["']?\s*[:,]/g)].map(([, name]) => name));
  const tables = tableVariables(text);
  // prefixes alone (`--sp-`, `--fs-` …) name a family, not a variable
  const missing = [...named].filter(name => !set.has(name) && !tables.has(name) && !/^(sp|r|fs|z|c|st|ico|shadow)-?$/.test(name));
  assert.deepEqual(missing, [], `The design files name variables that exist neither in app/ nor in a variable table: ${missing.map(n => "--" + n).join(", ")}`);
});

// A variable the guidelines name but no code reads is dead: the guidelines promise a look the page does not have, and
// whoever builds after them sets a value that changes nothing. Read means var(--x) in CSS, JS or HTML, or
// getPropertyValue("--x") in JS.
const UNREAD = {
  "rule-card-fold": "DESIGN.md › Farben: exists in theme.css on purpose, the core says it is not used",
  "r-2xl": "DESIGN.md › Formen, Schatten, Ebenen, Bewegung: radius of the scale, the core says it is unused for now",
};

test("every CSS variable named in the design guidelines is read somewhere in app/, not only set", () => {
  const text = designText();
  const named = new Set([...text.matchAll(/(?<=[`(])--([a-z][a-z0-9-]*[a-z0-9])(?![a-z0-9-]*…)/g)].map(([, name]) => name));
  const code = ["app/css", "app/lib", "app/js", "app/html"].flatMap(f => files(f, [".css", ".js", ".html"])).concat("app/index.html").map(read).join("\n");
  const readVars = new Set([...code.matchAll(/(?:var\(\s*|getPropertyValue\(\s*["'])--([a-z][a-z0-9-]*)/g)].map(([, name]) => name));
  assert.ok(named.size > 500 && readVars.size > 500, `reader found too little: ${named.size} named, ${readVars.size} read`);
  const dead = [...named].filter(name => !readVars.has(name) && !Object.hasOwn(UNREAD, name) && !/^(sp|r|fs|z|c|st|ico|shadow)-?$/.test(name));
  assert.deepEqual(dead, [], `The design files name variables that no code in app/ reads: ${dead.map(n => "--" + n).join(", ")}`);
  const stale = Object.keys(UNREAD).filter(name => readVars.has(name) || !named.has(name));
  assert.deepEqual(stale, [], `UNREAD lists variables that are read now or no longer named: ${stale.join(", ")}`);
});

test("every variable of a design variable table is defined only once per class", () => {
  const text = designText();
  const rows = [...text.matchAll(/^\|\s*`([.:][^`]*)`\s*\|\s*`--([a-z][a-z0-9-]*)`/gm)].map(([, selector, name]) => selector + " " + name);
  const twice = rows.filter((row, i) => rows.indexOf(row) !== i);
  assert.deepEqual(twice, [], "twice in the variable tables: " + twice.join(", "));
});
