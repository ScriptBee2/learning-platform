import { brickExplanation } from "./bricks.js";
// Double bracket, rows only (term transformation has no pictures). Overview: the task and the rule
// (a + b)(c + d) = ac + ad + bc + bd. Then the easy task (x + 2)(x + 3) (the example of the flashcard): the first term
// times the whole second bracket (distributive law), then the second term the same (each in a step of its own, the
// products first written out, then worked out), both results joined with plus; then like terms collected. Then a task
// on the level of the grade with two variables and a minus, (2x − 3y)(x + 4y) = 2x² + 5xy − 12y², in the same steps;
// the products are worked out in a row of their own (numbers to the front, rule of signs, x · x = x²).
// Colors (the same as in expand-distributive and the factor-out-* explanations): the term that is the factor right now
// blue, and so is what it gives when worked out (in the rows and in the result: only the new part), the terms of the second bracket green (only in the overview); the like terms purple. As in
// order-of-operations, each step colors only its own part (on top, in the rows, in the result); the rest is black,
// on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks long rows before their "=" or "+".

const F = t => `\\st{blue}{${t}}`;     // the term that is the factor right now
const T = t => `\\st{green}{${t}}`;    // a term of the second bracket
const L = t => `\\st{purple}{${t}}`;   // like terms

export default brickExplanation([
  // overview: the task and the rule
  ({ M, board, cheer }) => {
    const left = `(${F("a")} + ${F("b")})(${T("c")} + ${T("d")})`;
    const first = `${F("a")}${T("c")} + ${F("a")}${T("d")}`;
    const second = `+ ${F("b")}${T("c")} + ${F("b")}${T("d")}`;
    board({ top: ["(x + 2)(x + 3)"], lines: M.narrow ? [[left, "=", first], [second]] : [[left, "=", `${first} ${second}`]] });
    cheer();
  },
  // the first term x times the whole second bracket
  ({ board, cheer }) => {
    board({
      top: [`(${F("x")} + 2)(x + 3)`],
      lines: [[`${F("x")} · (x + 3)`, "=", `${F("x")} · x + ${F("x")} · 3`], ["=", F("x^2 + 3x")]],
      result: [F("x^2 + 3x")]
    }, { grey: true });
    cheer();
  },
  // the second term 2 times the whole second bracket; both results joined with plus
  ({ board, cheer }) => {
    board({
      top: [`(x + ${F("2")})(x + 3)`],
      lines: [[`${F("2")} · (x + 3)`, "=", `${F("2")} · x + ${F("2")} · 3`], ["=", F("2x + 6")]],
      result: [`x^2 + 3x + ${F("2x + 6")}`]
    }, { grey: true });
    cheer();
  },
  // collect like terms
  ({ board, cheer }) => {
    board({ top: [`x^2 + ${L("3x + 2x")} + 6`], lines: [[L("3x + 2x"), "=", L("5x")]], final: ["x^2 + 5x + 6"] }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: the first term 2x times the whole second bracket (the rows are too wide for
  // one row with "=", also on the PC)
  ({ board, cheer }) => {
    board({
      top: [`(${F("2x")} - 3y)(x + 4y)`],
      lines: [
        [`${F("2x")} · (x + 4y)`],
        ["=", `${F("2x")} · x + ${F("2x")} · 4y`],
        ["=", F("2 · x · x + 2 · 4 · x · y")],
        ["=", F("2x^2 + 8xy")]
      ],
      result: [F("2x^2 + 8xy")]
    }, { grey: true });
    cheer();
  },
  // the second term −3y (the minus belongs to it) times the whole second bracket
  ({ board, cheer }) => {
    board({
      top: [`(2x ${F("- 3y")})(x + 4y)`],
      lines: [
        [`${F("(-3y)")} · (x + 4y)`],
        ["=", `${F("(-3y)")} · x + ${F("(-3y)")} · 4y`],
        ["=", F("(-3) · x · y + (-3) · 4 · y · y")],
        ["=", F("-3xy - 12y^2")]
      ],
      result: [`2x^2 + 8xy ${F("- 3xy - 12y^2")}`]
    }, { grey: true });
    cheer();
  },
  // collect like terms: only the two with xy
  ({ board, cheer }) => {
    board({ top: [`2x^2 + ${L("8xy - 3xy")} - 12y^2`], lines: [[L("8xy - 3xy"), "=", L("5xy")]], final: ["2x^2 + 5xy - 12y^2"] }, { grey: true });
    cheer();
  }
], { accent: "green", pc: { narrow: false }, phone: { narrow: true } });
