import { fractionExplanation, fr } from "./fraction-calculation.js";
// One example with everything. Each scene first shows its starting row, below it whatever does not matter
// right now is grey. Red = bracket, purple = denominator, green = numerator, yellow = reciprocal, blue = reducing.
const redBracket = [["red", "("], fr([["red", "1"]], [["red", "2"]]), ["red", " + "], fr([["red", "1"]], [["red", "4"]]), ["red", ")"]];
const rest = [" : ", fr("3", "8"), " − ", fr("1", "2")];

export default fractionExplanation([
  // the task
  async R => { await R.lines([["(", fr("1", "2"), " + ", fr("1", "4"), ")", ...rest]], { long: true }); R.cheer(); },
  // the bracket first: find the common denominator, then add the numerators
  async R => {
    await R.lines([
      [...redBracket, ...rest],
      ["= (", fr([["green", "2"]], [["purple", "4"]]), " + ", fr([["green", "1"]], [["purple", "4"]]), ")", ...rest],
      ["= ", fr([["green", "3"]], "4"), ...rest]
    ], { long: true });
    R.cheer();
  },
  // then divide: multiply by the reciprocal and reduce
  async R => {
    await R.lines([
      [fr("3", "4"), ["yellow", " : "], fr([["yellow", "3"]], [["yellow", "8"]]), " − ", fr("1", "2")],
      ["= ", fr("3", "4"), ["yellow", " · "], fr([["yellow", "8"]], [["yellow", "3"]]), " − ", fr("1", "2")],
      ["= ", ["blue", "2"], " − ", fr("1", "2")]
    ], { long: true });
    R.cheer();
  },
  // subtract at the end: find the common denominator, then subtract the numerators
  async R => {
    await R.lines([
      ["2 − ", fr("1", "2")],
      ["= ", fr("4", [["purple", "2"]]), " − ", fr("1", [["purple", "2"]])],
      ["= ", fr([["green", "3"]], [["dark", "2"]])]
    ], { long: true });
    R.cheer();
  },
  // the whole calculation, the result highlighted
  async R => {
    await R.lines([
      ["(", fr("1", "2"), " + ", fr("1", "4"), ")", ...rest],
      ["= ", fr("3", "4"), ...rest],
      ["= ", fr("3", "4"), " · ", fr("8", "3"), " − ", fr("1", "2")],
      ["= 2 − ", fr("1", "2")],
      ["= ", fr([["dark", "3"]], [["dark", "2"]])]
    ], { long: true });
    R.cheer();
  }
], [
  "113 17 375 307",
  "113 17 375 307",
  "113 17 375 307",
  "113 17 375 307",
  "77 -12 445 364"
]);
