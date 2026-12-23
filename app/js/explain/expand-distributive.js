import { brickExplanation } from "./bricks.js";
// Distributive law, rows only (term transformation has no pictures). Overview: the task and the rule
// a(b + c) = ab + ac. Then the easy task 3(x + 2) (the example of the flashcard): every term times the factor, then
// the products worked out. Then a task on the level of the grade with two minus signs,
// −2x(3x − 5) = −6x² + 10x: first − 5 is written as + (−5) and every term times −2x, then each product in a step of
// its own (numbers to the front by the commutative law, rule of signs, x · x = x²).
// Colors (the same as in the factor-out-* explanations): the factor in front blue, the terms in the bracket green;
// in the products the first purple, the second orange (different rules of signs). As in order-of-operations, each
// step colors only its own part (on top, in the rows, in the result); the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. The long row of the second task is broken before its
// second product (on the PC too: it does not fit next to the task). narrow: the phone breaks a long row before its "=".

const A = t => `\\st{blue}{${t}}`;     // the factor in front
const T = t => `\\st{green}{${t}}`;    // a term in the bracket
const P1 = t => `\\st{purple}{${t}}`;  // first product
const P2 = t => `\\st{orange}{${t}}`;  // second product

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({ top: ["3(x + 2)"], lines: [[`${A("a")}(${T("b")} + ${T("c")})`, "=", `${A("a")}${T("b")} + ${A("a")}${T("c")}`]] });
    cheer();
  },
  // every term times the factor
  ({ board, cheer }) => {
    board({
      top: [`${A("3")}(x + 2)`],
      lines: [[`${A("3")}(x + 2)`, "=", `${A("3")} · x + ${A("3")} · 2`]],
      result: [`${A("3")} · x + ${A("3")} · 2`]
    }, { grey: true });
    cheer();
  },
  // the products worked out
  ({ board, cheer }) => {
    board({
      top: [`${P1("3 · x")} + 3 · 2`],
      lines: [[P1("3 · x"), "=", P1("3x")], ["3 · 2", "=", "6"]],
      final: ["3x + 6"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: − 5 is + (−5); every term times −2x
  ({ M, board, cheer }) => {
    const products = [`${A("(-2x)")} · 3x`, `+ ${A("(-2x)")} · ${T("(-5)")}`];
    const task = `${A("-2x")}(3x + ${T("(-5)")})`;
    board({
      top: [`${A("-2x")}(3x ${T("- 5")})`],
      lines: [
        ...equal(M, `${A("-2x")}(3x ${T("- 5")})`, task),
        ...equal(M, task, products[0]),
        [products[1]]
      ],
      result: [products.join(" ")]
    }, { grey: true });
    cheer();
  },
  // the first product: numbers to the front (commutative law), minus times plus is minus, x · x = x²
  ({ board, cheer }) => {
    board({
      top: [`${P1("(-2x) · 3x")} + (-2x) · (-5)`],
      lines: [[P1("(-2x) · 3x"), "=", P1("(-2) · 3 · x · x")], ["=", P1("-6x^2")]],
      result: [`${P1("-6x^2")} + (-2x) · (-5)`]
    }, { grey: true });
    cheer();
  },
  // the second product: minus times minus is plus
  ({ board, cheer }) => {
    board({
      top: [`-6x^2 + ${P2("(-2x) · (-5)")}`],
      lines: [[P2("(-2x) · (-5)"), "=", P2("(-2) · (-5) · x")], ["=", P2("10x")]],
      final: ["-6x^2 + 10x"]
    }, { grey: true });
    cheer();
  }
], { accent: "green", pc: { narrow: false }, phone: { narrow: true } });
