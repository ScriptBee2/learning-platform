import { brickExplanation } from "./bricks.js";
// Cancelling a fraction of terms, rows only (term transformation has no pictures). Overview: the task and the rule
// ab/ac = b/c: a factor that stands above and below goes. Then the easy task 6x/9x = 2/3 in two steps: find
// the common factor (split the number, then swap round to 3x · rest, one row each), cancel. Then a task on the level
// of the grade with a bracket and a power, 4x(x − 1)/(6(x − 1)²) = 2x/(3(x − 1)), in three steps: split (4 = 2 · 2, 6 = 2 · 3,
// (x − 1)² = (x − 1)(x − 1), one row each), swap round, cancel.
// Letters as in the module: a is the factor. Colors as in the factor-out-* explanations: the common factor blue, the
// rests green (only in the overview). As in order-of-operations, each step colors only its own part (on top, in the
// rows, in the result): the common factor; the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const F = t => `\\st{blue}{${t}}`;     // the common factor
const R = t => `\\st{green}{${t}}`;    // a rest
const fraction = (numerator, denominator) => `\\dfrac{${numerator}}{${denominator}}`;
const gone = t => `\\cancel{${t}}`;    // cancelled (crossed out in its color)

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({
      top: [fraction("6x", "9x")],
      lines: [[fraction(`${F("a")} · ${R("b")}`, `${F("a")} · ${R("c")}`), "=", fraction(R("b"), R("c"))]]
    });
    cheer();
  },
  // find the common factor: split the numbers (6 = 3 · 2, 9 = 3 · 3), then swap round to 3x · rest
  ({ board, cheer }) => {
    board({
      top: [fraction(F("6x"), F("9x"))],
      lines: [["6x", "=", `${F("3")} · 2 · ${F("x")}`], ["=", `${F("3x")} · 2`],
        ["9x", "=", `${F("3")} · 3 · ${F("x")}`], ["=", `${F("3x")} · 3`]],
      result: [fraction(`${F("3x")} · 2`, `${F("3x")} · 3`)]
    }, { grey: true });
    cheer();
  },
  // cancel 3x
  ({ board, cheer }) => {
    board({
      top: [fraction(`${F("3x")} · 2`, `${F("3x")} · 3`)],
      lines: [[fraction(`${F(gone("3x"))} · 2`, `${F(gone("3x"))} · 3`), "=", fraction("2", "3")]],
      final: [fraction("2", "3")]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: split the numbers and the power, one row each
  ({ board, cheer }) => {
    board({
      top: [fraction(`${F("4")}x${F("(x - 1)")}`, F("6(x - 1)^2"))],
      lines: [["4", "=", `${F("2")} · 2`], ["6", "=", `${F("2")} · 3`],
        ["(x - 1)^2", "=", `${F("(x - 1)")}(x - 1)`]],
      result: [fraction(`${F("2")} · 2x${F("(x - 1)")}`, `${F("2")} · 3${F("(x - 1)")}(x - 1)`)]
    }, { grey: true });
    cheer();
  },
  // swap round: the common factor 2(x − 1) in front (commutative law)
  ({ M, board, cheer }) => {
    const top = `${F("2")} · 2x${F("(x - 1)")}`;
    const bottom = `${F("2")} · 3${F("(x - 1)")}(x - 1)`;
    board({
      top: [fraction(top, bottom)],
      lines: [...equal(M, top, `${F("2(x - 1)")} · 2x`), ...equal(M, bottom, `${F("2(x - 1)")} · 3(x - 1)`)],
      result: [fraction(`${F("2(x - 1)")} · 2x`, `${F("2(x - 1)")} · 3(x - 1)`)]
    }, { grey: true });
    cheer();
  },
  // cancel 2(x − 1)
  ({ M, board, cheer }) => {
    board({
      top: [fraction(`${F("2(x - 1)")} · 2x`, `${F("2(x - 1)")} · 3(x - 1)`)],
      lines: equal(M, fraction(`${F(gone("2(x - 1)"))} · 2x`, `${F(gone("2(x - 1)"))} · 3(x - 1)`),
        fraction("2x", "3(x - 1)")),
      final: [fraction("2x", "3(x - 1)")]
    }, { grey: true });
    cheer();
  }
], { accent: "red", pc: { narrow: false }, phone: { narrow: true } });
