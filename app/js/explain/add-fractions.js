import { brickExplanation } from "./bricks.js";
import { fr } from "./katex-lines.js";
import { BRICKS, by, paint, ruleCardScene } from "./fraction-calculation.js";
// Adding and subtracting. Overview: the building-block picture of the rule card (add.svg): same denominator (yellow),
// the numerators (red) are stacked, the denominator stays. Then one task, 1/4 + 1/6, one action per step: the common
// denominator 12 (purple) of the denominators 4 and 6 (yellow), scaling up both fractions (each fraction as a whole
// green, the factor blue), adding the numerators (red) while the denominator 12 (yellow) stays; then all steps
// together in one piece. Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): on
// top the task, grey but the part of the step; in the middle that part worked out; below the result; the last scene
// ends in the box.
const red = paint("red"), yellow = paint("yellow"), green = paint("green");
const scaled = (number, op) => by("green", number, op);
const SHEET = { pc: { bricks: BRICKS.pc }, phone: { bricks: BRICKS.phone } };

export default brickExplanation([
  // overview: same denominator, the numerators added
  ruleCardScene("add"),
  // the common denominator: the multiples of 6
  async ({ board, cheer }) => {
    board({
      top: [fr("1", yellow("4")), " + ", fr("1", yellow("6"))],
      lines: [
        ["6,\\ ", ["purple", "12"], ",\\ 18,\\ \\ldots"],
        ["6 : ", ["yellow", "4"], "=", "1{,}5"],
        [["purple", "12"], " : ", ["yellow", "4"], "=", "3 ✓"]
      ],
      result: [["purple", "12"]]
    }, { grey: true });
    cheer();
  },
  // scale up both fractions to 12
  async ({ board, cheer }) => {
    board({
      top: [fr(green("1"), green("4")), " + ", fr(green("1"), green("6"))],
      lines: [
        [fr(scaled("1", " · 3"), scaled("4", " · 3")), "=", fr(green("3"), green("12"))],
        [fr(scaled("1", " · 2"), scaled("6", " · 2")), "=", fr(green("2"), green("12"))]
      ],
      result: [fr(green("3"), green("12")), " + ", fr(green("2"), green("12"))]
    }, { grey: true });
    cheer();
  },
  // add the numerators, the denominator stays
  async ({ board, cheer }) => {
    board({
      top: [fr(red("3"), yellow("12")), ["red", " + "], fr(red("2"), yellow("12"))],
      lines: [[["red", "3 + 2"], "=", ["red", "5"]]],
      result: [fr(red("5"), yellow("12"))]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [fr("1", yellow("4")), " + ", fr("1", yellow("6"))],
      lines: [
        ["= ", fr(["1", ["blue", " · 3"]], ["4", ["blue", " · 3"]]), " + ", fr(["1", ["blue", " · 2"]], ["6", ["blue", " · 2"]])],
        ["= ", fr(red("3"), "12"), ["red", " + "], fr(red("2"), "12")]
      ],
      final: [fr("5", "12")]
    });
    cheer();
  }
], { accent: "green", ...SHEET });
