import { brickExplanation } from "./bricks.js";
import { fr } from "./katex-lines.js";
import { by, paint } from "./fraction-calculation.js";
// One task with everything: (1/2 + 1/4) : 3/8 − 1/2. Overview: the task, its three tiers in the colors of the order
// of operations card: bracket red, dividing (point) orange, subtracting (line) green. Then one action per step, each
// tier in its color: in the bracket scaling up 1/2 to the denominator 4 of 1/4, adding; „: 3/8“ becomes times the
// reciprocal (purple), multiplying, reducing to the whole number 2; for the subtraction writing 2 as 2/1 and scaling
// it up to 4/2, subtracting; then all tiers together in one piece. The number that numerator and denominator are
// multiplied or divided by is blue. Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): on top the task as
// the step before ends, grey but the part of the step; in the middle that part worked out; below the result; the last
// scene ends in the box.
const red = paint("red"), purple = paint("purple"), orange = paint("orange"), green = paint("green");
const half = fr("1", "2");
const eighths = fr("3", "8");
const task = [["red", "("], fr(red("1"), red("2")), ["red", " + "], fr(red("1"), red("4")), ["red", ")"],
  ["orange", " : "], eighths, ["green", " − "], half];

export default brickExplanation([
  // overview: the task and its three tiers
  async ({ board, cheer }) => {
    board({ top: task });
    cheer();
  },
  // bracket: scale up 1/2 by 2 to the denominator 4 of 1/4
  async ({ board, cheer }) => {
    board({
      top: ["(", fr(red("1"), red("2")), " + ", fr("1", "4"), ") : ", eighths, " − ", half],
      lines: [[fr(by("red", "1", " · 2"), by("red", "2", " · 2")), "=", fr(red("2"), red("4"))]],
      result: ["(", fr(red("2"), red("4")), " + ", fr("1", "4"), ") : ", eighths, " − ", half]
    }, { grey: true });
    cheer();
  },
  // bracket: add the numerators
  async ({ board, cheer }) => {
    board({
      top: [["red", "("], fr(red("2"), red("4")), ["red", " + "], fr(red("1"), red("4")), ["red", ")"], " : ", eighths, " − ", half],
      lines: [[fr(red("2 + 1"), red("4")), "=", fr(red("3"), red("4"))]],
      result: [fr(red("3"), red("4")), " : ", eighths, " − ", half]
    }, { grey: true });
    cheer();
  },
  // „: 3/8“ becomes times the reciprocal
  async ({ board, cheer }) => {
    board({
      top: [fr("3", "4"), ["orange", " : "], fr(orange("3"), orange("8")), " − ", half],
      lines: [[fr(orange("3"), orange("8")), " → ", fr(purple("8"), purple("3"))]],
      result: [fr("3", "4"), ["purple", " · "], fr(purple("8"), purple("3")), " − ", half]
    }, { grey: true });
    cheer();
  },
  // multiply
  async ({ board, cheer }) => {
    board({
      top: [fr(orange("3"), orange("4")), ["orange", " · "], fr(orange("8"), orange("3")), " − ", half],
      lines: [[fr(orange("3 · 8"), orange("4 · 3")), "=", fr(orange("24"), orange("12"))]],
      result: [fr(orange("24"), orange("12")), " − ", half]
    }, { grey: true });
    cheer();
  },
  // reduce by 12: 2/1 is the whole number 2
  async ({ board, cheer }) => {
    board({
      top: [fr(orange("24"), orange("12")), " − ", half],
      lines: [[fr(by("orange", "24", " : 12"), by("orange", "12", " : 12")), "=", fr(orange("2"), orange("1"))]],
      result: [["orange", "2"], " − ", half]
    }, { grey: true });
    cheer();
  },
  // subtraction: write 2 as halves, like 1/2: 2 = 2/1, scaled up by 2
  async ({ board, cheer }) => {
    board({
      top: [["green", "2"], " − ", half],
      lines: [
        [["green", "2"], "=", fr(green("2"), green("1"))],
        ["= ", fr(by("green", "2", " · 2"), by("green", "1", " · 2"))],
        ["= ", fr(green("4"), green("2"))]
      ],
      result: [fr(green("4"), green("2")), " − ", half]
    }, { grey: true });
    cheer();
  },
  // subtract the numerators, the denominator stays
  async ({ board, cheer }) => {
    board({
      top: [fr(green("4"), "2"), ["green", " − "], fr(green("1"), "2")],
      lines: [[["green", "4 − 1"], "=", ["green", "3"]]],
      result: [fr(green("3"), "2")]
    }, { grey: true });
    cheer();
  },
  // all together: the tiers in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [["red", "("], fr(red("1"), red("2")), ["red", " + "], fr(red("1"), red("4")), ["red", ")"], " : ", eighths, " − ", half],
      lines: [
        ["= ", fr("3", "4"), ["orange", " : "], fr(orange("3"), orange("8")), " − ", half],
        ["= ", fr(orange("3"), orange("4")), ["orange", " · "], fr(orange("8"), orange("3")), " − ", half],
        ["= ", ["green", "2 − "], fr(green("1"), green("2"))]
      ],
      final: [fr("3", "2")]
    });
    cheer();
  }
], { accent: "green", pc: {}, phone: {} });
