import { brickExplanation } from "./bricks.js";
// Factoring out a common factor, rows only (term transformation has no pictures). Overview: the task and the rule
// ab + ac = a(b + c). Then the easy task 6x + 9: find the common factor (the gcd 3, each term written as 3 · rest),
// factor it out (distributive law backwards), check by expanding. Then a task on the level of the grade with two
// variables and a minus, 15xy − 10y = 5y(3x − 2), in the same two steps (no check); as in factor-out-negative the minus
// belongs to the term: − 10y is + (−10y), the rest is −2, and + (−2) becomes − 2.
// Colors (the same in all factor-out-* explanations): the common factor blue, the rests that go into the bracket
// green; the task coming back in the check purple; the sign that turns red. As in order-of-operations, each step
// colors only its own part (on top, in the rows, in the result); the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box.

const F = t => `\\st{blue}{${t}}`;    // the common factor
const R = t => `\\st{green}{${t}}`;   // a rest (into the bracket)
const S = t => `\\st{red}{${t}}`;     // the sign that turns

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({ top: ["6x + 9"], lines: [[`${F("a")}${R("b")} + ${F("a")}${R("c")}`, "=", `${F("a")}(${R("b")} + ${R("c")})`]] });
    cheer();
  },
  // find the common factor: the gcd 3, each term as 3 · rest
  ({ board, cheer }) => {
    board({
      top: [`${F("6")}x + ${F("9")}`],
      lines: [["6x", "=", `${F("3")} · 2x`], ["9", "=", `${F("3")} · 3`]],
      result: [`${F("3")} · 2x + ${F("3")} · 3`]
    }, { grey: true });
    cheer();
  },
  // factor it out: the factor once in front of the bracket, the rests inside
  ({ board, cheer }) => {
    const sum = `${F("3")} · 2x + ${F("3")} · 3`;
    board({ top: [sum], lines: [[sum, "=", `${F("3")}(2x + 3)`]], result: [`${F("3")}(2x + 3)`] }, { grey: true });
    cheer();
  },
  // the check: expanding gives the task again
  ({ board, cheer }) => {
    board({
      top: ["3(2x + 3)"],
      lines: [["3(2x + 3)", "=", "3 · 2x + 3 · 3"], ["= \\st{purple}{6x + 9}"]],
      final: ["6x + 9 = 3(2x + 3)"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: two variables; the minus belongs to the term −10y (− 10y is + (−10y))
  ({ board, cheer }) => {
    board({
      top: [`${F("15")}x${F("y")} - ${F("10y")}`],
      lines: [
        ["15xy - 10y", "=", "15xy + (-10y)"],
        ["15xy", "=", `${F("5")} · 3 · x · ${F("y")}`],
        ["=", `${F("5y")} · 3x`],
        ["-10y", "=", `${F("5")} · (-2) · ${F("y")}`],
        ["=", `${F("5y")} · (-2)`]
      ],
      result: [`${F("5y")} · 3x + ${F("5y")} · (-2)`]
    }, { grey: true });
    cheer();
  },
  // factor it out; + (−2) is − 2 (rule of signs)
  ({ M, board, cheer }) => {
    const sum = `${F("5y")} · 3x + ${F("5y")} · (-2)`;
    const factored = `${F("5y")}(3x + (-2))`;
    board({
      top: [sum],
      lines: [...(M.narrow ? [[sum], ["=", factored]] : [[sum, "=", factored]]), [`= ${F("5y")}(3x ${S("-")} 2)`]],
      final: ["5y(3x - 2)"]
    }, { grey: true });
    cheer();
  }
], { accent: "blue", pc: { narrow: false }, phone: { narrow: true } });
