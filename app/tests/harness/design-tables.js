// Reader of the design variable tables (DESIGN.md and design/) and of the CSS of app/, shared by
// design/design-values.test.js (CSS as text) and cross-page/design-computed.test.js (values in the browser).
import { readFileSync, readdirSync } from "node:fs";

export const ROOT = new URL("../../../", import.meta.url);
export const read = file => readFileSync(new URL(file, ROOT), "utf8");

export function cssFiles(folder) {
  const out = [];
  for (const entry of readdirSync(new URL(folder, ROOT), { withFileTypes: true })) {
    const file = `${folder}/${entry.name}`;
    if (entry.isDirectory()) { if (entry.name !== "katex") out.push(...cssFiles(file)); }
    else if (entry.name.endsWith(".css")) out.push(file);
  }
  return out;
}

// ---------- Reading CSS: rules with selectors, declarations and the media/container queries around them ----------

// splits at a character, but not inside brackets or quotes
export function split(text, char) {
  const parts = [];
  let depth = 0, quote = null, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (c === char && depth === 0) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  parts.push(text.slice(start));
  return parts.map(t => t.trim()).filter(Boolean);
}

// end of the block that starts at text[i] === "{"
export function blockEnd(text, i) {
  let depth = 0, quote = null;
  for (; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  throw new Error("CSS: block without end");
}

export function parse(text, file, queries = [], rules = []) {
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf("{", i);
    if (open < 0) break;
    let prelude = text.slice(i, open).trim();
    // statements without a block before it (@import …;) are skipped
    if (prelude.includes(";")) prelude = prelude.slice(prelude.lastIndexOf(";") + 1).trim();
    const close = blockEnd(text, open);
    const inner = text.slice(open + 1, close);
    if (/^@(media|container|supports|layer)\b/.test(prelude)) parse(inner, file, [...queries, prelude.replace(/\s+/g, " ")].filter(q => !q.startsWith("@layer")), rules);
    else if (!prelude.startsWith("@")) {
      const declarations = split(inner, ";").map(d => {
        const p = d.indexOf(":");
        return [d.slice(0, p).trim(), d.slice(p + 1).trim()];
      }).filter(([property]) => property);
      rules.push({ file, queries, selectors: split(prelude, ",").map(normSelector), declarations });
    }
    i = close + 1;
  }
  return rules;
}

export const normSelector = s => s.replace(/\s+/g, " ").replace(/\s*([>+~])\s*/g, " $1 ").trim();

