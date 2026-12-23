import { brickExplanation } from "./bricks.js";
import { fr } from "./katex-lines.js";
import { BRICKS, by, paint, ruleCardScene } from "./fraction-calculation.js";
// Dividing. Overview: the building-block picture of the rule card (divide.svg): the second fraction turned upside
// down, numerator (red) down, denominator (yellow) up, times (purple) instead of divided. Then one task, 3/4 : 3/8,
// one action per step: „: 3/8“ (orange) becomes times the reciprocal (purple), multiplying (numerators red,
// denominators yellow), reducing (the fraction as a whole green, the number it is divided by blue); then all steps
// together in one piece. Every scene in the layout of the solution stage (S.board, sceneLines in
// katex-lines.js): on top the task, grey but the part of the step; in the middle that part worked out; below the
// result; the last scene ends in the box.
const red = paint("red"), yellow = paint("yellow"), purple = paint("purple"), orange = paint("orange"),
  green = paint("green");
const SHEET = { pc: { bricks: BRICKS.pc }, phone: { bricks: BRICKS.phone } };

export default brickExplanation([
  // overview: times the reciprocal
  ruleCardScene("divide"),
  // the reciprocal: 3/8 turned upside down, times instead of divided
  async ({ board, cheer }) => {
    board({
      top: [fr("3", "4"), ["orange", " : "], fr(orange("3"), orange("8"))],
      lines: [[fr(orange("3"), orange("8")), " → ", fr(purple("8"), purple("3"))]],
      result: [fr("3", "4"), ["purple", " · "], fr(purple("8"), purple("3"))]
    }, { grey: true });
    cheer();
  },
  // multiply
  async ({ board, cheer }) => {
    board({
      top: [fr(red("3"), yellow("4")), " · ", fr(red("8"), yellow("3"))],
      lines: [[fr(red("3 · 8"), yellow("4 · 3")), "=", fr(red("24"), yellow("12"))]],
      result: [fr(red("24"), yellow("12"))]
    }, { grey: true });
    cheer();
  },
  // reduce by 12: 2/1 is the whole number 2
  async ({ board, cheer }) => {
    board({
      top: [fr(green("24"), green("12"))],
      lines: [[fr(by("green", "24", " : 12"), by("green", "12", " : 12")), "=", fr(green("2"), green("1"))]],
      result: [["green", "2"]]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [fr("3", "4"), ["orange", " : "], fr(orange("3"), orange("8"))],
      lines: [
        ["= ", fr(red("3"), yellow("4")), " · ", fr(red("8"), yellow("3"))],
        ["= ", fr("24", "12")],
        ["= ", fr(green("24 : 12"), green("12 : 12"))]
      ],
      final: ["2"]
    });
    cheer();
  }
], { accent: "green", ...SHEET });
