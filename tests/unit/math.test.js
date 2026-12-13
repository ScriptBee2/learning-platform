import { test } from "node:test";
import assert from "node:assert/strict";
import { createMath, woerterEinsetzen } from "../../js/core/math.js";
import { createTranslator } from "../../js/core/i18n.js";

const DE = { "mathe.formel.kgv": "kgV", "mathe.formel.ggt": "ggT", "mathe.formel.komma": "{,}", "mathe.formel.geteilt": "\\mathbin{:}", "w": "geht nicht" };
const EN = { "mathe.formel.kgv": "LCM", "mathe.formel.ggt": "HCF", "mathe.formel.komma": ".", "mathe.formel.geteilt": "\\div", "w": "is impossible" };

function rendered(strings, source = "x") {
  let call = null;
  globalThis.window = { katex: { renderToString: (tex, options) => { call = { tex, options }; return ""; } } };
  createMath(createTranslator(strings)).tex(source);
  return call;
}

test("German formulas write division as a colon, a decimal comma and use kgV and ggT", () => {
  const { macros } = rendered(DE).options;
  assert.equal(macros["\\div"], "\\mathbin{:}");
  assert.equal(macros["\\komma"], "{,}");
  assert.equal(macros["\\kgV"], "\\operatorname{kgV}");
});

test("English formulas keep the division sign, a decimal point and use LCM and HCF", () => {
  const { macros } = rendered(EN).options;
  assert.equal(macros["\\div"], undefined);
  assert.equal(macros["\\komma"], ".");
  assert.equal(macros["\\kgV"], "\\operatorname{LCM}");
  assert.equal(macros["\\ggT"], "\\operatorname{HCF}");
});

test("a word in a formula comes from the language file and keeps its data-i18n key", () => {
  assert.equal(rendered(DE, "a \\div 0 \\;\\htmlData{i18n=w}{}").tex, "a \\div 0 \\;\\htmlData{i18n=w}{\\text{geht nicht}}");
  assert.equal(rendered(EN, "a \\div 0 \\;\\htmlData{i18n=w}{}").tex, "a \\div 0 \\;\\htmlData{i18n=w}{\\text{is impossible}}");
  const { trust } = rendered(DE).options;
  assert.equal(trust({ command: "\\htmlData" }), true);
  assert.equal(trust({ command: "\\href" }), false);
});

test("TeX special characters in a word are escaped", () => {
  const t = createTranslator({ "w": "50 % & {mehr}" });
  assert.equal(woerterEinsetzen("\\htmlData{i18n=w}{}", t), "\\htmlData{i18n=w}{\\text{50 \\% \\& \\{mehr\\}}}");
});

test("$…$ in text is rendered inline and $$…$$ as a display formula", () => {
  const calls = [];
  globalThis.window = { katex: { renderToString: (source, options) => { calls.push([source, options.displayMode]); return "<m>"; } } };
  assert.equal(createMath(createTranslator(EN)).html("a $x$ b $$y$$"), "a <m> b <m>");
  assert.deepEqual(calls, [["x", false], ["y", true]]);
});
