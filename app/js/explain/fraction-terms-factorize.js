import { brickExplanation } from "./bricks.js";
// Factorise first, then cancel; rows only (term transformation has no pictures). Overview: the task and the rule of
// cancelling uv/uw = v/w: only a factor that stands above and below can be cancelled. Then the easy task
// (3x + 6)/(x² + 2x) = 3/x in three steps: factorise the numerator (factor out 3), factorise the denominator (factor out
// x), cancel (x + 2). Then a task on the level of the grade, (x² − 9)/(2x² + 6x) = (x − 3)/(2x), in the same three
// steps; the numerator with the 3rd binomial formula.
// Letters: a and b are the terms of the binomial formula (as in binomial-formulas-terms); the distributive law and the
// rule of cancelling are written with u, v, w (u the common factor), so that a letter means one thing.
// Colors: as in order-of-operations, each step colors only its own part (on top, in the rows, in the result); the rest
// is black, on top grey. The factor taken out of numerator or denominator is blue (as in the factor-out-*
// explanations), its rests black; the bracket that is cancelled is orange, only in the overview and when cancelling.
// a of the binomial formula purple, b green (never yellow next to orange). On top, the parts that give the factor (or a and b) are colored.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const F = t => `\\st{blue}{${t}}`;     // the factor taken out
const C = t => `\\st{orange}{${t}}`;   // the bracket that is cancelled (and its parts)
const A = t => `\\st{purple}{${t}}`;   // a of the binomial formula
const B = t => `\\st{green}{${t}}`;    // b of the binomial formula
const fraction = (numerator, denominator) => `\\dfrac{${numerator}}{${denominator}}`;
const gone = t => `\\cancel{${t}}`;    // cancelled (crossed out in its color)

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

export default brickExplanation([
  // overview: the task and the rule of cancelling
  ({ board, cheer }) => {
    board({
      top: [fraction("3x + 6", "x^2 + 2x")],
      lines: [[fraction(`${C("u")} · v`, `${C("u")} · w`), "=", fraction("v", "w")]]
    });
    cheer();
  },
  // factorise the numerator: factor out 3, the rests x and 2 form the bracket
  ({ board, cheer }) => {
    board({
      top: [fraction(`${F("3")}x + ${F("6")}`, "x^2 + 2x")],
      lines: [["3x", "=", `${F("3")} · x`], ["6", "=", `${F("3")} · 2`],
        ["3x + 6", "=", `${F("3")}(x + 2)`]],
      result: [fraction(`${F("3")}(x + 2)`, "x^2 + 2x")]
    }, { grey: true });
    cheer();
  },
  // factorise the denominator: factor out x (2x = x · 2, commutative law)
  ({ board, cheer }) => {
    board({
      top: [fraction("3(x + 2)", `${F("x^2")} + 2${F("x")}`)],
      lines: [["x^2", "=", `${F("x")} · x`], ["2x", "=", `${F("x")} · 2`],
        ["x^2 + 2x", "=", `${F("x")}(x + 2)`]],
      result: [fraction("3(x + 2)", `${F("x")}(x + 2)`)]
    }, { grey: true });
    cheer();
  },
  // cancel the common factor (x + 2)
  ({ board, cheer }) => {
    board({
      top: [fraction(`3${C("(x + 2)")}`, `x${C("(x + 2)")}`)],
      lines: [[fraction(`3${C(gone("(x + 2)"))}`, `x${C(gone("(x + 2)"))}`), "=", fraction("3", "x")]],
      final: [fraction("3", "x")]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: the numerator with the 3rd binomial formula
  ({ M, board, cheer }) => {
    board({
      top: [fraction(`${A("x^2")} - ${B("9")}`, "2x^2 + 6x")],
      lines: [
        [`${A("a")}^2 - ${B("b")}^2`, "=", `(${A("a")} + ${B("b")})(${A("a")} - ${B("b")})`],
        [B("9"), "=", B("3^2")],
        [A("a"), "=", A("x")],
        [B("b"), "=", B("3")],
        ...equal(M, `${A("x")}^2 - ${B("3")}^2`, `(${A("x")} + ${B("3")})(${A("x")} - ${B("3")})`)
      ],
      result: [fraction(`(${A("x")} + ${B("3")})(${A("x")} - ${B("3")})`, "2x^2 + 6x")]
    }, { grey: true });
    cheer();
  },
  // factorise the denominator: split the numbers, swap round, factor out 2x
  ({ M, board, cheer }) => {
    board({
      top: [fraction("(x + 3)(x - 3)", `${F("2x^2")} + ${F("6x")}`)],
      lines: [["2x^2", "=", `${F("2")} · ${F("x")} · x`], ["=", `${F("2x")} · x`], ["6x", "=", `${F("2")} · 3 · ${F("x")}`],
        ["=", `${F("2x")} · 3`], ...equal(M, "2x^2 + 6x", `${F("2x")}(x + 3)`)],
      result: [fraction("(x + 3)(x - 3)", `${F("2x")}(x + 3)`)]
    }, { grey: true });
    cheer();
  },
  // cancel the common factor (x + 3)
  ({ board, cheer }) => {
    board({
      top: [fraction(`${C("(x + 3)")}(x - 3)`, `2x${C("(x + 3)")}`)],
      lines: [[fraction(`${C(gone("(x + 3)"))}(x - 3)`, `2x${C(gone("(x + 3)"))}`), "=", fraction("x - 3", "2x")]],
      final: [fraction("x - 3", "2x")]
    }, { grey: true });
    cheer();
  }
], { accent: "red", pc: { narrow: false }, phone: { narrow: true } });
