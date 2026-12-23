import { brickExplanation } from "./bricks.js";
import { texLabel } from "./katex-lines.js";
// Order of operations: brackets, powers, multiply and divide, add and subtract. One task through all steps:
// (1 + 4) · 3² − 6 = 5 · 3² − 6 = 5 · 9 − 6 = 45 − 6 = 39.
// One color per tier, the same in every step: red = brackets, purple = powers, blue = multiply/divide,
// green = add/subtract. The overview shows the stairs of the four tiers (bilder.md) beside the task in the same
// colors; the steps after it are rows only, in the layout of the solution stage (S.board, sceneLines).
// One layout sheet per stage: PC stairs beside the task, phone below it. stairs: size of the picture (units = px),
// left edge, width of a step, top of the highest step, rise per step, bottom; label: distance of the sign below the
// top of its step.
const PC = {
  stairs: { width: 300, height: 200, x: 10, step: 70, top: 12, rise: 42, bottom: 190, label: 24 },
  beside: true
};
const PHONE = {
  stairs: { width: 260, height: 176, x: 6, step: 62, top: 8, rise: 38, bottom: 170, label: 22 },
  beside: false
};

// the four tiers from the top step to the bottom one: color word and sign on the step
const TIERS = [
  ["red", "(\\;\\;)"],
  ["purple", "a^n"],
  ["blue", "\\cdot \\;\\; \\div"],
  ["green", "+ \\;\\; -"]
];

const TASK = "\\st{red}{(1 + 4)} \\st{blue}{\\cdot} \\st{purple}{3^2} \\st{green}{-} 6";

export default brickExplanation([
  // overview: the stairs, the task with its parts in the colors of their tiers
  async ({ D, M, board, cheer }) => {
    const S = M.stairs;
    board({ top: TASK }, { picture: `0 0 ${S.width} ${S.height}`, beside: M.beside });
    for (const [i, [tone, sign]] of TIERS.entries()) {
      const g = D.el("g", { opacity: 0 });
      const x = S.x + i * S.step;
      const y = S.top + i * S.rise;
      D.el("rect", { x, y, width: S.step, height: S.bottom - y, rx: 4, class: `tier tier--${tone}` }, g);
      texLabel(D, x + S.step / 2, y + S.label, sign, { tone, parent: g });
      await D.fadeIn(g, 320);
      await D.wait(120);
    }
    cheer();
  },
  // brackets first
  async ({ board, cheer }) => {
    board({
      top: ["\\st{red}{(1 + 4)} \\cdot 3^2 - 6"],
      lines: [[["red", "1 + 4"], "=", ["red", "5"]]],
      result: [["red", "5"], " · 3^2 − 6"]
    }, { grey: true });
    cheer();
  },
  // powers before multiplying
  async ({ board, cheer }) => {
    board({
      top: ["5 \\cdot \\st{purple}{3^2} - 6"],
      lines: [[["purple", "3^2"], "=", ["purple", "3 · 3"]], ["= ", ["purple", "9"]]],
      result: ["5 · ", ["purple", "9"], " − 6"]
    }, { grey: true });
    cheer();
  },
  // multiply before subtracting
  async ({ board, cheer }) => {
    board({
      top: ["\\st{blue}{5 \\cdot 9} - 6"],
      lines: [[["blue", "5 · 9"], "=", ["blue", "45"]]],
      result: [["blue", "45"], " − 6"]
    }, { grey: true });
    cheer();
  },
  // subtract last
  async ({ board, cheer }) => {
    board({
      top: ["\\st{green}{45 - 6}"],
      lines: [[["green", "45 − 6"], "=", ["green", "39"]]],
      final: ["39"]
    }, { grey: true });
    cheer();
  },
  // all together: the whole calculation, the result of each tier in its color
  async ({ board, cheer }) => {
    board({
      top: ["(1 + 4) \\cdot 3^2 - 6"],
      lines: [
        ["= ", ["red", "5"], " · 3^2 − 6"],
        ["= 5 · ", ["purple", "9"], " − 6"],
        ["= ", ["blue", "45"], " − 6"]
      ],
      final: ["39"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
