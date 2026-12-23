import { brickExplanation } from "./bricks.js";
// Rationalising the denominator, rows only (term transformation has no pictures). Overview: the task and the rule
// a/√b = a · √b / (√b · √b) = a√b / b. Then the easy task 3/√5 = 3√5/5 (the example of the rule card): expand with
// √5, work out the denominator (a root times itself). Then a task on the level of the grade, 6/√2 = 3√2, in the same
// steps and one more: cancel.
// Colors: the root in the denominator that has to go red, what the fraction is expanded with blue (what comes in has
// its own color), the numbers that are cancelled green. Each step colors only its own part; the rest is black, on top
// grey. Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js).

const W = t => `\\st{red}{${t}}`;     // the root in the denominator (has to go)
const E = t => `\\st{blue}{${t}}`;    // expanded with
const K = t => `\\st{green}{${t}}`;   // cancelled
const fraction = (numerator, denominator) => `\\dfrac{${numerator}}{${denominator}}`;

// expand a/√b with √b
const expand = (a, b) => fraction(`${a} · ${E(`\\sqrt{${b}}`)}`, `${W(`\\sqrt{${b}}`)} · ${E(`\\sqrt{${b}}`)}`);
const expanded = (a, b) => fraction(`${a} · \\sqrt{${b}}`, W(`\\sqrt{${b}} · \\sqrt{${b}}`));

export default brickExplanation([
  // overview: the task and the rule
  ({ board, cheer }) => {
    board({
      top: [fraction("3", "\\sqrt{5}")],
      lines: [[fraction("a", W("\\sqrt{b}")), "=", expand("a", "b")], ["=", fraction("a\\sqrt{b}", "b")]]
    });
    cheer();
  },
  // expand with √5
  ({ board, cheer }) => {
    board({
      top: [fraction("3", W("\\sqrt{5}"))],
      lines: [[fraction("3", W("\\sqrt{5}")), "=", expand("3", "5")]],
      result: [expand("3", "5")]
    }, { grey: true });
    cheer();
  },
  // the denominator: a root times itself
  ({ board, cheer }) => {
    board({
      top: [expanded("3", "5")],
      lines: [[W("\\sqrt{5} · \\sqrt{5}"), "=", W("5")]],
      final: [fraction("3\\sqrt{5}", "5")]
    }, { grey: true });
    cheer();
  },
  // the task on the level of the grade: expand with √2
  ({ board, cheer }) => {
    board({
      top: [fraction("6", W("\\sqrt{2}"))],
      lines: [[fraction("6", W("\\sqrt{2}")), "=", expand("6", "2")]],
      result: [expand("6", "2")]
    }, { grey: true });
    cheer();
  },
  // the denominator: a root times itself
  ({ board, cheer }) => {
    board({
      top: [expanded("6", "2")],
      lines: [[W("\\sqrt{2} · \\sqrt{2}"), "=", W("2")]],
      result: [fraction("6\\sqrt{2}", W("2"))]
    }, { grey: true });
    cheer();
  },
  // cancel 6 and 2 by 2
  ({ board, cheer }) => {
    board({
      top: [fraction(`${K("6")}\\sqrt{2}`, K("2"))],
      lines: [[fraction(`${K("6")}\\sqrt{2}`, K("2")), "=", `${K("3")}\\sqrt{2}`]],
      final: ["3\\sqrt{2}"]
    }, { grey: true });
    cheer();
  }
], { accent: "purple" });
