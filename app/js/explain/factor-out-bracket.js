import { brickExplanation } from "./bricks.js";
// A bracket as the common factor, rows only (term transformation has no pictures). Overview: the task and the rule
// ab + ac = a(b + c) with the same letters as in all factor-out-* explanations (a is the factor, here a whole bracket).
// Then the easy task x(x + 1) + 3(x + 1) (the example of the flashcard): the
// whole bracket is the common factor (each term written as (x + 1) · rest), factor it out. Then a task on the level of
// the grade with a minus, 3y(y − 2) − 5(y − 2) = (y − 2)(3y − 5), in the same two steps: the minus belongs to the 5
// (− 5(y − 2) is + (−5)(y − 2)) and goes into the new bracket.
// Colors (the same in all factor-out-* explanations): the common factor blue, the rests that go into the bracket
// green; the sign that turns red. As in order-of-operations, each step colors only its own part (on top, in the rows,
// in the result); the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const F = t => `\\st{blue}{${t}}`;    // the common factor
const R = t => `\\st{green}{${t}}`;   // a rest (into the bracket)
const S = t => `\\st{red}{${t}}`;     // the sign that turns

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({ top: ["x(x + 1) + 3(x + 1)"], lines: [[`${F("a")}${R("b")} + ${F("a")}${R("c")}`, "=", `${F("a")}(${R("b")} + ${R("c")})`]] });
    cheer();
  },
  // find the common factor: the whole bracket
  ({ board, cheer }) => {
    board({
      top: [`x${F("(x + 1)")} + 3${F("(x + 1)")}`],
      lines: [[`x${F("(x + 1)")}`, "=", `${F("(x + 1)")} · x`], [`3${F("(x + 1)")}`, "=", `${F("(x + 1)")} · 3`]],
      result: [`${F("(x + 1)")} · x + ${F("(x + 1)")} · 3`]
    }, { grey: true });
    cheer();
  },
  // factor it out
  ({ M, board, cheer }) => {
    const sum = `${F("(x + 1)")} · x + ${F("(x + 1)")} · 3`;
    board({ top: [sum], lines: equal(M, sum, `${F("(x + 1)")}(x + 3)`), final: ["(x + 1)(x + 3)"] }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: the minus belongs to the 5, − 5(y − 2) is + (−5)(y − 2)
  ({ board, cheer }) => {
    board({
      top: [`3y${F("(y - 2)")} - 5${F("(y - 2)")}`],
      lines: [
        ["- 5(y - 2)", "=", "+ (-5)(y - 2)"],
        [`3y${F("(y - 2)")}`, "=", `${F("(y - 2)")} · 3y`],
        [`-5${F("(y - 2)")}`, "=", `${F("(y - 2)")} · (-5)`]
      ],
      result: [`${F("(y - 2)")} · 3y + ${F("(y - 2)")} · (-5)`]
    }, { grey: true });
    cheer();
  },
  // factor it out: + (−5) is − 5 (the rows are too wide for one row with "=", also on the PC)
  ({ board, cheer }) => {
    const sum = `${F("(y - 2)")} · 3y + ${F("(y - 2)")} · (-5)`;
    board({
      top: [sum],
      lines: [[sum], [`= ${F("(y - 2)")}(3y + (-5))`], [`= ${F("(y - 2)")}(3y ${S("-")} 5)`]],
      final: ["(y - 2)(3y - 5)"]
    }, { grey: true });
    cheer();
  }
], { accent: "blue", pc: { narrow: false }, phone: { narrow: true } });
