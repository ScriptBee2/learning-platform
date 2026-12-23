import { brickExplanation } from "./bricks.js";
// Variable in the denominator, way 1 (multiplying up), rows only (term transformation has no pictures). Overview: the
// task and the rule y = a/x | · x gives y · x = a | ÷ y gives x = a/y. Then the easy task 3 = 6/x: times x on both
// sides (x cancels on the right, worked out in the same step), divide both sides by 3 (worked out: x = 2). Then the
// example of the rule card on the level of the grade, y = (a + 1)/x, in the same two steps: the numerator a + 1 stays
// together (bracket), the right side is written as a fraction.
// Colors as in order-of-operations: the piece that has to go red, what is done on both sides yellow (balancing), and
// the result row shows the task worked out, the worked-out parts yellow; in the overview the second step orange (one
// color per row there). Each step colors only its own part; the
// rest is black, on top grey. Every scene in the layout of the solution stage (S.board, sceneLines in
// katex-lines.js).
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| · x“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// \div is written per language by core/math.js („:“ or „÷“); narrow: the phone breaks a long row
// before its "=".

const G = t => `\\st{red}{${t}}`;     // the piece that has to go
const B = t => `\\st{yellow}{${t}}`;  // done on both sides
const op = t => `\\quad \\mid ${t}`;  // the step on both sides after the bar, in the overview and the first row
const row = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

// times x on both sides: x leaves the denominator; on the right x cancels (worked out in the same step)
const timesX = (left, numerator, rest) => ({ M, board, cheer }) => {
  board({
    top: [`${left} = \\dfrac{${numerator}}{${G("x")}}`],
    lines: row(M, left, `\\dfrac{${numerator}}{${G("x")}}${op(B("· x"))}`),
    result: [`${left} ${B("· x")} = ${B(rest)}`]
  }, { grey: true });
  cheer();
};
// divide both sides by the factor next to x; on the left the factor cancels, x is left
const divide = (factor, right, value, last) => ({ M, board, cheer }) => {
  board({
    top: [`${G(factor)} · x = ${right}`],
    lines: [
      ...row(M, `${G(factor)} · x`, `${right}${op(B(`\\div ${factor}`))}`),
      ...last
    ],
    final: [`x = ${value}`]
  }, { grey: true });
  cheer();
};

export default brickExplanation([
  // overview: the task and the rule in two steps
  ({ board, cheer }) => {
    board({
      top: ["3 = \\dfrac{6}{x}"],
      lines: [
        ["y", "=", `\\dfrac{a}{${G("x")}}${op(B("· x"))}`],
        ["y · x", "=", `a${op("\\st{orange}{\\div y}")}`],
        ["x", "=", "\\dfrac{a}{y}"]
      ]
    });
    cheer();
  },
  timesX("3", "6", "6"),
  divide("3", "6", "2", [[B("x"), "=", B("2")]]),
  // the task on the level of the grade: the sum a + 1 in the numerator stays together
  timesX("y", "a + 1", "a + 1"),
  divide("y", "a + 1", "\\dfrac{a + 1}{y}", [[B("x"), "=", B("\\dfrac{a + 1}{y}")]])
], { accent: "indigo", pc: { narrow: false }, phone: { narrow: true } });
