import { brickExplanation } from "./bricks.js";
// Variable in the denominator, way 2 (reciprocal), rows only (term transformation has no pictures). Overview: the task
// and the rule y = a/x | reciprocal gives 1/y = x/a | · a gives a/y = x. Then the easy task 3 = 6/x: write 3 as the
// fraction 3/1 (the reciprocal needs a single fraction on each side), take the reciprocal on both sides, times 6 on
// both sides (worked out in the same step: 6 cancels on the right, the left 1/3 · 6 = 6/3 = 2), swap the sides. Then a
// task on the level of the grade with a fraction on the left, 2/3 = 4/x, in the same steps from the reciprocal on.
// Colors as in order-of-operations: the piece that has to go red (first x out of the denominator, then the number
// below x), what is done on both sides yellow (balancing), and the result row shows the task worked out, the
// worked-out parts yellow; the number written as a fraction and the variable swapped to the left green; in the
// overview the second step orange (one color per row there). Each step
// colors only its own part; the rest is black, on top grey. The word „reciprocal“ of the step on both sides comes
// from the labels.
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| · 6“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js).

const G = t => `\\st{red}{${t}}`;     // the piece that has to go
const B = t => `\\st{yellow}{${t}}`;  // done on both sides
const V = t => `\\st{green}{${t}}`;   // the variable, swapped to the left
const op = t => `\\quad \\mid ${t}`;  // the step on both sides after the bar, in the overview and the first row
const fraction = (numerator, denominator) => `\\dfrac{${numerator}}{${denominator}}`;
const word = D => `\\text{${D.t("reciprocal")}}`;

// the reciprocal on both sides: x comes up
const reciprocal = (left, flipped, number) => ({ D, board, cheer }) => {
  board({
    top: [`${left} = ${fraction(number, G("x"))}`],
    lines: [[left, "=", `${fraction(number, G("x"))}${op(B(word(D)))}`]],
    result: [`${B(flipped)} = ${B(fraction("x", number))}`]
  }, { grey: true });
  cheer();
};
// times the number below x on both sides: on the right it cancels, the left is worked out on its own rows (a part of
// the task: fraction times number, fraction bar means divided)
const times = (left, number, product, value) => ({ board, cheer }) => {
  board({
    top: [`${left} = ${fraction("x", G(number))}`],
    lines: [
      [left, "=", `${fraction("x", G(number))}${op(B(`· ${number}`))}`],
      [B(`${left} · ${number}`), "=", B(product)],
      ["", "=", B(value)]
    ],
    result: [`${B(value)} = ${B("x")}`]
  }, { grey: true });
  cheer();
};
// swap the sides: x on the left
const swap = value => ({ board, cheer }) => {
  board({
    top: [`${value} = ${V("x")}`],
    lines: [[V("x"), "=", value]],
    final: [`x = ${value}`]
  }, { grey: true });
  cheer();
};

export default brickExplanation([
  // overview: the task and the rule in two steps
  ({ D, board, cheer }) => {
    board({
      top: [`3 = ${fraction("6", "x")}`],
      lines: [
        ["y", "=", `${fraction("a", G("x"))}${op(B(word(D)))}`],
        [fraction("1", "y"), "=", `${fraction("x", "a")}${op("\\st{orange}{· a}")}`],
        [fraction("a", "y"), "=", "x"]
      ]
    });
    cheer();
  },
  // 3 as a fraction: the reciprocal needs a single fraction on each side
  ({ board, cheer }) => {
    board({
      top: [`\\st{green}{3} = ${fraction("6", "x")}`],
      lines: [["\\st{green}{3}", "=", `\\st{green}{${fraction("3", "1")}}`]],
      result: [`\\st{green}{${fraction("3", "1")}} = ${fraction("6", "x")}`]
    }, { grey: true });
    cheer();
  },
  reciprocal(fraction("3", "1"), fraction("1", "3"), "6"),
  times(fraction("1", "3"), "6", fraction("6", "3"), "2"),
  swap("2"),
  // the task on the level of the grade: a fraction on the left
  reciprocal(fraction("2", "3"), fraction("3", "2"), "4"),
  times(fraction("3", "2"), "4", fraction("12", "2"), "6"),
  swap("6")
], { accent: "indigo" });
