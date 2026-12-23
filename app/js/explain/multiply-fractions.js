import { brickExplanation } from "./bricks.js";
import { fr } from "./katex-lines.js";
import { BRICKS, by, paint, ruleCardScene } from "./fraction-calculation.js";
// Multiplying. Overview: the building-block picture of the rule card (multiply.svg): numerator times numerator (red),
// denominator times denominator (yellow). Then one task, 3/4 · 2/9, one action per step: multiplying, reducing (the
// fraction as a whole green, the number it is divided by blue); then all steps together in one piece. Every scene in the layout of the solution stage (S.board,
// sceneLines in katex-lines.js): on top the task, grey but the part of the step; in the middle that part worked out;
// below the result; the last scene ends in the box.
const red = paint("red"), yellow = paint("yellow"), green = paint("green");
const SHEET = { pc: { bricks: BRICKS.pc }, phone: { bricks: BRICKS.phone } };

export default brickExplanation([
  // overview: numerator times numerator, denominator times denominator
  ruleCardScene("multiply"),
  // multiply
  async ({ board, cheer }) => {
    board({
      top: [fr(red("3"), yellow("4")), " · ", fr(red("2"), yellow("9"))],
      lines: [[fr(red("3 · 2"), yellow("4 · 9")), "=", fr(red("6"), yellow("36"))]],
      result: [fr(red("6"), yellow("36"))]
    }, { grey: true });
    cheer();
  },
  // reduce by 6
  async ({ board, cheer }) => {
    board({
      top: [fr(green("6"), green("36"))],
      lines: [[fr(by("green", "6", " : 6"), by("green", "36", " : 6")), "=", fr(green("1"), green("6"))]],
      result: [fr(green("1"), green("6"))]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [fr(red("3"), yellow("4")), " · ", fr(red("2"), yellow("9"))],
      lines: [
        ["= ", fr(red("3 · 2"), yellow("4 · 9"))],
        ["= ", fr("6", "36")],
        ["= ", fr(green("6 : 6"), green("36 : 6"))]
      ],
      final: [fr("1", "6")]
    });
    cheer();
  }
], { accent: "green", ...SHEET });
