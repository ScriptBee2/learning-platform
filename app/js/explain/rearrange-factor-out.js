import { brickExplanation } from "./bricks.js";
// Variable in several terms: factor it out, then divide by the bracket, rows only (term transformation has no
// pictures). Overview: the task and the rule p = ax − bx = x(a − b), then ÷ (a − b). Then the example of the rule card
// p = 3x − kx: factor out x (only the right side changes, so no step on both sides; the left side is grey), divide
// both sides by the bracket (worked out in the same step: the bracket cancels, the other side a fraction), swap the
// sides.
// Then a task on the level of the grade with x on both sides, cx = 5 + x (c, not a: a and b belong to the rule):
// bring x to the left (− x on both sides), factor out (a single x is 1 · x), divide by the bracket (worked out).
// Colors: the variable that is factored out blue (as the common factor in the factor-out-* explanations); in the
// steps of rearranging as in order-of-operations the piece that has to go red, what is done on both sides yellow
// (balancing), and the result row shows the task worked out, the worked-out parts yellow; the variable swapped to the
// left green. Each step colors only its own part; the rest is black, on top grey. Every scene in the layout
// of the solution stage (S.board, sceneLines in katex-lines.js); narrow: the phone breaks the row of dividing before
// its "=".
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| − x“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// \div is written per language by core/math.js („:“ or „÷“).

const X = t => `\\st{blue}{${t}}`;    // the variable that is factored out
const G = t => `\\st{red}{${t}}`;     // the piece that has to go
const B = t => `\\st{yellow}{${t}}`;  // done on both sides
const V = t => `\\st{green}{${t}}`;   // the variable, swapped to the left
// the row of dividing both sides: on the narrow phone in two rows (the right side below, after its "=")
const divided = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

// divide both sides by the bracket (other: the side without x; xLeft: x(bracket) stands left of „=“), worked out in
// the same step: the bracket cancels next to x, the other side is written as a fraction (narrower than „÷“); the
// result row is the worked-out equation (x right of „=“: the result, x left: the row before the box)
const divide = (bracket, other, xLeft) => ({ M, board, cheer }) => {
  const by = B(`\\div (${bracket})`);
  const xb = `x${G(`(${bracket})`)}`;
  const sides = (l, r) => (xLeft ? [r, l] : [l, r]);
  const [left, right] = sides(other, xb);
  const fraction = B(`\\dfrac{${other}}{${bracket}}`);
  const [rl, rr] = sides(fraction, B("x"));
  board({
    top: [xLeft ? `${xb} = ${other}` : `${other} = ${xb}`],
    lines: [
      ...divided(M, left, `${right} \\quad \\mid ${by}`),
      ...(xLeft ? [[B("x"), "=", fraction]] : [])
    ],
    ...(xLeft ? { final: [`x = \\dfrac{${other}}{${bracket}}`] } : { result: [`${rl} = ${rr}`] })
  }, { grey: true });
  cheer();
};
// swap the sides: x on the left
const swap = rest => ({ board, cheer }) => {
  board({
    top: [`${rest} = ${V("x")}`],
    lines: [[V("x"), "=", rest]],
    final: [`x = ${rest}`]
  }, { grey: true });
  cheer();
};

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({
      top: ["p = 3x - kx"],
      lines: [
        ["p", "=", `a${X("x")} - b${X("x")}`],
        ["p", "=", `${X("x")}${G("(a - b)")} \\quad \\mid ${B("\\div (a - b)")}`],
        [`\\dfrac{p}{a - b}`, "=", "x"]
      ]
    });
    cheer();
  },
  // factor out x: only the right side changes
  ({ board, cheer }) => {
    board({
      top: [`p = 3${X("x")} - k${X("x")}`],
      lines: [[`3${X("x")} - k${X("x")}`, "=", `${X("x")}(3 - k)`]],
      result: [`p = ${X("x")}(3 - k)`]
    }, { grey: true });
    cheer();
  },
  divide("3 - k", "p", false),
  swap("\\dfrac{p}{3 - k}"),
  // the task on the level of the grade: x on both sides; − x on both sides
  ({ board, cheer }) => {
    board({
      top: [`cx = 5 ${G("+ x")}`],
      lines: [["cx", "=", `5 ${G("+ x")} \\quad \\mid ${B("- x")}`]],
      result: [`cx ${B("- x")} = ${B("5")}`]
    }, { grey: true });
    cheer();
  },
  // factor out x: a single x is 1 · x
  ({ board, cheer }) => {
    board({
      top: [`c${X("x")} - ${X("x")} = 5`],
      lines: [[`c${X("x")} - ${X("x")}`, "=", `c${X("x")} - 1${X("x")}`], ["=", `${X("x")}(c - 1)`]],
      result: [`${X("x")}(c - 1) = 5`]
    }, { grey: true });
    cheer();
  },
  divide("c - 1", "5", true)
], { accent: "indigo", pc: { narrow: false }, phone: { narrow: true } });
