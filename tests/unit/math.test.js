import { test } from "node:test";
import assert from "node:assert/strict";
import { createMath } from "../../js/core/math.js";

function renderedMacros(lang) {
  let macros = null;
  globalThis.window = { katex: { renderToString: (_, options) => { macros = options.macros; return ""; } } };
  createMath(lang).tex("x");
  return macros;
}

test("German formulas write division as a colon and use kgV and ggT", () => {
  const macros = renderedMacros("de");
  assert.equal(macros["\\div"], "\\mathbin{:}");
  assert.equal(macros["\\kgV"], "\\operatorname{kgV}");
});

test("English formulas keep the division sign and use LCM and HCF", () => {
  const macros = renderedMacros("en");
  assert.equal(macros["\\div"], undefined);
  assert.equal(macros["\\kgV"], "\\operatorname{LCM}");
  assert.equal(macros["\\ggT"], "\\operatorname{HCF}");
});

test("$…$ in text is rendered inline and $$…$$ as a display formula", () => {
  const calls = [];
  globalThis.window = { katex: { renderToString: (source, options) => { calls.push([source, options.displayMode]); return "<m>"; } } };
  assert.equal(createMath("en").html("a $x$ b $$y$$"), "a <m> b <m>");
  assert.deepEqual(calls, [["x", false], ["y", true]]);
});
