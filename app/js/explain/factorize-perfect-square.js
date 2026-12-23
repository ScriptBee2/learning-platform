import { brickExplanation } from "./bricks.js";
// The 1st and 2nd binomial formula backwards, rows only (term transformation has no pictures). Overview: the task and
// the two formulas, read from right to left. Then the easy task x² + 6x + 9 = (x + 3)², in three steps: write the
// first and the last term as squares, check the middle term (with a and b it must be 2ab), put into the formula. Then
// a task on the level of the grade with two variables and a minus, 4x² − 12xy + 9y² = (2x − 3y)², in the same steps.
// Letters and colors as in binomial-formulas-terms: a blue, b orange (the terms of the formula), the middle term
// yellow. As in order-of-operations, each step colors only its own part (on top, in the rows, in the result); the rest
// is black, on top grey: in checking the middle term only the middle term is colored, a and b are black.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const A = t => `\\st{blue}{${t}}`;     // a and a²
const B = t => `\\st{orange}{${t}}`;   // b and b²
const M2 = t => `\\st{yellow}{${t}}`;  // the middle term 2ab

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);
const formula = (M, [left, , right]) => equal(M, left, right);

// the formulas, backwards (the sum first), a and b in their colors
const FORMULA = {
  plus: [`${A("a")}^2 + 2${A("a")}${B("b")} + ${B("b")}^2`, "=", `(${A("a")} + ${B("b")})^2`],
  minus: [`${A("a")}^2 - 2${A("a")}${B("b")} + ${B("b")}^2`, "=", `(${A("a")} - ${B("b")})^2`]
};

export default brickExplanation([
  // overview: the task and the two formulas
  ({ board, cheer }) => {
    board({ top: ["x^2 + 6x + 9"], lines: [FORMULA.plus, FORMULA.minus] });
    cheer();
  },
  // write the first and the last term as squares
  ({ board, cheer }) => {
    board({
      top: [`${A("x^2")} + 6x + ${B("9")}`],
      lines: [[B("9"), "=", B("3^2")]],
      result: [`${A("x")}^2 + 6x + ${B("3")}^2`]
    }, { grey: true });
    cheer();
  },
  // check the middle term: with a = x and b = 3 it must be 2ab
  ({ board, cheer }) => {
    board({
      top: [`x^2 + ${M2("6x")} + 3^2`],
      lines: [["a", "=", "x"], ["b", "=", "3"], [M2("2ab"), "=", M2("2 · x · 3")], ["=", M2("6x")]],
      result: [`x^2 + ${M2("2 · x · 3")} + 3^2`]
    }, { grey: true });
    cheer();
  },
  // put into the 1st binomial formula
  ({ M, board, cheer }) => {
    const sum = `${A("x")}^2 + 2 · ${A("x")} · ${B("3")} + ${B("3")}^2`;
    board({ top: [sum], lines: [...formula(M, FORMULA.plus), ...equal(M, sum, `(${A("x")} + ${B("3")})^2`)], final: ["(x + 3)^2"] },
      { grey: true });
    cheer();
  },
  // the task on the level of the grade: 4x² and 9y² as squares (4 = 2², then the power law u² · v² = (u · v)²)
  ({ board, cheer }) => {
    board({
      top: [`${A("4x^2")} - 12xy + ${B("9y^2")}`],
      lines: [[A("4x^2"), "=", A("2^2 · x^2")], ["=", A("(2x)^2")], [B("9y^2"), "=", B("3^2 · y^2")], ["=", B("(3y)^2")]],
      result: [`(${A("2x")})^2 - 12xy + (${B("3y")})^2`]
    }, { grey: true });
    cheer();
  },
  // check the middle term: the minus in front of it comes from the 2nd formula, 12xy must be 2ab
  ({ board, cheer }) => {
    board({
      top: [`(2x)^2 ${M2("- 12xy")} + (3y)^2`],
      lines: [["a", "=", "2x"], ["b", "=", "3y"], [M2("2ab"), "=", M2("2 · 2x · 3y")], ["=", M2("12xy")]],
      result: [`(2x)^2 ${M2("- 2 · 2x · 3y")} + (3y)^2`]
    }, { grey: true });
    cheer();
  },
  // put into the 2nd binomial formula: the minus belongs to the formula, b = 3y has none
  ({ M, board, cheer }) => {
    const sum = `(${A("2x")})^2 - 2 · ${A("2x")} · ${B("3y")} + (${B("3y")})^2`;
    board({ top: [sum], lines: [...formula(M, FORMULA.minus), ...equal(M, sum, `(${A("2x")} - ${B("3y")})^2`)],
      final: ["(2x - 3y)^2"] }, { grey: true });
    cheer();
  }
], { accent: "green", pc: { narrow: false }, phone: { narrow: true } });
