import { fractionExplanation, fr } from "./fraction-calculation.js";
// Scaling up and reducing: first the building-block picture, then real numbers. Blue = the factor or divisor and the result.
export default fractionExplanation([
  async R => { await R.image("scale-up"); R.cheer(); },
  async R => {
    await R.lines([
      [fr("3", "4")],
      ["= ", fr(["3", ["blue", " · 5"]], ["4", ["blue", " · 5"]])],
      ["= ", fr([["blue", "15"]], [["blue", "20"]])]
    ]);
    R.cheer();
  },
  async R => {
    await R.lines([
      [fr("12", "18")],
      ["= ", fr(["12", ["blue", " : 6"]], ["18", ["blue", " : 6"]])],
      ["= ", fr([["blue", "2"]], [["blue", "3"]])]
    ]);
    R.cheer();
  }
], [
  "113 21 375 307",
  "113 17 375 307",
  "113 17 375 307"
]);
