import { brickExplanation } from "./bricks.js";
// Variable as a factor: divide both sides by the factor, rows only (term transformation has no pictures). Overview:
// the task and the rule a · x = b | ÷ a gives x = b/a. Then the easy task 3x = 12: divide both sides by 3 and work it
// out in the same step (times 3 and divided by 3 cancel), x = 4. Then a formula from physics on the level of the grade,
// the potential energy E = m · g · h solved for h (letters other than a and b of the rule): divide by m · g (two
// factors at once, the result already worked out: E/(m · g) = h), swap the sides.
// Colors as in order-of-operations: the piece that has to go red, what is done on both sides yellow (balancing), and
// the result row shows the task worked out, the worked-out parts yellow; the variable that is swapped to the left
// green. Each step colors only its own part; the rest is black, on
// top grey. Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the equation on
// top, the rows, the result; the last step of each task ends in the box.
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| ÷ 3“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// \div is written per language by core/math.js („:“ or „÷“); narrow: the phone breaks a long row before
// its "=".

const G = t => `\\st{red}{${t}}`;     // the piece that has to go
const B = t => `\\st{yellow}{${t}}`;  // done on both sides
const V = t => `\\st{green}{${t}}`;   // the variable, swapped to the left
const row = (M, left, right) => (M.narrow ? [[left], ["=", right]] : [[left, "=", right]]);

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({
      top: ["3x = 12"],
      lines: [[`${G("a")} · x`, "=", `b \\quad \\mid ${B("\\div a")}`], ["x", "=", `\\dfrac{b}{${G("a")}}`]]
    });
    cheer();
  },
  // divide both sides by 3: times 3 and divided by 3 cancel, x = 4
  ({ board, cheer }) => {
    board({
      top: [`${G("3")}x = 12`],
      lines: [[`${G("3")}x`, "=", `12 \\quad \\mid ${B("\\div 3")}`], [B("x"), "=", B("4")]],
      final: ["x = 4"]
    }, { grey: true });
    cheer();
  },
  // the formula on the level of the grade: divide both sides by m · g; on the right m · g cancels, the left is a fraction
  ({ M, board, cheer }) => {
    board({
      top: [`E = ${G("m · g")} · h`],
      lines: row(M, "E", `${G("m · g")} · h \\quad \\mid ${B("\\div (m · g)")}`),
      result: [`${B("\\dfrac{E}{m · g}")} = ${B("h")}`]
    }, { grey: true });
    cheer();
  },
  // swap the sides: h on the left
  ({ board, cheer }) => {
    board({
      top: [`\\dfrac{E}{m · g} = ${V("h")}`],
      lines: [[V("h"), "=", "\\dfrac{E}{m · g}"]],
      final: ["h = \\dfrac{E}{m · g}"]
    }, { grey: true });
    cheer();
  }
], { accent: "indigo", pc: { narrow: false }, phone: { narrow: true } });
