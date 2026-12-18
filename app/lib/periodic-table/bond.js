// Bond logic after the octet rule (main groups only): which bond forms, formula and name.
// Texts only via t(libKey, params); name(symbol) gives the element name. Lists (molecules, anions) come from the data.
import { isMainGroup } from "./periodic-table.js";

const SUB_DIGITS = "₀₁₂₃₄₅₆₇₈₉";
const SUP_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

// Unicode subscript for a count in a formula (1 is not written)
const subscript = n => n === 1 ? "" : String(n).split("").map(d => SUB_DIGITS[d]).join("");
// Unicode charge: 1 → "⁺", 2 → "²⁺", -3 → "³⁻"
export const charge = (n, sign) => n === 0 ? ""
  : (n === 1 ? "" : String(n).split("").map(d => SUP_DIGITS[d]).join("")) + (sign > 0 ? "⁺" : "⁻");

// Outer electrons (He has 2)
export const valence = element => element.number === 2 ? 2 : element.group <= 2 ? element.group : element.group - 10;
export const isMetal = element => ["alkali", "alkalineEarth", "metal"].includes(element.category);
// Electron-pair bonds needed to reach the octet (H: 1)
export const bondsNeeded = element => element.symbol === "H" ? 1
  : valence(element) <= 4 ? valence(element) : 8 - valence(element);
// Electrons a non-metal takes in an ionic bond (H: 1)
export const electronsTaken = element => element.symbol === "H" ? 1 : 8 - valence(element);

const gcd = (a, b) => b ? gcd(b, a % b) : a;

// elements: one or two picked elements. Returns the plan; kind "none" means the film does not start (reason = stop key).
export function planBond(elements, { molecules, anions, t, name }) {
  const moleculeName = formula => {
    const molecule = molecules.find(m => m.formula === formula);
    return molecule ? t(`film.mol.${molecule.id}`) : "";
  };
  const stop = (reason, params) => ({
    kind: "none", reason, elements,
    title: t(`film.stop.${reason}.title`, params),
    text: t(`film.stop.${reason}.text`, params),
  });

  const subGroup = elements.find(e => !isMainGroup(e));
  if (subGroup) return stop("sub", { el: name(subGroup.symbol) });
  const noble = elements.find(e => e.category === "nobleGas");
  if (noble) return stop("noble", { el: name(noble.symbol), n: valence(noble) });

  if (elements.length === 1) {
    const [e] = elements;
    if (isMetal(e)) {
      return { kind: "metallic", elements: [e], counts: [1], central: null, order: 0,
        formula: e.symbol, name: t("film.metal.name-one", { el: name(e.symbol) }) };
    }
    if (bondsNeeded(e) > 3) return stop("lattice", { el: name(e.symbol) });
    const formula = e.symbol + "₂";
    return { kind: "covalent", elements: [e], counts: [2], central: null, order: bondsNeeded(e),
      formula, name: moleculeName(formula) };
  }

  const [a, b] = elements;
  if (isMetal(a) && isMetal(b)) {
    return { kind: "metallic", elements: [a, b], counts: [1, 1], central: null, order: 0,
      formula: `${a.symbol} + ${b.symbol}`, name: t("film.metal.name-two") };
  }
  if (isMetal(a) || isMetal(b)) {
    const metal = isMetal(a) ? a : b, nonmetal = metal === a ? b : a;
    const given = valence(metal), taken = electronsTaken(nonmetal), lcm = given * taken / gcd(given, taken);
    const metalCount = lcm / given, nonmetalCount = lcm / taken;
    return {
      kind: "ionic", elements: [metal, nonmetal], counts: [metalCount, nonmetalCount], central: null, order: 0,
      metal, nonmetal,
      formula: metal.symbol + subscript(metalCount) + nonmetal.symbol + subscript(nonmetalCount),
      name: anions.includes(nonmetal.symbol)
        ? t("film.salt-name", { metal: name(metal.symbol), anion: t(`film.anion.${nonmetal.symbol}`) })
        : "",
    };
  }

  const bondsA = bondsNeeded(a), bondsB = bondsNeeded(b);
  if (bondsA === bondsB) {
    if (bondsA > 3) return stop("lattice2", {});
    const [first, second] = a.en <= b.en ? [a, b] : [b, a];
    const formula = first.symbol + second.symbol;
    return { kind: "covalent", elements: [first, second], counts: [1, 1], central: null, order: bondsA,
      formula, name: moleculeName(formula) };
  }
  const central = bondsA > bondsB ? a : b, outer = central === a ? b : a;
  const centralBonds = bondsNeeded(central), outerBonds = bondsNeeded(outer);
  if (centralBonds % outerBonds) {
    return stop("ratio", { a: name(central.symbol), na: centralBonds, b: name(outer.symbol), nb: outerBonds });
  }
  const n = centralBonds / outerBonds;
  const formula = outer.symbol === "H" && central.group >= 16
    ? "H" + subscript(n) + central.symbol
    : central.symbol + outer.symbol + subscript(n);
  return { kind: "covalent", elements: [central, outer], counts: [1, n], central, order: outerBonds,
    formula, name: moleculeName(formula) };
}

// Kind of bond and its label (pill under the result)
export function bondKind(plan, t) {
  if (plan.kind === "ionic") return { kind: plan.kind, label: t("film.type.ion") };
  if (plan.kind === "metallic") return { kind: plan.kind, label: t("film.type.metal") };
  if (plan.kind !== "covalent") return { kind: plan.kind, label: "" };
  const [a, b] = plan.elements.length === 1 ? [plan.elements[0], plan.elements[0]] : plan.elements;
  const polarity = Math.abs(a.en - b.en) < 0.4 ? "film.type.nonpolar" : "film.type.polar";
  return { kind: plan.kind, label: `${t("film.type.cov")} · ${t(polarity)}` };
}
