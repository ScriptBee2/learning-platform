import { brickExplanation, brickRow, rowWidth, show } from "./bricks.js";
// Root as a power. One task through the whole card: ³√(8²) = 8^? (the example of the rule card). Overview with flat
// bricks (like the powers and the rule card root-as-power.svg; here the brick is the base a, not a count):
// √a · √a = a and a^½ · a^½ = a¹ (same base: the exponents are added, ½ + ½ = 1), so √a = a^½. Then the 3rd root
// written as the exponent ⅓ (8² stays whole in a bracket), the exponents multiplied (power of a power, 2 times the
// numerator), and all steps together in one piece.
// Colors: base a red (the brick), root exponent and its exponent ⅓ blue (as the exponents of the powers), the
// exponent under the root green.
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (units = px); the other scenes are rows, the last ends in the box.
// One layout sheet per stage: bricks (see bricks.js), room of the hook of a root sign, y of the two rows, height of
// the picture, room on the left and right.
const PC = {
  bricks: { w: 56, h: 30, gap: 14, sign: 30, bracket: 16, exp: 26, q: 34, line: 46 },
  hook: 26, ys: [48, 130], height: 166, pad: 12
};
const PHONE = {
  bricks: { w: 34, h: 19, gap: 6, sign: 18, bracket: 10, exp: 18, q: 24, line: 30 },
  hook: 16, ys: [36, 100], height: 128, pad: 8
};

// The root sign over a brick: it starts in the empty room before the brick (item of { space }) and ends after it.
function rootSign(D, M, room, brick, parent) {
  const S = M.bricks, h = M.hook;
  const top = brick.top - Math.round(S.h * 0.36) - 0.3 * S.h, bottom = brick.bottom + 0.1 * S.h;
  const x = room.x, y = brick.y;
  return D.el("path", { d: `M ${x} ${y + 2} L ${x + 0.3 * h} ${y - 2} L ${x + 0.6 * h} ${bottom} L ${x + h + S.gap - 4} ${top} L ${brick.x + S.w + 6} ${top}`,
    class: "root-sign" }, parent);
}

const half = "\\tfrac{1}{2}";
const third = "\\st{blue}{\\tfrac{1}{3}}";
const root = "\\sqrt[\\scriptstyle \\st{blue}{3}]{8^{\\st{green}{2}}}";
const asked = " = 8^{?}";

export default brickExplanation([
  // overview: √a · √a = a, and a^½ · a^½ = a¹
  async ({ D, M, board, cheer }) => {
    const S = M.bricks;
    const rows = [
      [{ space: M.hook }, "red", "·", { space: M.hook }, "red", "=", "red"],
      [`red^${half}`, "·", `red^${half}`, "=", "red^1"]
    ];
    // the „=“ of both rows below each other
    const before = parts => rowWidth(parts.slice(0, parts.indexOf("=")), S) + S.gap;
    const left = Math.max(...rows.map(before));
    const right = Math.max(...rows.map(parts => rowWidth(parts, S) - before(parts)));
    board({}, { picture: `0 0 ${Math.ceil(left + right + 2 * M.pad)} ${M.height}` });
    const [roots, powers] = rows.map((parts, i) =>
      brickRow(D, parts, { x: M.pad + left - before(parts), y: M.ys[i], size: S, anchor: "start", hidden: true }));
    rootSign(D, M, roots.items[0], roots.items[1], roots.items[1].node);
    rootSign(D, M, roots.items[3], roots.items[4], roots.items[4].node);
    await show(D, roots.items.filter(item => item.kind !== "space"));
    await D.wait(300);
    await show(D, powers.items);
    cheer();
  },
  // the 3rd root as the exponent ⅓
  async ({ board, cheer }) => {
    board({
      top: [root + asked],
      lines: [[root, "=", `\\left(8^{\\st{green}{2}}\\right)^{${third}}`]],
      result: [`\\left(8^{\\st{green}{2}}\\right)^{${third}}`]
    }, { grey: true });
    cheer();
  },
  // power of a power: the exponents multiplied
  async ({ board, cheer }) => {
    const power = `\\left(8^{\\st{green}{2}}\\right)^{${third}}`;
    board({
      top: [power + asked],
      lines: [[power, "=", `8^{\\st{green}{2} · ${third}}`], ["= 8^{\\tfrac{\\st{green}{2} · \\st{blue}{1}}{\\st{blue}{3}}}"],
        ["= 8^{\\tfrac{\\st{green}{2}}{\\st{blue}{3}}}"]],
      result: ["8^{\\tfrac{\\st{green}{2}}{\\st{blue}{3}}}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box
  async ({ board, cheer }) => {
    board({
      top: [root + asked],
      lines: [[root, "=", `\\left(8^{\\st{green}{2}}\\right)^{${third}}`], [`= 8^{\\st{green}{2} · ${third}}`],
        ["= 8^{\\tfrac{\\st{green}{2}}{\\st{blue}{3}}}"]],
      final: ["\\sqrt[\\scriptstyle 3]{8^2} = 8^{\\tfrac{2}{3}}"]
    });
    cheer();
  }
], { accent: "purple", pc: PC, phone: PHONE });
