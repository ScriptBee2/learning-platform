import { brickExplanation } from "./bricks.js";
// Simplifying a root by splitting a quotient, rows only (term transformation has no pictures). Overview: the task and
// the rule √(a/b) = √a / √b (dividing roots backwards). Then the easy task √(16/9) = 4/3: split the root, take both
// roots. Then a task on the level of the grade, √(8/25) = 2√2/5, where only the denominator is a square number: split
// the root, take the root of the denominator, then the numerator as in simplify-roots-split, one step each: find
// the square number (8 = 4 · 2), split the root, take the root of 4.
// Colors: the numerator green, the denominator purple (as in the fraction explanations), the square number in the
// numerator blue (as in simplify-roots-split). Each step colors only its own part; the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js).

const Z = t => `\\st{green}{${t}}`;   // numerator
const D = t => `\\st{purple}{${t}}`;  // denominator
const Q = t => `\\st{blue}{${t}}`;    // the square number in the numerator
const fraction = (numerator, denominator) => `\\dfrac{${numerator}}{${denominator}}`;

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({
      top: [`\\sqrt{${fraction("16", "9")}}`],
      lines: [[`\\sqrt{${fraction(Z("a"), D("b"))}}`, "=", fraction(`\\sqrt{${Z("a")}}`, `\\sqrt{${D("b")}}`)]]
    });
    cheer();
  },
  // split the root: numerator and denominator each get their own root
  ({ board, cheer }) => {
    const whole = `\\sqrt{${fraction(Z("16"), D("9"))}}`;
    const split = fraction(`\\sqrt{${Z("16")}}`, `\\sqrt{${D("9")}}`);
    board({ top: [whole], lines: [[whole, "=", split]], result: [split] }, { grey: true });
    cheer();
  },
  // take both roots
  ({ board, cheer }) => {
    board({
      top: [fraction(Z("\\sqrt{16}"), D("\\sqrt{9}"))],
      lines: [[Z("\\sqrt{16}"), "=", Z("4")], [D("\\sqrt{9}"), "=", D("3")]],
      final: [fraction("4", "3")]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: split the root
  ({ board, cheer }) => {
    const whole = `\\sqrt{${fraction(Z("8"), D("25"))}}`;
    const split = fraction(`\\sqrt{${Z("8")}}`, `\\sqrt{${D("25")}}`);
    board({ top: [whole], lines: [[whole, "=", split]], result: [split] }, { grey: true });
    cheer();
  },
  // the denominator: √25 = 5
  ({ board, cheer }) => {
    board({
      top: [fraction("\\sqrt{8}", D("\\sqrt{25}"))],
      lines: [[D("\\sqrt{25}"), "=", D("5")]],
      result: [fraction("\\sqrt{8}", D("5"))]
    }, { grey: true });
    cheer();
  },
  // the numerator: 8 is no square number, but holds the square number 4
  ({ board, cheer }) => {
    board({
      top: [fraction(`\\sqrt{${Z("8")}}`, "5")],
      lines: [[Z("8"), "=", `${Q("4")} · 2`]],
      result: [fraction(`\\sqrt{${Q("4")} · 2}`, "5")]
    }, { grey: true });
    cheer();
  },
  // the numerator: split the root
  ({ board, cheer }) => {
    board({
      top: [fraction(`\\sqrt{${Q("4")} · 2}`, "5")],
      lines: [[`\\sqrt{${Q("4")} · 2}`, "=", `\\sqrt{${Q("4")}} · \\sqrt{2}`]],
      result: [fraction(`\\sqrt{${Q("4")}} · \\sqrt{2}`, "5")]
    }, { grey: true });
    cheer();
  },
  // the numerator: take the root of 4; the 2 stays under the root
  ({ board, cheer }) => {
    board({
      top: [fraction(`${Q("\\sqrt{4}")} · \\sqrt{2}`, "5")],
      lines: [[Q("\\sqrt{4}"), "=", Q("2")], [`${Q("2")} · \\sqrt{2}`, "=", `${Q("2")}\\sqrt{2}`]],
      final: [fraction("2\\sqrt{2}", "5")]
    }, { grey: true });
    cheer();
  }
], { accent: "purple" });
