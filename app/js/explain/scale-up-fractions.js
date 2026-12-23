import { brickExplanation } from "./bricks.js";
import { fr } from "./katex-lines.js";
import { BRICKS, by, paint, ruleCardScene } from "./fraction-calculation.js";
// Scaling up and reducing. Overview: the picture of the rule card (scale-up.svg) as it is. Then one task, 4/6 = ?/9: 9 is no multiple of 6, so 4/6 is
// first reduced by 2 to 2/3, then 2/3 is scaled up by 3 to 6/9. The fraction as a whole is green, the number that
// numerator and denominator are divided or multiplied by is blue. Every scene in the layout of the solution stage
// (S.board, sceneLines in katex-lines.js): on top the task, grey but the part of the step (scaling up works on the
// whole rest of the task, 2/3 = ?/9, so nothing is grey there); in the middle that part worked out; below the result;
// the last scene (both steps in one piece) ends in the box.
const green = paint("green");
const SHEET = { pc: { bricks: BRICKS.pc }, phone: { bricks: BRICKS.phone } };

export default brickExplanation([
  // overview: numerator and denominator times 2
  ruleCardScene("scale-up"),
  // reduce by 2: the denominator 3 goes into 9
  async ({ board, cheer }) => {
    board({
      top: [fr(green("4"), green("6")), " = ", fr("?", "9")],
      lines: [[fr(by("green", "4", " : 2"), by("green", "6", " : 2")), "=", fr(green("2"), green("3"))]],
      result: [fr(green("2"), green("3"))]
    }, { grey: true });
    cheer();
  },
  // scale up by 3: from 3 to 9; above only 2/3 coloured, the target ?/9 grey; below the scaled-up fraction 6/9
  async ({ board, cheer }) => {
    board({
      top: [fr(green("2"), green("3")), " = ", fr("?", "9")],
      lines: [[fr(by("green", "2", " · 3"), by("green", "3", " · 3")), "=", fr(green("6"), green("9"))]],
      result: [fr(green("6"), green("9"))]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [fr("4", "6"), " = ", fr("?", "9")],
      lines: [
        [fr("4", "6"), "=", fr(["4", ["blue", " : 2"]], ["6", ["blue", " : 2"]])],
        ["= ", fr("2", "3")],
        ["= ", fr(["2", ["blue", " · 3"]], ["3", ["blue", " · 3"]])],
        ["= ", fr("6", "9")]
      ],
      final: [fr("4", "6"), " = ", fr("6", "9")]
    });
    cheer();
  }
], { accent: "green", ...SHEET });
