import { brickExplanation } from "./bricks.js";
import { textTex } from "./katex-lines.js";
// The domain of a fraction of terms, rows only (term transformation has no pictures). Overview: the task and the rule:
// the denominator must not be 0, D = ℝ without the numbers that make it 0. Then the easy task 5/(x − 3) in two steps:
// set the denominator to 0 and solve (x = 3), give the domain. Then a task on the level of the grade with x² in the
// denominator, (x + 5)/(2x² − 8x), in three steps: set the denominator to 0 and factor out 2x (each term as 2x · rest), set each factor to 0
// (zero product rule), give the domain.
// Colors: the denominator red; the common factor blue as in the factor-out-* explanations, the other factor green
// (only when each factor is set to 0); the step on both sides yellow.
// Solving an equation: the equation with the step after the bar („| + 3“), below it the result worked out directly
// (the changed numbers yellow); the step is never written into both sides. As in order-of-operations,
// each step colors only its own part (on top, in the rows, in the result); the rest is black, on top grey.
// Words on the stage (denominator, "or") and the separator of a set come from the labels (D.t).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box.

const N = t => `\\st{red}{${t}}`;      // the denominator
const B = t => `\\st{yellow}{${t}}`;   // done on both sides
const op = t => `\\quad \\mid ${B(t)}`; // the step on both sides after the bar
const F = t => `\\st{blue}{${t}}`;     // the factor 2x
const R = t => `\\st{green}{${t}}`;    // the other factor x − 4
const fraction = (numerator, denominator) => `\\dfrac{${numerator}}{${denominator}}`;
const word = (D, key) => textTex(` ${D.t(key)} `);
const domain = (D, numbers) => `D = \\mathbb{R} \\setminus \\{${numbers.join(D.t("setSeparator"))}\\}`;

export default brickExplanation([
  // overview: the task and the rule
  ({ D, board, cheer }) => {
    board({
      top: [fraction("5", "x - 3")],
      lines: [[`${N(textTex(D.t("denominator")))} \\neq 0`], [domain(D, ["\\ldots"])]]
    });
    cheer();
  },
  // set the denominator to 0 and solve
  ({ board, cheer }) => {
    board({
      top: [fraction("5", N("x - 3"))],
      lines: [[N("x - 3"), "=", `0${op("+ 3")}`]],
      result: [`x = ${B("3")}`]
    }, { grey: true });
    cheer();
  },
  // give the domain: all numbers without 3
  ({ D, board, cheer }) => {
    board({ top: ["x = 3"], final: [domain(D, ["3"])] });
    cheer();
  },
  // the task on the level of the grade: set the denominator to 0, factor out 2x (2x² = 2x · x, 8x = 2x · 4), so that
  // the zero product rule can be used
  ({ board, cheer }) => {
    board({
      top: [fraction("x + 5", N("2x^2 - 8x"))],
      lines: [[N("2x^2 - 8x"), "=", "0"], ["2x^2", "=", `${F("2x")} · x`], ["8x", "=", `${F("2x")} · 4`],
        [`${F("2x")}(x - 4)`, "=", "0"]],
      result: [`${F("2x")}(x - 4) = 0`]
    }, { grey: true });
    cheer();
  },
  // set each factor to 0 (zero product rule)
  ({ D, board, cheer }) => {
    board({
      top: [`${F("2x")}${R("(x - 4)")} = 0`],
      lines: [[F("2x"), "=", `0${op("\\div 2")}`], ["x", "=", B("0")], [R("x - 4"), "=", `0${op("+ 4")}`],
        ["x", "=", B("4")]],
      result: [`x = ${B("0")}${word(D, "or")}x = ${B("4")}`]
    }, { grey: true });
    cheer();
  },
  // give the domain: all numbers without 0 and 4
  ({ D, board, cheer }) => {
    board({ top: [`x = 0${word(D, "or")}x = 4`], final: [domain(D, ["0", "4"])] });
    cheer();
  }
], { accent: "red", pc: {}, phone: {} });
