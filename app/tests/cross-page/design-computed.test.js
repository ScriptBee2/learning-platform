// Level C, in the browser: the values of the design variable tables (DESIGN.md and design/) as the browser computes
// them on the real pages, on the PC and on the phone. design/design-values.test.js reads the CSS as text; this test
// sees what the cascade makes of it: a later rule that overrides, a media query that does not apply, a CSS file that is
// not loaded. For every table row with a fixed value whose selector meets a visible element in one of the views
// (harness/views.js), the computed value of the variable must be the value of the table.
// - An element that several rows meet (e.g. .btn and .btn--primary) may have the value of any of them.
// - Values are compared after var() is resolved on the element itself (so `--accent` is the one of the element).
// - Rows whose selector meets no element in any view are only reported (coverage), not failed.
// - Variables that JS sets while the page runs (DESIGN.md, "Grundsätze": `--accent` via `setAccent`, `--fs`, `--heat`, `--expl-image-width`) are left out.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp } from "../harness/app.js";
import { VIEWS, DEVICES, openView } from "../harness/views.js";
import { designFiles, tableRows, targetValues } from "../harness/design-tables.js";

const SET_BY_JS = ["--accent", "--accent-text", "--fs", "--heat", "--expl-image-width"];
// states a static view cannot show (hover, focus, pseudo-elements) are not looked for
const UNREACHABLE = /:hover|:focus|:active|::/;

// Values of one cell: the value, or several when the cell names conditions the views may meet („Hauptgruppen“: …,
// 601–900 px: …, (niedrig …)); null when a part is given in words (then the row is not checked)
const LABEL = /^(?:„[^“]*“[^:]*|\d+–\d+ px):\s*/;
function cellValues(cell, pc) {
  const values = [];
  for (let part of cell.trim().split(/\s*[;·]\s*/)) {
    part = part.replace(LABEL, "");
    const low = part.match(/\(niedrig ([^()]*)\)/);
    if (low) {
      const v = targetValues(low[1]);
      if (!v) return null;
      values.push(...v);
      part = part.replace(low[0], "").trim();
    }
    if (/„[^“]*“[^()]*:/.test(part)) return null;   // a condition inside a bracket, e.g. („Hauptgruppen“: overflow-x hidden)
    if (/^wie (PC|breit)\b/.test(part)) {
      if (!pc) return null;
      values.push(...pc);
      continue;
    }
    const v = targetValues(part);
    if (!v) return null;
    values.push(...v);
  }
  return values.length ? values : null;
}
const empty = cell => cell === "–" || cell.startsWith("– ");

// every checkable row as { id, selector, variable, wanted: { PC: [...], phone: [...] } }
// "–" in the phone column: no value of its own on the phone, so the PC value goes on (one row among others that may
// meet the element; e.g. .overlay:has(> .learn-window) stays at the top on the phone too)
const CHECKS = designFiles().flatMap(tableRows).filter(r => !SET_BY_JS.includes(r.variable)).flatMap(r => {
  const pc = empty(r.pc) || r.phoneOnly ? null : cellValues(r.pc, null);
  // hover is reset on the phone (no hover there): its "–" does not carry the PC value on
  const hover = /-hover$/.test(r.variable) || /hover/i.test(r.affects);
  const phone = r.pcOnly ? null : empty(r.phone) ? (hover ? null : pc) : cellValues(r.phone, pc);
  if (!pc && !phone) return [];
  return r.selectors.filter(s => !UNREACHABLE.test(s))
    .map(selector => ({ id: `${r.where} ${selector} ${r.variable}`, selector, variable: r.variable, property: r.properties[0] ?? null, wanted: { PC: pc, phone } }));
});

