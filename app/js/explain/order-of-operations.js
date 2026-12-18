import { katexLines } from "./katex-lines.js";
// Order of operations with coloured numbers: each tier has a colour (bracket, power, point, line). What a
// row is calculating right now, and its result, carries the colour of that tier. Each row calculates only one tier.
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270).
const PC = {
  cx: 300, middle: 170,
  // stairs: four tiers side by side, each one lower
  stairs: { x0: 30, dx: 138, width: 130, y0: 60, dy: 55, floor: 300, label: 34, across: false }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130, middle: 135,
  // stairs across: four bars below each other, each further right, label inside the bar
  stairs: { x0: 10, dx: 30, width: 150, y0: 30, dy: 56, height: 46, across: true }
};
let M = PC;   // current layout sheet, set by scenes()

const TIER = { red: "st-red", purple: "st-purple", blue: "st-blue", green: "st-green" };   // stairs (scene 5)

// Calculation with KaTeX: rows of pieces, e.g. ["= 3 + ", ["blue", "4 · 2"]] (see katex-lines.js)
const lines = (D, rows, long) => katexLines(D, { width: 2 * M.cx, height: 2 * M.middle }, rows, { long });

async function scene1(D) {
  await lines(D, [["3 + ", ["blue", "4 · 2"]], ["= 3", ["green", " + "], ["blue", "8"]], ["= ", ["green", "11"]]]);
  D.cheer();
}

async function scene2(D) {
  await lines(D, [[["red", "(3 + 4)"], " · 2"], ["= ", ["red", "7"], ["blue", " · "], "2"], ["= ", ["blue", "14"]]]);
  D.cheer();
}

async function scene3(D) {
  await lines(D, [["2 · ", ["purple", "3²"]], ["= 2", ["blue", " · "], ["purple", "9"]], ["= ", ["blue", "18"]]]);
  D.cheer();
}

async function scene4(D) {
  await lines(D, [
    [["red", "(2 + 1)"], " · 3² − 4"],
    ["= ", ["red", "3"], " · ", ["purple", "3²"], " − 4"],
    ["= ", ["red", "3"], ["blue", " · "], ["purple", "9"], " − 4"],
    ["= ", ["blue", "27"], ["green", " − "], "4"],
    ["= ", ["green", "23"]]
  ], true);
  D.cheer();
}

// Remember: the four tiers as stairs, from top to bottom
async function scene5(D) {
  const S = M.stairs;
  const tiers = [["red", "brackets"], ["purple", "powers"], ["blue", "point"], ["green", "line"]];
  for (let i = 0; i < tiers.length; i++) {
    const [tier, word] = tiers[i];
    const g = D.el("g", { opacity: 0 });
    const x = S.x0 + i * S.dx, y = S.y0 + i * S.dy;
    const h = S.across ? S.height : S.floor - y;
    D.el("rect", { x, y, width: S.width, height: h, rx: 8, class: "tier tier--" + tier }, g);
    D.txt((i + 1) + ". " + D.t(word), { x: x + S.width / 2, y: S.across ? y + h / 2 : y + S.label, class: "tier-name " + TIER[tier] }, g);
    await D.fadeIn(g, 380);
    await D.wait(200);
  }
  D.cheer();
}

// the same scenes with the layout sheet of the stage
function scenes(sheet) {
  return [scene1, scene2, scene3, scene4, scene5].map(scene => ({ run: D => { M = sheet; return scene(D); } }));
}

export default {
  // crop per PC scene (null = whole stage), measured on the area used
  viewBoxes: [
    "113 17 375 307",
    "113 17 375 307",
    "113 17 375 307",
    "113 17 375 307",
    null
  ],
  accent: "blue",
  scenes: scenes(PC),
  phone: { viewBox: PHONE.viewBox, scenes: scenes(PHONE) }
};
