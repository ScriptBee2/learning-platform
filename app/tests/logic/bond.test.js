// Level A: which bond forms (app/lib/periodic-table/bond.js, planBond). The expected formulas are worked out by hand
// with the octet rule, not taken from the code: a wrong formula in the film is a chemistry mistake in front of students.
// Elements, molecules and anions come from the data; t and name give back the key, so names can be checked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readJson } from "../harness/app.js";
import { planBond } from "../../lib/periodic-table/bond.js";

const raw = readJson("data/chemistry/elements.json").elements;
const element = symbol => ({ symbol, ...raw[symbol] });
const { molecules, anions } = readJson("data/content/chemistry/sec-2/periodic-table/bond.json");
const t = key => key;
const name = symbol => symbol;
const plan = (...symbols) => planBond(symbols.map(element), { molecules, anions, t, name });

test("a metal and a non-metal form an ionic bond; the counts balance the charges", () => {
  // Na gives 1 electron, Cl takes 1 → NaCl; Mg gives 2, O takes 2 → MgO;
  // Mg gives 2, Cl takes 1 → MgCl₂; Al gives 3, O takes 2 → 6 electrons: Al₂O₃
  for (const [a, b, formula, counts] of [["Na", "Cl", "NaCl", [1, 1]], ["Mg", "O", "MgO", [1, 1]], ["Mg", "Cl", "MgCl₂", [1, 2]], ["Al", "O", "Al₂O₃", [2, 3]]]) {
    const result = plan(a, b);
    assert.equal(result.kind, "ionic", `${a} + ${b}`);
    assert.equal(result.formula, formula, `${a} + ${b}`);
    assert.deepEqual(result.counts, counts, `${a} + ${b}`);
  }
});

test("the order in which the elements are picked does not change an ionic formula", () => {
  assert.equal(plan("Cl", "Mg").formula, "MgCl₂");
});

test("two non-metals share electron pairs; the atom with more bonds is the centre", () => {
  // O needs 2 bonds, H 1 → H₂O around O; N needs 3 → NH₃ around N; C needs 4, O 2 → CO₂ around C
  for (const [a, b, formula, central] of [["H", "O", "H₂O", "O"], ["N", "H", "NH₃", "N"], ["C", "O", "CO₂", "C"]]) {
    const result = plan(a, b);
    assert.equal(result.kind, "covalent", `${a} + ${b}`);
    assert.equal(result.formula, formula, `${a} + ${b}`);
    assert.equal(result.central?.symbol, central, `${a} + ${b}`);
  }
});

test("one non-metal alone forms a molecule of two atoms with as many bonds as it needs", () => {
  // Cl: 7 outer electrons → single bond; O: 6 → double bond; N: 5 → triple bond
  for (const [symbol, formula, order] of [["Cl", "Cl₂", 1], ["O", "O₂", 2], ["N", "N₂", 3]]) {
    const result = plan(symbol);
    assert.equal(result.formula, formula, symbol);
    assert.equal(result.order, order, symbol);
  }
});

test("a molecule listed in the data gets its name", () => {
  const water = molecules.find(molecule => molecule.formula === "H₂O");
  assert.ok(water, "water is not in bond.json: test checks nothing");
  assert.equal(plan("H", "O").name, `film.mol.${water.id}`);
});

test("two metals form a metallic bond", () => {
  assert.equal(plan("Na", "K").kind, "metallic");
});

test("a noble gas or a transition metal starts no film and says why", () => {
  assert.deepEqual([plan("Ne", "Cl").kind, plan("Ne", "Cl").reason], ["none", "noble"]);
  assert.deepEqual([plan("Fe", "O").kind, plan("Fe", "O").reason], ["none", "sub"]);
});
