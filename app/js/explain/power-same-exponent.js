import { brickExplanation, pictureRows, showTogether } from "./bricks.js";
// Same exponent. One task through the whole card: 2³ · 3³ (the example of the rule card). Overview: red³ · orange³
// laid out as bricks; the bricks glide together in pairs (red · orange), three equal pairs are (red · orange)³. Then
// the pairs in a bracket (rule "same exponent"), the bases multiplied, the power worked out, and all steps together.
// Colors: base 2 red, base 3 orange (the two kinds of bricks), the exponent blue where it is looked at (it counts the
// pairs; black where it only goes along), the new base 6 green, the power being worked out purple (as in
// order-of-operations).
// Every scene in the layout of the solution stage (S.board, sceneLines in katex-lines.js): the overview is only the
// picture of the bricks (units = px); the other scenes are rows, the last ends in the box.
// One layout sheet per stage: bricks (see bricks.js), y of the rows of the picture, its height; narrow: the phone
// puts the long rows below each other.
const PC = {
  bricks: { w: 26, h: 15, gap: 6, sign: 18, bracket: 10, exp: 12, q: 24, line: 30 },
  ys: [24, 84, 144, 204], height: 226, narrow: false
};
const PHONE = {
  bricks: { w: 26, h: 15, gap: 5, sign: 16, bracket: 9, exp: 11, q: 24, line: 30 },
  ys: [24, 80, 130, 186, 236, 286, 342], height: 364, narrow: true
};

// brick · brick · … in the given colors
const chain = colors => colors.flatMap((color, i) => (i ? ["·", color] : [color]));
const pair = () => ["(", ...chain(["red", "orange"]), ")"];
// the formulas: base 2 red, base 3 orange, exponent blue
// exp: the color of the exponent (blue where a card speaks of it; null: no color of its own, grey on top)
const tone = (exp, t) => (exp ? `\\st{${exp}}{${t}}` : t);
const task = (exp = "blue") => `\\st{red}{2}^{${tone(exp, "3")}} · \\st{orange}{3}^{${tone(exp, "3")}}`;
const together = (exp = "blue") => `(\\st{red}{2} · \\st{orange}{3})^{${tone(exp, "3")}}`;
const six = (exp = "blue") => `\\st{green}{6}^{${tone(exp, "3")}}`;

// a part glides from the place of another part (items of brickRow) to its own place
const glide = (D, item, from, ms = 900) => {
  const dx = from.x - item.x, dy = from.y - item.y;
  item.node.setAttribute("opacity", 1);
  return D.tween(ms, k => item.node.setAttribute("transform", `translate(${dx * (1 - k)} ${dy * (1 - k)})`));
};

export default brickExplanation([
  // overview: the two powers as bricks, the bricks in pairs, three equal pairs
  async ({ D, M, board, cheer }) => {
    const reds = chain(["red", "red", "red"]), oranges = chain(["orange", "orange", "orange"]);
    const powers = [{ brick: "red", exp: "3" }, { space: 0 }, "·", { brick: "orange", exp: "3" }];
    const bricks = M.narrow ? [["=", ...reds], ["·", ...oranges]] : [["=", ...reds, "·", ...oranges]];
    const pairs = M.narrow ? [["=", ...pair()], ["·", ...pair()], ["·", ...pair()]] : [["=", ...pair(), "·", ...pair(), "·", ...pair()]];
    const rows = pictureRows(D, board, [powers, ...bricks, ...pairs, ["=", { space: 0 }, ...pair(), { exp: "3" }]],
      { size: M.bricks, ys: M.ys, height: M.height });
    const [first, ...rest] = rows;
    const laid = rest.slice(0, bricks.length), paired = rest.slice(bricks.length, -1), last = rest[rest.length - 1];
    await showTogether(D, first.items, 400);
    await D.wait(500);
    for (const row of laid) await showTogether(D, row.items, 400);
    await D.wait(700);
    // the bricks in pair order (red, orange, red, orange, …) glide from the red and the orange bricks
    const sources = laid.flatMap(row => row.items).filter(item => item.kind === "brick");
    const from = { red: sources.slice(0, 3), orange: sources.slice(3) };
    const targets = paired.flatMap(row => row.items);
    const moving = targets.filter(item => item.kind === "brick");
    await Promise.all(moving.map((item, i) => glide(D, item, from[i % 2 ? "orange" : "red"][Math.floor(i / 2)])));
    await showTogether(D, targets.filter(item => item.kind !== "brick"), 300);
    await D.wait(700);
    await showTogether(D, last.items, 400);
    cheer();
  },
  // the pairs in one bracket, the exponent stays
  async ({ board, cheer }) => {
    board({ top: [task()], lines: [[task(), "=", together()]], result: [together()] }, { grey: true });
    cheer();
  },
  // the bases in the bracket multiplied: the new base 6
  async ({ board, cheer }) => {
    board({
      top: [together(null)],
      lines: [["\\st{red}{2} · \\st{orange}{3}", "=", "\\st{green}{6}"]],
      result: [six(null)]
    }, { grey: true });
    cheer();
  },
  // the power worked out
  async ({ board, cheer }) => {
    board({
      top: ["\\st{purple}{6^3}"],
      lines: [["\\st{purple}{6^3}", "=", "\\st{purple}{6 · 6 · 6}"], ["= \\st{purple}{36 · 6}"], ["= \\st{purple}{216}"]],
      result: ["\\st{purple}{216}"]
    }, { grey: true });
    cheer();
  },
  // all together: the same task in one piece, ending in the box; as in order-of-operations one color per row, in the
  // order of the card (base 2 on top, base 3 in the bracket, the new base 6, the power worked out)
  async ({ board, cheer }) => {
    board({
      top: ["\\st{red}{2}^3 · \\st{orange}{3}^3"],
      lines: [["= (\\st{red}{2} · \\st{orange}{3})^3"], ["= \\st{green}{6}^3"], ["= \\st{purple}{6 · 6 · 6}"]],
      final: ["216"]
    });
    cheer();
  }
], { accent: "amber", pc: PC, phone: PHONE });