// in the page: for every element the checks meet, the computed value of the variable against the wanted values
const MEASURE = `(checks, device) => {
  const norm = v => v.replace(/\\s+/g, " ").replace(/\\(\\s+/g, "(").replace(/\\s+\\)/g, ")").replace(/\\s*,\\s*/g, ", ")
    .replace(/(^|[\\s(,])0px\\b/g, "$10").trim().toLowerCase();
  const VOID = /^(img|input|br|hr|meta|link|area|base|col|embed|source|track|wbr)$/i;
  // resolves a value on the element: through a probe inside it, so var() and inheritance are those of the element
  const resolve = (el, value, property) => {
    const host = VOID.test(el.tagName) ? el.parentElement : el;
    const probe = host instanceof SVGElement ? document.createElementNS("http://www.w3.org/2000/svg", "g") : document.createElement("span");
    probe.style.setProperty("--design-probe", value);
    host.append(probe);
    const style = getComputedStyle(probe);
    const tokens = norm(style.getPropertyValue("--design-probe"));
    let used = null;
    if (property && CSS.supports(property, "inherit")) {
      probe.style.setProperty(property, "var(--design-probe)");
      used = norm(getComputedStyle(probe).getPropertyValue(property));
    }
    probe.remove();
    return { tokens, used };
  };
  const met = new Set(), wrong = [];
  const byElement = new Map();
  for (const check of checks) {
    const wanted = check.wanted[device];
    let elements;
    try { elements = [...document.querySelectorAll(check.selector)]; } catch { continue; }
    elements = elements.filter(el => el === document.documentElement || el.checkVisibility({ visibilityProperty: true })).slice(0, 3);
    if (!elements.length) continue;
    met.add(check.id);
    if (!wanted) continue;
    for (const el of elements) {
      const key = check.variable;
      if (!byElement.has(el)) byElement.set(el, new Map());
      const list = byElement.get(el).get(key) ?? [];
      list.push({ ...check, wanted });
      byElement.get(el).set(key, list);
    }
  }
  for (const [el, variables] of byElement) for (const [variable, rows] of variables) {
    const raw = getComputedStyle(el).getPropertyValue(variable);
    // at :root an empty value means the page does not load the CSS of that building block (it does not use it)
    if (el === document.documentElement && raw.trim() === "") continue;
    const property = rows.find(r => r.property)?.property ?? null;
    const actual = resolve(el, "var(" + variable + ")", property);
    // what the property shows for a value it cannot take: a match there proves nothing
    const invalid = resolve(el, "not-a-css-value-at-all", property).used;
    const fits = rows.some(r => r.wanted.some(w => {
      const want = resolve(el, w, property);
      return norm(raw) === norm(w) || want.tokens === actual.tokens ||
        (want.used !== null && want.used !== "" && want.used !== invalid && want.used === actual.used);
    }));
    if (!fits) wrong.push(rows[0].id + ": is \\"" + norm(raw) + "\\" (" + actual.tokens + "), should be " + rows.map(r => r.wanted.join(" or ")).join(" or "));
  }
  return { met: [...met], wrong: [...new Set(wrong)] };
}`;

let app;
const met = new Set();
before(async () => { app = await startApp(); });
after(() => app?.close());

for (const deviceSpec of DEVICES) {
  for (const view of VIEWS) {
    test(`${view[0]} on the ${deviceSpec[0]}: every design table value the view shows is the computed value`, async () => {
      await openView(app, view, deviceSpec);
      try {
        const result = await app.page.evaluate(`(${MEASURE})(${JSON.stringify(CHECKS)}, ${JSON.stringify(deviceSpec[0])})`);
        result.met.forEach(id => met.add(id));
        assert.deepEqual(result.wrong, []);
      } finally {
        await app.page.viewport();
      }
    });
  }
}

// only a report: rows of the tables that no view shows (a state, a page or a dialog the views do not open)
test("coverage of the design tables by the views (report only)", t => {
  assert.ok(CHECKS.length > 300, `only ${CHECKS.length} rows to check: the table reader misses something`);
  const unseen = CHECKS.map(c => c.id).filter(id => !met.has(id));
  t.diagnostic(`${CHECKS.length - unseen.length} of ${CHECKS.length} table rows met in a view; not met:\n${unseen.join("\n")}`);
});
