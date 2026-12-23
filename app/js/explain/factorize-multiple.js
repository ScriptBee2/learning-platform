import { brickExplanation } from "./bricks.js";
// Factorising more than once, rows only (term transformation has no pictures). Overview: the task and the two rules in
// the order they are used: first factor out (distributive law backwards), then the 3rd binomial formula backwards on
// the bracket. Then the easy task 3x² − 12 = 3(x² − 4) = 3(x + 2)(x − 2), in three steps (find the common factor,
// factor it out, put into the formula). Then a task on the level of the grade with two variables and powers, 12x²y − 3y³ = 3y(4x² − y²)
// = 3y(2x + y)(2x − y), in the same three steps.
// Letters: a and b are the terms of the binomial formula (as in binomial-formulas-terms); the distributive law is
// written with u, v, w here (u the factor), so that a letter means one thing in the whole explanation.
// Colors: the common factor blue (as in the factor-out-* explanations); a of the formula purple, b
// orange (blue is already the factor here). The overview colors only the factor u. As in order-of-operations, each
// step colors only its own part (on top, in the rows, in the result); the rest is black, on top grey (the
// rests too: no step is about them alone).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const F = t => `\\st{blue}{${t}}`;     // the common factor
const A = t => `\\st{purple}{${t}}`;   // a of the binomial formula
const B = t => `\\st{orange}{${t}}`;   // b of the binomial formula

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

// the 3rd binomial formula, backwards; in the overview without colors (only the factor u is colored there)
const FORMULA = [`${A("a")}^2 - ${B("b")}^2`, "=", `(${A("a")} + ${B("b")})(${A("a")} - ${B("b")})`];
const FORMULA_PLAIN = ["a^2 - b^2", "=", "(a + b)(a - b)"];

export default brickExplanation([
  // overview: the task and the two rules, in the order they are used
  ({ board, cheer }) => {
    board({ top: ["3x^2 - 12"], lines: [[`${F("u")}v - ${F("u")}w`, "=", `${F("u")}(v - w)`], FORMULA_PLAIN] });
    cheer();
  },
  // find the common factor: the gcd 3, each term as 3 · rest
  ({ board, cheer }) => {
    board({
      top: [`${F("3")}x^2 - ${F("12")}`],
      lines: [["3x^2", "=", `${F("3")} · x^2`], ["12", "=", `${F("3")} · 4`]],
      result: [`${F("3")} · x^2 - ${F("3")} · 4`]
    }, { grey: true });
    cheer();
  },
  // factor it out: the factor once in front of the bracket, the rests inside
  ({ board, cheer }) => {
    const sum = `${F("3")} · x^2 - ${F("3")} · 4`;
    board({ top: [sum], lines: [[sum, "=", `${F("3")}(x^2 - 4)`]], result: [`${F("3")}(x^2 - 4)`] }, { grey: true });
    cheer();
  },
  // the bracket: two squares with a minus, 3rd binomial formula
  ({ board, cheer }) => {
    board({
      top: [`3(${A("x^2")} - ${B("4")})`],
      lines: [FORMULA, [B("4"), "=", B("2^2")], [A("a"), "=", A("x")], [B("b"), "=", B("2")],
        [`${A("x")}^2 - ${B("2")}^2`, "=", `(${A("x")} + ${B("2")})(${A("x")} - ${B("2")})`]],
      final: ["3(x + 2)(x - 2)"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: find the common factor 3y (gcd 3, lowest power y)
  ({ board, cheer }) => {
    board({
      top: [`${F("12")}x^2${F("y")} - ${F("3y^3")}`],
      lines: [
        ["12x^2y", "=", `${F("3")} · 4 · x^2 · ${F("y")}`],
        ["=", `${F("3y")} · 4x^2`],
        ["3y^3", "=", `${F("3")} · ${F("y")} · y^2`],
        ["=", `${F("3y")} · y^2`]
      ],
      result: [`${F("3y")} · 4x^2 - ${F("3y")} · y^2`]
    }, { grey: true });
    cheer();
  },
  // factor it out
  ({ M, board, cheer }) => {
    const sum = `${F("3y")} · 4x^2 - ${F("3y")} · y^2`;
    board({ top: [sum], lines: equal(M, sum, `${F("3y")}(4x^2 - y^2)`), result: [`${F("3y")}(4x^2 - y^2)`] }, { grey: true });
    cheer();
  },
  // the bracket: 4x² is the square of 2x (power law 2² · x² = (2x)² on the card)
  ({ M, board, cheer }) => {
    board({
      top: [`3y(${A("4x^2")} - ${B("y^2")})`],
      lines: [FORMULA, [A("4x^2"), "=", A("(2x)^2")], [A("a"), "=", A("2x")], [B("b"), "=", B("y")],
        ...equal(M, `(${A("2x")})^2 - ${B("y")}^2`, `(${A("2x")} + ${B("y")})(${A("2x")} - ${B("y")})`)],
      final: ["3y(2x + y)(2x - y)"]
    }, { grey: true });
    cheer();
  }
], { accent: "blue", pc: { narrow: false }, phone: { narrow: true } });