export const CSS_FILES = [...cssFiles("app/css"), ...cssFiles("app/lib")];
export const rules = CSS_FILES.flatMap(file => parse(read(file).replace(/\/\*[\s\S]*?\*\//g, ""), file));

// device of a rule from its queries
export const PHONE = "(max-width: 600px)";
// "pc": no query; "pc-only": only on the PC (not phone, from 601 px, only with a mouse); "phone"; "other": other limits, containers
export function device(queries, narrowQuery) {
  if (queries.length === 0) return "pc";
  const q = queries.join(" and ");
  if (queries.some(x => x.startsWith("@container"))) return "other";
  if (narrowQuery ? q === narrowQuery : q === "@media " + PHONE) return "phone";
  if (q === "@media not " + PHONE || q === "@media (min-width: 601px)" || q === "@media (hover: hover)") return "pc-only";
  return "other";
}
export const setOnPc = d => d === "pc" || d === "pc-only";

// the player's own limit (column „schmal“)
export const PLAYER_NARROW = "@media (max-width: 860px) and (orientation: portrait), (max-width: 560px)";

// ---------- Reading the design tables ----------

export const designFiles = () => ["DESIGN.md", ...readdirSync(new URL("design", ROOT)).filter(n => n.endsWith(".md")).sort().map(n => "design/" + n)];

// a table head | Klasse | Variable | wirkt auf | … | → its columns, or null for other tables
export function tableHead(cells) {
  if (cells[0] !== "Klasse" || cells[1] !== "Variable" || cells[2] !== "wirkt auf") return null;
  return cells;
}

// Rows | `.class` | `--variable` | wirkt auf | PC | Handy | …; the column names come from the last table head before
// (a variable table may go on after a paragraph without a new head; another table ends it).
export function tableRows(file) {
  const out = [];
  let columns = null;
  const lines = read(file).split("\n");
  lines.forEach((line, nr) => {
    if (!line.startsWith("|")) return;
    const cells = line.split("|").slice(1, -1).map(c => c.trim());
    // every table head (the line before |---|) starts a new table; only variable tables are read
    if (/^\|\s*:?-{3}/.test(lines[nr + 1] ?? "")) { columns = tableHead(cells); return; }
    if (/^\|\s*:?-{3}/.test(line)) return;
    if (!columns || cells.length !== columns.length || !/^`--[a-z]/.test(cells[1])) return;
    const single = columns[3] === "Wert";   // one value for every device
    const [selector, variableCell, affectsCell, pcCell] = cells;
    const phoneCell = single ? "wie PC" : cells[4];
    const phoneOnly = /\(Handy\)/.test(selector), pcOnly = /\(PC\)/.test(selector);
    const selectors = [...selector.matchAll(/`([^`]+)`/g)].flatMap(([, s]) => split(s, ",")).map(normSelector);
    // several variables in one cell („`--a`, `--b`“ or „`--a` · `--b`“): one row each; „wirkt auf“ and the values are
    // shared out the same way when they have as many parts, else every variable gets the whole cell
    const variables = [...variableCell.matchAll(/`(--[a-z0-9-]+)`/g)].map(([, v]) => v);
    const share = (cell, i) => {
      if (variables.length === 1) return cell;
      const parts = cell.includes(" · ") ? cell.split(" · ") : split(cell, ",");
      return parts.length === variables.length ? parts[i].trim() : cell;
    };
    variables.forEach((variable, i) => out.push({
      where: `${file}:${nr + 1}`, selectors, phoneOnly, pcOnly, selector, affects: share(affectsCell, i),
      variable, properties: propertiesOf(share(affectsCell, i)),
      pc: share(pcCell, i), phone: /^wie (PC|breit)\b/.test(phoneCell) ? phoneCell : share(phoneCell, i), player: /^breit/.test(columns[3]),
    }));
  });
  return out;
}

// „wirkt auf“ → CSS properties: „width und height“, „background bei :hover“, „Schild: padding, border-radius, …“,
// „font-size (Gewicht 800)“. A word (at the start, after „und“ or a comma) counts if the CSS uses it somewhere as a
// property; the first one also if it has a hyphen (mask-image). Without a property („Farbe des Umrisses“) → none.
let cssProperties;
export function propertiesOf(affects) {
  cssProperties ??= new Set([...rules.flatMap(r => r.declarations.map(([p]) => p)).filter(p => !p.startsWith("--")), "rotate", "translate", "scale"]);
  const front = affects.split("(")[0].replace(/^[A-ZÄÖÜ][^:]*:\s*/, "");
  const words = front.split(/\s+und\s+|,\s*/).map((t, i) => {
    const word = /^-?[a-z][a-z-]*(?=\s|$)/.exec(t.trim())?.[0];
    return word && (cssProperties.has(word) || (i === 0 && word.includes("-"))) ? word : null;
  }).filter(Boolean);
  // else a property in `…`: „letzter Eintrag der `filter`-Liste“
  return words.length ? words : [...front.matchAll(/`([a-z-]+)`/g)].map(([, w]) => w).filter(w => cssProperties.has(w));
}

// value of the table → CSS (list of possible spellings), or null if it is given in words
export const ACCENT_BORDER = "color-mix(in srgb, var(--accent-text) 40%, transparent)";
export function targetValues(cell) {
  let w = cell.trim();
  // explanation in brackets at the end: „… (Zipfel)“, „(bis 1100 px: …)“
  for (let before; before !== w;) { before = w; w = w.replace(/\s+\((?:[^()]|\([^()]*\))*\)$/, "").trim(); }
  w = w.replace(/`(--[a-z0-9-]+)`/g, "var($1)");
  // spacing tables name variables without dashes (`gap-image`): a name the CSS sets as --name is that variable
  w = w.replace(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g, (whole, name) => (cssVariables.has("--" + name) ? `var(--${name})` : whole));
  // „Akzent 30 %“, „Akzent 30 % auf `--paper`“, „`--success` 10 %“, „… 30 % auf transparent“
  const mix = /(Akzent|var\(--[a-z0-9-]+\)) (\d+) %(?: auf (var\(--[a-z0-9-]+\)|transparent))?/;
  const second = [];
  w = w.replace(mix, (_, colour, share, on) => {
    const c = colour === "Akzent" ? "var(--accent)" : colour;
    // without „auf …“: light accent areas on --surface or --paper, everything else on transparent
    if (!on) {
      if (colour === "Akzent") { second.push(`color-mix(in srgb, ${c} ${share}%, var(--paper))`); on = "var(--surface)"; }
      else on = "transparent";
    }
    return `color-mix(in srgb, ${c} ${share}%, ${on})`;
  });
  w = w.replace(/Akzent-Rand/g, ACCENT_BORDER);
  const withoutText = w.replace(/"[^"]*"|'[^']*'/g, "").replace(/currentColor/g, "");
  if (!w || /[A-ZÄÖÜäöüß→·−×…;]|\b(wie|bis|nur|auf|und|oder|aus|erbt)\b/.test(withoutText)) return null;
  return [w, ...second.map(z => w.replace(/color-mix\(in srgb, var\(--accent\) \d+%, var\(--surface\)\)/, z))].map(normValue);
}

// spelling only: spaces, and 0px = 0
export const normValue = w => w.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/\s*,\s*/g, ", ")
  .replace(/(^|[\s(,])0px\b/g, "$10").trim();

// every custom property the CSS sets somewhere, and the literal colours of :root in theme.css (#000 = var(--black))
export const cssVariables = new Set(rules.flatMap(r => r.declarations.map(([p]) => p)).filter(p => p.startsWith("--")));
export const rootLiterals = Object.fromEntries(rules.filter(r => r.file === "app/css/theme.css" && r.selectors.includes(":root"))
  .flatMap(r => r.declarations).filter(([p, v]) => p.startsWith("--") && /^#[0-9a-f]{3,8}$/i.test(v)).map(([p, v]) => [`var(${p})`, v.toLowerCase()]));
// a value of the CSS as the table may write it: itself, or the literal colour behind a theme variable
export const spellings = value => [value, rootLiterals[value]].filter(Boolean);
export const matches = (found, wanted) => found.some(d => spellings(d.value).some(v => wanted.includes(v) || wanted.includes(v.toUpperCase())));

