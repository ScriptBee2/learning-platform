import { brickExplanation } from "./bricks.js";
// Factoring out the lowest power, rows only (term transformation has no pictures). Overview: the task and the rule
// ab + ac = a(b + c). Then the easy task 6x³ + 4x² (the example of the flashcard) in three steps: find the common
// factor (the numbers split into factors, x³ = x² · x: gcd 2 and the lowest power x²), find the rests (each term as
// 2x² · rest), factor it out. Then a task on the level of the grade with two variables and a minus,
// 9x⁴y² − 6x²y³ = 3x²y²(3x² − 2y), in the same three steps: for each variable the lowest power (x² from the second
// term, y² from the first); the minus belongs to the term (− 6x²y³ is + (−6x²y³)), + (−2y) becomes − 2y.
// Colors (the same in all factor-out-* explanations): the common factor blue, the rests that go into the bracket
// green, the sign that turns red. As in order-of-operations, each step colors only its own part (on top, in the rows,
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
    board({ top: ["6x^3 + 4x^2"], lines: [[`${F("a")}${R("b")} + ${F("a")}${R("c")}`, "=", `${F("a")}(${R("b")} + ${R("c")})`]] });
    cheer();
  },
  // find the common factor: the numbers split into factors, x³ = x² · x
  ({ board, cheer }) => {
    board({
      top: [`${F("6x^3")} + ${F("4x^2")}`],
      lines: [["6", "=", `${F("2")} · 3`], ["4", "=", `${F("2")} · 2`], ["x^3", "=", `${F("x^2")} · x`]],
      result: [F("2x^2")]
    }, { grey: true });
    cheer();
  },
  // find the rests: each term as 2x² · rest
  ({ board, cheer }) => {
    board({
      top: ["6x^3 + 4x^2"],
      lines: [
        ["6x^3", "=", `2 · ${R("3")} · x^2 · ${R("x")}`],
        ["=", `2x^2 · ${R("3x")}`],
        ["4x^2", "=", `2 · ${R("2")} · x^2`],
        ["=", `2x^2 · ${R("2")}`]
      ],
      result: [`2x^2 · ${R("3x")} + 2x^2 · ${R("2")}`]
    }, { grey: true });
    cheer();
  },
  // factor it out
  ({ board, cheer }) => {
    const sum = `${F("2x^2")} · 3x + ${F("2x^2")} · 2`;
    board({ top: [sum], lines: [[sum, "=", `${F("2x^2")}(3x + 2)`]], final: ["2x^2(3x + 2)"] }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: for each variable the lowest power (x² from the second term, y² from the first)
  ({ board, cheer }) => {
    board({
      top: [`${F("9x^4y^2")} - ${F("6x^2y^3")}`],
      lines: [["9", "=", `${F("3")} · 3`], ["6", "=", `${F("3")} · 2`], ["x^4", "=", `${F("x^2")} · x^2`], ["y^3", "=", `${F("y^2")} · y`]],
      result: [F("3x^2y^2")]
    }, { grey: true });
    cheer();
  },
  // find the rests: the minus belongs to the term −6x²y³
  ({ M, board, cheer }) => {
    board({
      top: ["9x^4y^2 - 6x^2y^3"],
      lines: [
        ...equal(M, "9x^4y^2 - 6x^2y^3", "9x^4y^2 + (-6x^2y^3)"),
        ["9x^4y^2", "=", `3x^2y^2 · ${R("3x^2")}`],
        ["-6x^2y^3", "=", `3x^2y^2 · ${R("(-2y)")}`]
      ],
      result: [`3x^2y^2 · ${R("3x^2")} + 3x^2y^2 · ${R("(-2y)")}`]
    }, { grey: true });
    cheer();
  },
  // factor it out; + (−2y) is − 2y (rule of signs)
  ({ board, cheer }) => {
    const sum = `${F("3x^2y^2")} · 3x^2 + ${F("3x^2y^2")} · (-2y)`;
    board({
      top: [sum],
      lines: [[sum], [`= ${F("3x^2y^2")}(3x^2 + (-2y))`], [`= ${F("3x^2y^2")}(3x^2 ${S("-")} 2y)`]],   // too wide for one row, also on PC
      final: ["3x^2y^2(3x^2 - 2y)"]
    }, { grey: true });
    cheer();
  }
], { accent: "blue", pc: { narrow: false }, phone: { narrow: true } });
