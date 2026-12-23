// Level C: does the CSS of app/ have the values of the variable tables in the design guidelines (DESIGN.md and design/)?
// A table row | `.class` | `--variable` | wirkt auf | PC | Handy | (further columns such as „Quelle“ are ignored) asks for:
//   1. The class sets the variable on the PC (without media query, or only for the PC) to the value of the column PC.
//   2. On the phone (@media (max-width: 600px)) the class sets the value of the column Handy; „wie PC“: the phone does
//      not override. In the player (columns „breit“ and „schmal“) the player's own limit applies instead of 600 px.
//      „–“: the class sets no value of its own there. Hover rows: on the phone the phone part resets the variable
//      (`--x-hover: var(--x)`), unless the hover only stands in a PC query.
//      A table with one column „Wert“ instead of PC and Handy: the value applies on both.
//   3. For every row a rule reads the variable in every property of „wirkt auf“ (`<property>: … var(--variable) …`);
//      variants without „wirkt auf“ take the properties of the base row; without any, any property is enough.
// Values in words („wie `.x`“, „aus JS“, calculations in words) are not compared; there the test only checks that
// there is a value. The table texts are German, so the reader understands the German words of the tables.
// Every design file is a test of its own; the message names line, selector and variable of every difference.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ROOT, read, rules, device, setOnPc, PLAYER_NARROW, designFiles, tableRows, targetValues, normValue, matches }
  from "../harness/design-tables.js";

// ---------- Comparing ----------

// where does the CSS set this variable on this selector? → [{ device, value }]
function setAt(selector, variable, narrowQuery) {
  const out = [];
  for (const rule of rules) {
    if (!rule.selectors.includes(selector)) continue;
    for (const [property, value] of rule.declarations)
      if (property === variable) out.push({ device: device(rule.queries, narrowQuery), value: normValue(value) });
  }
  return out;
}

// where else is the variable set? (help in the message)
function elsewhere(variable) {
  const places = new Set();
  for (const rule of rules)
    if (rule.declarations.some(([p]) => p === variable)) places.add(rule.selectors.join(", "));
  return [...places];
}

// does a rule read var(--x) in this property (or a long/short form of it)? Without property: in any.
// Also through another variable (`--dot-fill: var(--dot-open)`, then `background: var(--dot-fill)`).
const SAME_PROPERTY = { "margin-inline": ["margin-left", "margin-right"], "padding-inline": ["padding-left", "padding-right"],
  "margin-block": ["margin-top", "margin-bottom"], "padding-block": ["padding-top", "padding-bottom"],
  "column-gap": ["gap"], "row-gap": ["gap"], "inset": ["top", "right", "bottom", "left"] };
const sameProperty = (p, property) => p === property || p.startsWith(property + "-") || property.startsWith(p + "-") ||
  (SAME_PROPERTY[property] ?? []).includes(p) || (SAME_PROPERTY[p] ?? []).includes(property);
function readBy(variable, property, depth = 0) {
  const reads = new RegExp(`var\\(\\s*${variable}\\s*[,)]`);
  return rules.some(r => r.declarations.some(([p, v]) => reads.test(v) && (
    p.startsWith("--") ? depth < 3 && p !== variable && readBy(p, property, depth + 1) : !property || sameProperty(p, property))));
}

const allRows = designFiles().flatMap(tableRows);
const tableVariables = new Set(allRows.map(r => r.variable));
// variants leave „wirkt auf“ empty: then the properties of a row with the same variable apply (from all files)
const propertiesFor = new Map();
for (const r of allRows) if (r.properties.length && !propertiesFor.has(r.variable)) propertiesFor.set(r.variable, r.properties);

// hover row: name on -hover, „hover“ in „wirkt auf“ (also of the base row) or a :hover in the selector
const isHover = (r, selector) => /-hover$/.test(r.variable) || /hover/i.test(r.affects) || /:hover/.test(selector) ||
  allRows.some(g => g.variable === r.variable && g.properties.length && /hover/i.test(g.affects));

// the value the phone resets a hover variable to: --x-hover → --x, --x-border-hover → --x-border-color (only if it exists)
function restVariable(variable) {
  if (!/-hover$/.test(variable)) return null;
  const rest = [variable.replace(/-border-hover$/, "-border-color"), variable.replace(/-hover$/, "")]
    .find(name => name !== variable && tableVariables.has(name));
  return rest ? `var(${rest})` : null;
}

