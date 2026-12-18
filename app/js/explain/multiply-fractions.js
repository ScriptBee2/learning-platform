import { fractionExplanation, fr } from "./fraction-calculation.js";
// Multiplying: first the building-block picture, then real numbers. Green = numerator, purple = denominator, blue = reducing.
export default fractionExplanation([
  async R => { await R.image("multiply"); R.cheer(); },
  async R => {
    await R.lines([
      [fr("2", "3"), " · ", fr("4", "5")],
      ["= ", fr([["green", "2 · 4"]], [["purple", "3 · 5"]])],
      ["= ", fr([["green", "8"]], [["purple", "15"]])]
    ]);
    R.cheer();
  },
  // whole number times fraction: the whole number as a fraction with denominator 1
  async R => {
    await R.lines([
      ["3 · ", fr("2", "5")],
      ["= ", fr([["dark", "3"]], [["dark", "1"]]), " · ", fr("2", "5")],
      ["= ", fr([["green", "3 · 2"]], [["purple", "1 · 5"]])],
      ["= ", fr([["green", "6"]], [["purple", "5"]])]
    ], { long: true });
    R.cheer();
  },
  // reduce at the end
  async R => {
    await R.lines([
      [fr("3", "4"), " · ", fr("2", "9")],
      ["= ", fr([["green", "3 · 2"]], [["purple", "4 · 9"]])],
      ["= ", fr([["green", "6"]], [["purple", "36"]])],
      ["= ", fr(["6", ["blue", " : 6"]], ["36", ["blue", " : 6"]])],
      ["= ", fr([["blue", "1"]], [["blue", "6"]])]
    ], { long: true });
    R.cheer();
  }
], [
  "72 -13 456 373",
  "113 17 375 307",
  "99 6 401 328",
  "77 -12 445 364"
]);
