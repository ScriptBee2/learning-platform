import { fractionExplanation, fr } from "./fraction-calculation.js";
// Adding and subtracting: first the building-block picture, then real numbers.
// Purple = denominator, blue = scaling up, green = adding or subtracting the numerators.
export default fractionExplanation([
  async R => { await R.image("add"); R.cheer(); },
  // same denominator
  async R => {
    await R.lines([
      [fr("1", [["purple", "5"]]), " + ", fr("2", [["purple", "5"]])],
      ["= ", fr([["green", "1 + 2"]], "5")],
      ["= ", fr([["green", "3"]], [["dark", "5"]])]
    ]);
    R.cheer();
  },
  // different denominators: one fraction is scaled up
  async R => {
    await R.lines([
      [fr("1", [["purple", "4"]]), " + ", fr("1", [["purple", "2"]])],
      ["= ", fr("1", "4"), " + ", fr(["1", ["blue", " · 2"]], ["2", ["blue", " · 2"]])],
      ["= ", fr("1", [["purple", "4"]]), " + ", fr("2", [["purple", "4"]])],
      ["= ", fr([["green", "1 + 2"]], "4"), " = ", fr([["green", "3"]], [["dark", "4"]])]
    ], { long: true });
    R.cheer();
  },
  // finding the common denominator: both fractions are scaled up
  async R => {
    await R.lines([
      [fr("1", [["purple", "4"]]), " + ", fr("1", [["purple", "6"]])],
      ["= ", fr(["1", ["blue", " · 3"]], ["4", ["blue", " · 3"]]), " + ", fr(["1", ["blue", " · 2"]], ["6", ["blue", " · 2"]])],
      ["= ", fr("3", [["purple", "12"]]), " + ", fr("2", [["purple", "12"]])],
      ["= ", fr([["green", "3 + 2"]], "12"), " = ", fr([["green", "5"]], [["dark", "12"]])]
    ], { long: true });
    R.cheer();
  },
  // subtracting works the same way
  async R => {
    await R.lines([
      [fr("3", [["purple", "4"]]), " − ", fr("1", [["purple", "2"]])],
      ["= ", fr("3", "4"), " − ", fr(["1", ["blue", " · 2"]], ["2", ["blue", " · 2"]])],
      ["= ", fr("3", [["purple", "4"]]), " − ", fr("2", [["purple", "4"]])],
      ["= ", fr([["green", "3 − 2"]], "4"), " = ", fr([["green", "1"]], [["dark", "4"]])]
    ], { long: true });
    R.cheer();
  }
], [
  "109 2 382 312",
  "113 17 375 307",
  "99 6 401 328",
  "99 6 401 328",
  "99 6 401 328"
]);