function differences(file) {
  const list = [];
  for (const r of tableRows(file)) {
    const narrow = r.player ? PLAYER_NARROW : null;
    const phoneName = r.player ? "schmal" : "Handy", pcName = r.player ? "breit" : "PC";
    const pcEmpty = r.pc === "–" || r.pc.startsWith("– ") || r.phoneOnly;
    const phoneAsPc = /^wie (PC|breit)\b/.test(r.phone);
    const phoneEmpty = r.phone === "–" || r.phone.startsWith("– ") || r.pcOnly;
    const wantPc = pcEmpty ? null : targetValues(r.pc);
    const wantPhone = phoneEmpty || phoneAsPc ? null : targetValues(r.phone);
    const show = values => values.map(d => d.value).join(" | ");

    for (const selector of r.selectors) {
      const report = text => list.push(`${r.where}  ${selector} ${r.variable}: ${text}`);
      const found = setAt(selector, r.variable, narrow);
      const onPc = found.filter(d => setOnPc(d.device)), onPhone = found.filter(d => d.device === "phone");
      const hint = () => {
        if (found.length) return "";
        const other = elsewhere(r.variable);
        return other.length ? ` (set at: ${other.slice(0, 5).join(" | ")})` : "";
      };

      // PC
      if (pcEmpty) {
        if (onPc.length) report(`${pcName} sets ${show(onPc)}, the table has no value for ${pcName}`);
      } else if (!onPc.length) report(`missing on ${pcName}${wantPc ? `, should be ${wantPc[0]}` : ` (should be, in words: ${r.pc})`}${hint()}`);
      else if (wantPc && !matches(onPc, wantPc)) report(`${pcName} is ${show(onPc)}, should be ${wantPc.join(" or ")}`);

      // phone
      if (phoneAsPc) {
        const same = wantPc ?? onPc.map(d => d.value);
        const other = onPhone.filter(d => !same.includes(d.value));
        if (other.length) report(`${phoneName} overrides with ${show(other)}, should stay as on ${pcName}`);
      } else if (phoneEmpty && !r.pcOnly && !pcEmpty && isHover(r, selector)) {
        // no hover on the phone: the phone part resets, unless the hover value only stands in a PC query
        if (onPc.length && onPc.every(d => d.device === "pc-only")) continue;
        const rest = restVariable(r.variable);
        if (!onPhone.length) report(`missing on ${phoneName} (reset the hover${rest ? `, should be ${rest}` : ""})`);
        else if (rest && !onPhone.some(d => d.value === rest)) report(`${phoneName} is ${show(onPhone)}, should be ${rest} (reset the hover)`);
      } else if (phoneEmpty) {
        const same = wantPc ?? onPc.map(d => d.value);
        const other = onPhone.filter(d => !same.includes(d.value));
        if (other.length) report(`${phoneName} sets ${show(other)}, the table has no value for ${phoneName}`);
      } else if (!onPhone.length) report(`missing on ${phoneName}${wantPhone ? `, should be ${wantPhone[0]}` : ` (should be, in words: ${r.phone})`}${pcEmpty ? hint() : ""}`);
      else if (wantPhone && !matches(onPhone, wantPhone)) report(`${phoneName} is ${show(onPhone)}, should be ${wantPhone.join(" or ")}`);
    }

    // read: every row, in every property of „wirkt auf“ (else those of the base row, else any)
    const properties = r.properties.length ? r.properties : propertiesFor.get(r.variable) ?? [null];
    for (const p of properties)
      if (!readBy(r.variable, p)) list.push(`${r.where}  ${r.selectors.join(", ")} ${r.variable}: no rule reads it${p ? ` in ${p}` : ""}`);
  }
  return list;
}

// ---------- Tests ----------

