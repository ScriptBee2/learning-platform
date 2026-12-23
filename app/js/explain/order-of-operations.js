import { brickExplanation } from "./bricks.js";
import { texLabel, textTex } from "./katex-lines.js";
// Order of operations with colored numbers: each tier has a color (bracket, power, point, line). The sign a row
// calculates next carries the color of its tier (a bracket or a power: the whole of it), and so does its result.
// One task, worked out one tier per step (bracket, power, point, line), then all steps together in one piece. As in
// the mock test: on top the task, all grey but the part of this tier; in the middle only that part, worked out;
// below the task with its result. A number that is not needed in a row any more is black again.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the task on top, the rows,
// the result (only the number: it stands centred in its own box, not under the „=“ of the rows). The first scene
// (overview) is only the picture of the four tiers, the last scene ends in the box.
// stairs: four bars below each other, each further right, the name of the tier inside (units of the picture = px).
const SHEET = {
  picture: [330, 242],
  stairs: { x0: 10, dx: 30, width: 220, y0: 10, dy: 58, height: 48 }
};

export default brickExplanation([
  // Overview: the four tiers as stairs, from top to bottom
  async ({ D, M, board, cheer }) => {
    const [width, height] = M.picture;
    board({}, { picture: `0 0 ${width} ${height}` });
    const S = M.stairs;
    const tiers = [["red", "brackets"], ["purple", "powers"], ["blue", "point"], ["green", "line"]];
    for (const [i, [tier, word]] of tiers.entries()) {
      const g = D.el("g", { opacity: 0 });
      const x = S.x0 + i * S.dx, y = S.y0 + i * S.dy;
      D.el("rect", { x, y, width: S.width, height: S.height, rx: 8, class: "tier tier--" + tier }, g);
      texLabel(D, x + S.width / 2, y + S.height / 2, textTex((i + 1) + ". " + D.t(word)), { tone: tier, parent: g });
      await D.fadeIn(g, 380);
      await D.wait(200);
    }
    cheer();
  },
  // one task, one tier per step: the bracket …
  async ({ board, cheer }) => {
    board({ top: [["red", "(2 + 1)"], " · 3² − 4"], lines: [[["red", "(2 + 1)"], "=", ["red", "3"]]],
      result: [["red", "3"], " · 3² − 4"] }, { grey: true });
    cheer();
  },
  // … the power …
  async ({ board, cheer }) => {
    board({ top: ["3 · ", ["purple", "3²"], " − 4"], lines: [[["purple", "3²"], "=", ["purple", "9"]]],
      result: ["3 · ", ["purple", "9"], " − 4"] }, { grey: true });
    cheer();
  },
  // … the point …
  async ({ board, cheer }) => {
    board({ top: [["blue", "3 · 9"], " − 4"], lines: [[["blue", "3 · 9"], "=", ["blue", "27"]]],
      result: [["blue", "27"], " − 4"] }, { grey: true });
    cheer();
  },
  // … the line
  async ({ board, cheer }) => {
    board({ top: [["green", "27 − 4"]], lines: [[["green", "27 − 4"], "=", ["green", "23"]]], result: [["green", "23"]] }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [["red", "(2 + 1)"], " · 3² − 4"],
      lines: [
        ["= 3 · ", ["purple", "3²"], " − 4"],
        ["= ", ["blue", "3 · 9"], " − 4"],
        ["= ", ["green", "27 − 4"]]
      ],
      final: ["23"]
    });
    cheer();
  }
], { accent: "blue", pc: SHEET, phone: SHEET });
