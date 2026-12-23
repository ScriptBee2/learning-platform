import { brickExplanation } from "./bricks.js";
// The three binomial formulas for term transformation, rows only (term transformation has no pictures; the card with
// the square of bricks is binomial-formulas in the module basics). Overview: the task and the three formulas. Then one
// task per formula, each harder than the one before, always in the same two steps: put into the formula (the formula,
// a, b, the formula with a and b put in), then work it out.
//   1st formula (x + 3)²: whole numbers.
//   2nd formula (3x − 2)²: a number in front of x (square both factors), b without its minus.
//   3rd formula (½x + 4)(½x − 4): a fraction (1²/2² in a row of its own).
// The letters a and b are the ones of the formula collection (a is the first term, not a factor as in the
// factor-out-* explanations).
// Colors (the same in every step): a blue, b orange; in working it out the square of a blue, of b orange, the middle
// term 2ab green (not yellow: never yellow next to orange; not purple: never purple next to blue). As in
// order-of-operations, each step colors only its own part (on top, in the rows, in the result); the rest is black, on
// top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const A = t => `\\st{blue}{${t}}`;     // a and a²
const B = t => `\\st{orange}{${t}}`;   // b and b²
const M2 = t => `\\st{green}{${t}}`;  // the middle term 2ab
const HALF = "\\dfrac{1}{2}";   // fractions in full size, brackets around them as tall (\\left( \\right))

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);
const formula = (M, [left, , right]) => equal(M, left, right);

// the formulas, a and b in their colors everywhere (also inside 2ab)
const FORMULA = {
  plus: [`(${A("a")} + ${B("b")})^2`, "=", `${A("a")}^2 + 2${A("a")}${B("b")} + ${B("b")}^2`],
  minus: [`(${A("a")} - ${B("b")})^2`, "=", `${A("a")}^2 - 2${A("a")}${B("b")} + ${B("b")}^2`],
  both: [`(${A("a")} + ${B("b")})(${A("a")} - ${B("b")})`, "=", `${A("a")}^2 - ${B("b")}^2`]
};

export default brickExplanation([
  // overview: the task and the three formulas
  ({ board, cheer }) => {
    board({ top: ["(x + 3)^2"], lines: [FORMULA.plus, FORMULA.minus, FORMULA.both] });
    cheer();
  },
  // 1st formula: put a = x and b = 3 into it
  ({ board, cheer }) => {
    const put = `${A("x")}^2 + 2 · ${A("x")} · ${B("3")} + ${B("3")}^2`;
    board({
      top: [`(${A("x")} + ${B("3")})^2`],
      lines: [FORMULA.plus, [A("a"), "=", A("x")], [B("b"), "=", B("3")], [`(${A("x")} + ${B("3")})^2`, "=", put]],
      result: [put]
    }, { grey: true });
    cheer();
  },
  // work it out: the middle term and b²
  ({ board, cheer }) => {
    board({
      top: [`x^2 + ${M2("2 · x · 3")} + ${B("3^2")}`],
      lines: [[M2("2 · x · 3"), "=", M2("6x")], [B("3^2"), "=", B("9")]],
      final: ["x^2 + 6x + 9"]
    }, { grey: true });
    cheer();
  },
  // 2nd formula: a = 3x, b = 2 (without the minus: it is in the formula)
  ({ M, board, cheer }) => {
    const put = `(${A("3x")})^2 - 2 · ${A("3x")} · ${B("2")} + ${B("2")}^2`;
    board({
      top: [`(${A("3x")} - ${B("2")})^2`],
      lines: [...formula(M, FORMULA.minus), [A("a"), "=", A("3x")], [B("b"), "=", B("2")], ...equal(M, `(${A("3x")} - ${B("2")})^2`, put)],
      result: [put]
    }, { grey: true });
    cheer();
  },
  // work it out: square both factors, the middle term (2² = 4 needs no card: black)
  ({ board, cheer }) => {
    board({
      top: [`${A("(3x)^2")} - ${M2("2 · 3x · 2")} + 2^2`],
      lines: [
        [A("(3x)^2"), "=", A("3^2 · x^2")],
        ["=", A("9x^2")],
        [M2("2 · 3x · 2"), "=", M2("12x")],
        ["2^2", "=", "4"]
      ],
      final: ["9x^2 - 12x + 4"]
    }, { grey: true });
    cheer();
  },
  // 3rd formula: a = ½x, b = 4
  ({ M, board, cheer }) => {
    const task = `\\left(${A(`${HALF}x`)} + ${B("4")}\\right)\\left(${A(`${HALF}x`)} - ${B("4")}\\right)`;
    const put = `\\left(${A(`${HALF}x`)}\\right)^2 - ${B("4")}^2`;
    board({
      top: [task],
      lines: [...formula(M, FORMULA.both), [A("a"), "=", A(`${HALF}x`)], [B("b"), "=", B("4")], ...equal(M, task, put)],
      result: [put]
    }, { grey: true });
    cheer();
  },
  // work it out: square the fraction (numerator and denominator, 1²/2²) and the x
  ({ board, cheer }) => {
    board({
      top: [`${A(`\\left(${HALF}x\\right)^2`)} - 4^2`],
      lines: [
        [A(`\\left(${HALF}x\\right)^2`), "=", A(`\\left(${HALF}\\right)^2 · x^2`)],
        ["=", A("\\dfrac{1^2}{2^2} · x^2")],
        ["=", A("\\dfrac{1}{4}x^2")],
        ["4^2", "=", "16"]
      ],
      final: ["\\dfrac{1}{4}x^2 - 16"]
    }, { grey: true });
    cheer();
  }
], { accent: "green", pc: { narrow: false }, phone: { narrow: true } });
