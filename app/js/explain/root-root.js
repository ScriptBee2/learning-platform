import { brickExplanation } from "./bricks.js";
import { rootPicture } from "./root-basics.js";
// Root of a root. One task through the whole card: √√16 (the example of the rule card). Overview with the bricks of
// root-basics (all red, like the rule cards): the first root of the 4 × 4 block is its side, 4 bricks; the 4 bricks
// laid as a square, the second root is its side, 2 bricks. Then the hidden root exponents 2 written down, multiplied
// (4th root), the 4th root taken (four equal factors 2), and all steps together in one piece.
// Colors: in the overview the inner root red (the bricks of the rule cards), the outer root orange (its square and
// side); in the rows the root exponents blue, taking the root green (as in root-basics). The step that writes the
// hidden root exponents colors the roots blue (as the taken root is green in its step): the exponents are not to be
// seen there yet.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (rootPicture, units = px); the other scenes are rows, the last ends in the box.
// Layout sheets: edge of a brick, gap between rows.
const SHEET = { pc: { root: { q: 24, rowGap: 26 } }, phone: { root: { q: 16, rowGap: 18 } } };

const written = "\\sqrt[\\scriptstyle \\st{blue}{2}]{\\sqrt[\\scriptstyle \\st{blue}{2}]{16}}";

export default brickExplanation([
  // overview: first root of the 16 bricks, the 4 bricks as a square, second root
  async ({ D, M, board, cheer }) => {
    await rootPicture(D, board, P => [
      [P.root(P.block(4, 4)), P.eq(), P.row(4), P.eq(), P.block(2, 2, "orange")],
      [P.root(P.block(2, 2, "orange")), P.eq(), P.row(2, "orange")]
    ], M.root);
    cheer();
  },
  // the root exponents written down
  async ({ board, cheer }) => {
    board({
      top: ["\\st{blue}{\\sqrt{\\sqrt{16}}}"],
      lines: [["\\st{blue}{\\sqrt{\\sqrt{16}}}", "=", written]],
      result: [written]
    }, { grey: true });
    cheer();
  },
  // the root exponents multiplied
  async ({ board, cheer }) => {
    board({
      top: [written],
      lines: [[written, "=", "\\sqrt[\\scriptstyle \\st{blue}{2 · 2}]{16}"], ["= \\sqrt[\\scriptstyle \\st{blue}{4}]{16}"]],
      result: ["\\sqrt[\\scriptstyle \\st{blue}{4}]{16}"]
    }, { grey: true });
    cheer();
  },
  // the 4th root: four equal factors
  async ({ board, cheer }) => {
    board({
      top: ["\\st{green}{\\sqrt[\\scriptstyle 4]{16}}"],
      lines: [["\\st{green}{\\sqrt[\\scriptstyle 4]{16}}", "=", "\\st{green}{\\sqrt[\\scriptstyle 4]{2 · 2 · 2 · 2}}"], ["= \\st{green}{2}"]],
      result: ["\\st{green}{2}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: ["\\sqrt{\\sqrt{16}}"],
      lines: [[`= ${written}`], ["= \\sqrt[\\scriptstyle \\st{blue}{2 · 2}]{16}"], ["= \\st{green}{\\sqrt[\\scriptstyle 4]{16}}"]],
      final: ["2"]
    });
    cheer();
  }
], { accent: "purple", ...SHEET });