test("every row of the design variable tables is read, and the CSS of app/ is found (reader check)", () => {
  // every row with `--variable` in column 2 under a head „Klasse | Variable | wirkt auf“ must be read as a table row
  for (const file of designFiles()) {
    let inTable = false, raw = 0;
    const lines = read(file).split("\n");
    for (const [nr, line] of lines.entries()) {
      if (/^\|\s*:?-{3}/.test(lines[nr + 1] ?? "")) inTable = /^\|\s*Klasse\s*\|\s*Variable\s*\|\s*wirkt auf\s*\|/.test(line);
      // a cell may name several variables; a name with „…“ stands for a group and is no row
      else if (inTable && /^\|[^|]*\|\s*`--/.test(line)) raw += line.split("|")[2].match(/`--[a-z0-9-]+`/g)?.length ?? 0;
    }
    assert.equal(tableRows(file).length, raw, `${file}: ${raw} rows in variable tables, read ${tableRows(file).length}`);
  }
  assert.ok(allRows.length > 600, `only ${allRows.length} table rows found`);
  assert.ok(rules.length > 300, `only ${rules.length} CSS rules read`);
});

// One test per design file; the message lists every difference (line, selector, variable).
for (const file of designFiles()) {
  if (!tableRows(file).length) continue;
  const list = differences(file);
  test(`the CSS of app/ matches the variable tables in ${file}`, () => {
    assert.equal(list.length, 0, `${list.length} differences in ${file}:\n  ${list.join("\n  ")}`);
  });
}

// ---------- The other way round: every variable of a value file stands in the design files ----------
// A value file holds only the tables of its design file (DESIGN.md › Variablen-Tabellen, „Wo was steht“). A variable
// set there that no table names is a design value nobody can find or check: it slipped in past the guidelines.
// Without a table row are only the names the guidelines give by a fixed rule:
//   - layout switches (DESIGN.md › Variablen-Tabellen, „Layout-Wechsel“): <block>-display, -direction …
//   - stage variables (design/player.md › Bühne: Farben, Werte, Regeln): --<class>-<property>, class from the selector
const LAYOUT_SWITCH = /-(display|direction|align|justify|columns|areas|area|rows|content-position|content-align|self-horizontal|self-vertical|position|flex|cursor|text|visibility|overflow|outer|inner(-[a-z]+)?|gap(-left|-right|-bottom)?|wrap|gutter|width|top|bottom|left|right)$/;
const STAGE_PROPERTY = ["fill-opacity", "stroke-opacity", "stop-opacity", "column-gap", "row-gap", "fill", "stroke", "line",
  "dash", "size", "weight", "opacity", "time", "stop", "glow", "style", "color"];
const NOT_IN_A_TABLE = {
  "--page-pad": "DESIGN.md › Größen: page margin read by the rules, an alias of pad-page-topic / pad-page-hub from the table Ränder",
};

// every variable a table of the design files names: `--x` in any cell (also tables indented in a list), „-y“ after a
// full name in the same cell (`--pad-page-welcome-top`, `-bottom`), bare names in a column „Variable“ (pad-card)
function namedInTables() {
  const named = new Set();
  for (const file of designFiles()) {
    const lines = read(file).split("\n").map(l => l.trim());
    let variableColumn = -1;
    lines.forEach((line, nr) => {
      if (!line.startsWith("|")) return;
      const cells = line.split("|").slice(1, -1).map(c => c.trim());
      if (/^\|\s*:?-{3}/.test(lines[nr + 1] ?? "")) variableColumn = cells.indexOf("Variable");
      for (const cell of cells) {
        let last = null;
        for (const [, name] of cell.matchAll(/`(--?[a-z][a-z0-9-]*)`/g)) {
          if (name.startsWith("--")) named.add(last = name);
          else if (last) named.add(last.replace(/-[a-z0-9]+$/, "") + name);
        }
      }
      if (variableColumn >= 0 && cells[variableColumn])
        for (const word of cells[variableColumn].split(/[\s·,()]+/)) if (/^[a-z][a-z0-9-]*$/.test(word)) named.add("--" + word);
    });
  }
  return named;
}

test("every variable a value file sets stands in a table of the design files or follows a naming rule", () => {
  const named = namedInTables();
  const classes = selector => [...selector.matchAll(/\.([a-z][a-z0-9_-]*)/gi)].map(([, c]) => c.replace(/__|--/g, "-"));
  const valueFiles = rules.filter(r => r.file.startsWith("app/css/values/"));
  const set = new Map();   // variable → { file, selectors of every rule that sets it }
  for (const r of valueFiles) for (const [property] of r.declarations) {
    if (!property.startsWith("--")) continue;
    const entry = set.get(property) ?? { file: r.file, selectors: [] };
    entry.selectors.push(...r.selectors);
    set.set(property, entry);
  }
  assert.ok(set.size > 1000, `only ${set.size} variables found in app/css/values/`);
  const loose = [...set].filter(([variable, { file, selectors }]) => !named.has(variable) && !LAYOUT_SWITCH.test(variable) &&
    !Object.hasOwn(NOT_IN_A_TABLE, variable) &&
    !(file.endsWith("/player.css") && selectors.some(s => classes(s).some(c => STAGE_PROPERTY.some(p => variable === `--${c}-${p}`)))));
  assert.deepEqual(loose.map(([v, { file }]) => `${file}: ${v}`), [], "set in a value file, but named in no design table and by no naming rule");
  const stale = Object.keys(NOT_IN_A_TABLE).filter(v => named.has(v) || !set.has(v));
  assert.deepEqual(stale, [], "NOT_IN_A_TABLE lists variables that are in a table now or no longer set: " + stale.join(", "));
});
