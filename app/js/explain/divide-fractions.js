import { fractionExplanation, fr } from "./fraction-calculation.js";
// Dividing: first the building-block picture, then real numbers. Yellow = reciprocal, green = numerator, purple = denominator, blue = reducing.
export default fractionExplanation([
  async R => { await R.image("divide"); R.cheer(); },
  // the reciprocal: numerator and denominator swapped
  async R => {
    await R.lines([
      [fr("3", "8"), "  →  ", fr([["yellow", "8"]], [["yellow", "3"]])],
      ["4 = ", fr("4", "1"), "  →  ", fr([["yellow", "1"]], [["yellow", "4"]])]
    ], { keep: [0, 1] });
    R.cheer();
  },
  async R => {
    await R.lines([
      [fr("3", "4"), ["yellow", " : "], fr([["yellow", "3"]], [["yellow", "8"]])],
      ["= ", fr("3", "4"), ["yellow", " · "], fr([["yellow", "8"]], [["yellow", "3"]])],
      ["= ", fr([["green", "24"]], [["purple", "12"]])],
      ["= ", ["blue", "2"]]
    ], { long: true });
    R.cheer();
  },
  // by a whole number
  async R => {
    await R.lines([
      [fr("2", "3"), ["yellow", " : 4"]],
      ["= ", fr("2", "3"), ["yellow", " · "], fr([["yellow", "1"]], [["yellow", "4"]])],
      ["= ", fr([["green", "2"]], [["purple", "12"]])],
      ["= ", fr([["blue", "1"]], [["blue", "6"]])]
    ], { long: true });
    R.cheer();
  }
], [
  "61 -22 478 391",
  "113 17 375 307",
  "108 6 384 314",
  "99 6 401 328"
]);
