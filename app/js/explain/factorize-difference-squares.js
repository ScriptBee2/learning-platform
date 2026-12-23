import { brickExplanation } from "./bricks.js";
// The 3rd binomial formula backwards (difference of two squares), rows only (term transformation has no pictures).
// Overview: the task and the formula a² − b² = (a + b)(a − b). Then the easy task x² − 16 = (x + 4)(x − 4), in two
// steps: write both terms as squares, put into the formula (a and b first). Then a task on the level of the grade
// with a fraction, ¼x² − 9 = (½x + 3)(½x − 3), in the same two steps (¼ = 1²/2² and each power law in a row of its own).
// Letters and colors as in binomial-formulas-terms: a blue, b orange (the terms of the formula). As in
// order-of-operations, each step colors only its own part; the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const A = t => `\\st{blue}{${t}}`;     // a and a²
const B = t => `\\st{orange}{${t}}`;   // b and b²
const HALF = "\\dfrac{1}{2}";   // fractions in full size, brackets around them as tall (\\left( \\right))

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

// the 3rd binomial formula, backwards (the difference first)
const FORMULA = [`${A("a")}^2 - ${B("b")}^2`, "=", `(${A("a")} + ${B("b")})(${A("a")} - ${B("b")})`];

export default brickExplanation([
  // overview: the task and the formula
  ({ board, cheer }) => {
    board({ top: ["x^2 - 16"], lines: [FORMULA] });
    cheer();
  },
  // write both terms as squares
  ({ board, cheer }) => {
    board({
      top: [`${A("x^2")} - ${B("16")}`],
      lines: [[B("16"), "=", B("4^2")]],
      result: [`${A("x")}^2 - ${B("4")}^2`]
    }, { grey: true });
    cheer();
  },
  // put into the formula: a = x, b = 4
  ({ board, cheer }) => {
    const difference = `${A("x")}^2 - ${B("4")}^2`;
    board({
      top: [difference],
      lines: [FORMULA, [A("a"), "=", A("x")], [B("b"), "=", B("4")],
        [difference, "=", `(${A("x")} + ${B("4")})(${A("x")} - ${B("4")})`]],
      final: ["(x + 4)(x - 4)"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: a fraction, ¼ = 1²/2², then the two power laws one row each;
  // 9 = 3² below stays black (known from the first task, and a fourth card would not fit); above, the 9 is grey
  ({ board, cheer }) => {
    board({
      top: [`${A(`\\dfrac{1}{4}x^2`)} - 9`],
      lines: [
        [A("\\dfrac{1}{4}x^2"), "=", A("\\dfrac{1^2}{2^2} · x^2")],
        ["=", A(`\\left(${HALF}\\right)^2 · x^2`)],
        ["=", A(`\\left(${HALF}x\\right)^2`)],
        ["9", "=", "3^2"]
      ],
      result: [`\\left(${A(`${HALF}x`)}\\right)^2 - 3^2`]
    }, { grey: true });
    cheer();
  },
  // put into the formula: a = ½x, b = 3
  ({ M, board, cheer }) => {
    const difference = `\\left(${A(`${HALF}x`)}\\right)^2 - ${B("3")}^2`;
    board({
      top: [difference],
      lines: [FORMULA, [A("a"), "=", A(`${HALF}x`)], [B("b"), "=", B("3")],
        ...equal(M, difference, `\\left(${A(`${HALF}x`)} + ${B("3")}\\right)\\left(${A(`${HALF}x`)} - ${B("3")}\\right)`)],
      final: [`\\left(${HALF}x + 3\\right)\\left(${HALF}x - 3\\right)`]
    }, { grey: true });
    cheer();
  }
], { accent: "green", pc: { narrow: false }, phone: { narrow: true } });
