import { brickExplanation } from "./bricks.js";
// Taking an even power out of the root, rows only (term transformation has no pictures). Overview: the task and the
// rule √(a²ⁿ) = aⁿ (half the exponent, because aⁿ · aⁿ = a²ⁿ). Then the easy task √(x⁸) = x⁴: write the power as a
// factor times itself (x⁸ = x⁴ · x⁴), take the root. Then a task on the level of the grade with a number and an odd
// exponent, √(9x⁵) = 3x²√x: split off the even power (x⁵ = x⁴ · x), split the root, take the roots, write it short.
// Colors as in simplify-roots-split: the power that is split green, what comes out of the root (the square number,
// the even power, the halved exponent) blue,
// the product that is written short orange. As in order-of-operations, each step colors only its own part (on top,
// in the rows, in the result); the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js); narrow: the phone breaks
// the long row of splitting the root before its "=".

const P = t => `\\st{green}{${t}}`;   // the power that is split
const Q = t => `\\st{blue}{${t}}`;    // what comes out of the root
const O = t => `\\st{orange}{${t}}`;  // written short

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({ top: ["\\sqrt{x^8}"], lines: [[`\\sqrt{a^{${Q("2n")}}}`, "=", `a^{${Q("n")}}`]] });
    cheer();
  },
  // write the power as a factor times itself: x⁸ = x⁴ · x⁴
  ({ board, cheer }) => {
    board({
      top: [`\\sqrt{${P("x^8")}}`],
      lines: [[P("x^8"), "=", `${Q("x^4")} · ${Q("x^4")}`]],
      result: [`\\sqrt{${Q("x^4")} · ${Q("x^4")}}`]
    }, { grey: true });
    cheer();
  },
  // take the root: the factor that stands twice
  ({ board, cheer }) => {
    board({
      top: [`\\sqrt{${Q("x^4")} · ${Q("x^4")}}`],
      lines: [[`\\sqrt{${Q("x^4")} · ${Q("x^4")}}`, "=", Q("x^4")]],
      final: ["x^4"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: odd exponent; split off the even power x⁴
  ({ board, cheer }) => {
    board({
      top: [`\\sqrt{9${P("x^5")}}`],
      lines: [[P("x^5"), "=", `${Q("x^4")} · x`]],
      result: [`\\sqrt{9 · ${Q("x^4")} · x}`]
    }, { grey: true });
    cheer();
  },
  // split the root: the square number 9 and the even power x⁴ each get their own root
  ({ M, board, cheer }) => {
    const whole = `\\sqrt{${Q("9")} · ${Q("x^4")} · x}`;
    const split = `\\sqrt{${Q("9")}} · \\sqrt{${Q("x^4")}} · \\sqrt{x}`;
    board({
      top: [whole],
      lines: M.narrow ? [[whole], ["=", split]] : [[whole, "=", split]],
      result: [split]
    }, { grey: true });
    cheer();
  },
  // take the roots: √9 = 3, √(x⁴) = x² (half the exponent); the single x stays under the root
  ({ board, cheer }) => {
    board({
      top: [`${Q("\\sqrt{9}")} · ${Q("\\sqrt{x^4}")} · \\sqrt{x}`],
      lines: [[Q("\\sqrt{9}"), "=", Q("3")], [Q("\\sqrt{x^4}"), "=", Q("x^2")]],
      result: [`${Q("3")} · ${Q("x^2")} · \\sqrt{x}`]
    }, { grey: true });
    cheer();
  },
  // write it short: the multiplication dots go
  ({ board, cheer }) => {
    board({
      top: [O("3 · x^2 · \\sqrt{x}")],
      lines: [[O("3 · x^2 · \\sqrt{x}"), "=", O("3x^2\\sqrt{x}")]],
      final: ["3x^2\\sqrt{x}"]
    }, { grey: true });
    cheer();
  }
], { accent: "purple", pc: { narrow: false }, phone: { narrow: true } });
