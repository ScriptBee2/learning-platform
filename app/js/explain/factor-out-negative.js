import { brickExplanation } from "./bricks.js";
// Factoring out a negative factor, rows only (term transformation has no pictures). Overview: the task and the rule
// −ab + ac = −a(b − c): the minus goes in front of the bracket (so the bracket starts without a minus), the signs in
// the bracket turn. Then the easy task −4x + 8: find the common factor −4 (each term written as (−4) · rest, the rest
// of 8 is 8 : (−4) = −2), factor it out (+ (−2) becomes − 2). Then a task on the level of the grade with two variables
// and two minus signs, −6x² − 9xy = −3x(2x + 3y), in three steps: first − 9xy is written as + (−9xy) and both terms
// split into factors (x² = x · x, so only one x is in both), then the rests, then factor it out.
// Colors (the same in all factor-out-* explanations): the common factor blue, the rests that go into the bracket
// green; the sign that turns red. As in order-of-operations, each step colors only its own part (on top, in the rows,
// in the result); the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box. narrow: the phone breaks a long row before its "=".

const F = t => `\\st{blue}{${t}}`;    // the common factor
const R = t => `\\st{green}{${t}}`;   // a rest (into the bracket)
const S = t => `\\st{red}{${t}}`;     // the sign that turns

// a row "left = right": on the phone in two rows (the right side below, after its "=")
const equal = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({ top: ["-4x + 8"], lines: [[`-${F("a")}${R("b")} ${S("+")} ${F("a")}${R("c")}`, "=", `${F("-a")}(${R("b")} ${S("-")} ${R("c")})`]] });
    cheer();
  },
  // find the common factor: −4; the rest of 8 is 8 : (−4) = −2
  ({ board, cheer }) => {
    board({
      top: [`${F("-4")}x + ${F("8")}`],
      lines: [["-4x", "=", `${F("(-4)")} · x`], ["8 : (-4)", "=", "-2"], ["8", "=", `${F("(-4)")} · (-2)`]],
      result: [`${F("(-4)")} · x + ${F("(-4)")} · (-2)`]
    }, { grey: true });
    cheer();
  },
  // factor it out: + (−2) is − 2
  ({ M, board, cheer }) => {
    const sum = `${F("(-4)")} · x + ${F("(-4)")} · (-2)`;
    board({
      top: [sum],
      lines: [...equal(M, sum, `${F("-4")}(x + (-2))`), [`= ${F("-4")}(x ${S("-")} 2)`]],
      final: ["-4(x - 2)"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: − 9xy is + (−9xy); both terms in factors, only one x is in both
  ({ M, board, cheer }) => {
    board({
      top: [`${F("-6x^2")} ${F("-")} ${F("9x")}y`],
      lines: [
        ...equal(M, "-6x^2 - 9xy", "-6x^2 + (-9xy)"),
        ["-6x^2", "=", `${F("(-3)")} · 2 · ${F("x")} · x`],
        ["-9xy", "=", `${F("(-3)")} · 3 · ${F("x")} · y`]
      ],
      result: [F("-3x")]
    }, { grey: true });
    cheer();
  },
  // find the rests
  ({ board, cheer }) => {
    board({
      top: ["-6x^2 + (-9xy)"],
      lines: [["-6x^2", "=", `(-3x) · ${R("2x")}`], ["-9xy", "=", `(-3x) · ${R("3y")}`]],
      result: [`(-3x) · ${R("2x")} + (-3x) · ${R("3y")}`]
    }, { grey: true });
    cheer();
  },
  // factor it out: the minus of the task has turned into the plus in the bracket
  ({ M, board, cheer }) => {
    const sum = `${F("(-3x)")} · 2x + ${F("(-3x)")} · 3y`;
    board({ top: [sum], lines: equal(M, sum, `${F("-3x")}(2x ${S("+")} 3y)`), final: ["-3x(2x + 3y)"] }, { grey: true });
    cheer();
  }
], { accent: "blue", pc: { narrow: false }, phone: { narrow: true } });
