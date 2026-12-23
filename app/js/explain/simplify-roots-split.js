import { brickExplanation } from "./bricks.js";
// Simplifying a root by splitting a product, rows only (term transformation has no pictures). Overview: the task and
// the rule √(a · b) = √a · √b (multiplying roots backwards). Then the easy task √12 = 2√3: find the square number
// (12 = 4 · 3), split the root, take the root of 4. Then a task on the level of the grade with a number in front,
// 3√50 = 15√2, in the same steps and one more: multiply the numbers in front of the root.
// Colors (the same in all simplify-roots-* explanations): the number that is split green, the square number and its
// root blue, the numbers in front of the root that are multiplied orange. As in order-of-operations, each step colors
// only its own part (on top, in the rows, in the result); the rest is black, on top grey.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result; the last step of each task ends in the box.

const N = t => `\\st{green}{${t}}`;   // the number that is split
const Q = t => `\\st{blue}{${t}}`;    // the square number and its root
const O = t => `\\st{orange}{${t}}`;  // the numbers in front of the root

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({ top: ["\\sqrt{12}"], lines: [[`\\sqrt{${Q("a")} · b}`, "=", `\\sqrt{${Q("a")}} · \\sqrt{b}`]] });
    cheer();
  },
  // find the square number: 12 = 4 · 3
  ({ board, cheer }) => {
    board({ top: [`\\sqrt{${N("12")}}`], lines: [[N("12"), "=", `${Q("4")} · 3`]], result: [`\\sqrt{${Q("4")} · 3}`] },
      { grey: true });
    cheer();
  },
  // split the root: each factor gets its own root
  ({ board, cheer }) => {
    board({
      top: [`\\sqrt{${Q("4")} · 3}`],
      lines: [[`\\sqrt{${Q("4")} · 3}`, "=", `\\sqrt{${Q("4")}} · \\sqrt{3}`]],
      result: [`\\sqrt{${Q("4")}} · \\sqrt{3}`]
    }, { grey: true });
    cheer();
  },
  // take the root of 4; the 3 stays under the root
  ({ board, cheer }) => {
    board({
      top: [`${Q("\\sqrt{4}")} · \\sqrt{3}`],
      lines: [[Q("\\sqrt{4}"), "=", Q("2")], [`${Q("2")} · \\sqrt{3}`, "=", `${Q("2")}\\sqrt{3}`]],
      final: ["2\\sqrt{3}"]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: a number in front of the root; find the square number: 50 = 25 · 2
  ({ board, cheer }) => {
    board({ top: [`3\\sqrt{${N("50")}}`], lines: [[N("50"), "=", `${Q("25")} · 2`]], result: [`3\\sqrt{${Q("25")} · 2}`] },
      { grey: true });
    cheer();
  },
  // split the root; 3√… is 3 · √…
  ({ board, cheer }) => {
    board({
      top: [`3\\sqrt{${Q("25")} · 2}`],
      lines: [[`3\\sqrt{${Q("25")} · 2}`, "=", `3 · \\sqrt{${Q("25")}} · \\sqrt{2}`]],
      result: [`3 · \\sqrt{${Q("25")}} · \\sqrt{2}`]
    }, { grey: true });
    cheer();
  },
  // take the root of 25; the 2 stays under the root
  ({ board, cheer }) => {
    board({
      top: [`3 · ${Q("\\sqrt{25}")} · \\sqrt{2}`],
      lines: [[Q("\\sqrt{25}"), "=", Q("5")]],
      result: [`3 · ${Q("5")} · \\sqrt{2}`]
    }, { grey: true });
    cheer();
  },
  // multiply the numbers in front of the root
  ({ board, cheer }) => {
    board({
      top: [`${O("3 · 5")} · \\sqrt{2}`],
      lines: [[O("3 · 5"), "=", O("15")], [`${O("15")} · \\sqrt{2}`, "=", `${O("15")}\\sqrt{2}`]],
      final: ["15\\sqrt{2}"]
    }, { grey: true });
    cheer();
  }
], { accent: "purple" });
