import { url } from "../core/paths.js";
import { katexLines } from "./katex-lines.js";
// Shared tool of the fraction explanations (*-fractions.js): calculations with coloured numbers and
// real fraction bars, the equals signs below each other, plus the building-block picture of the rule card.
// The first row shows the task, in all further rows whatever does not matter right now is grey.
// Only what matters right now is coloured in each row: red = bracket, green = numerator, purple = denominator,
// blue = scaling up and reducing, yellow = reciprocal. Purple and blue never in the same fraction (too similar).
// Set with KaTeX (katex-lines.js). One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270).
// Font sizes are in the CSS (.expl-lines).
const PC = {
  width: 600, cx: 300, middle: 170,
  picture: { width: 560 }
};
const PHONE = {
  viewBox: "0 0 260 270",
  width: 260, cx: 130, middle: 135,
  picture: { width: 250 }
};

// A fraction: numerator and denominator as text or a list of pieces, e.g. fr("3", [["purple", "4"]])
export const fr = (numerator, denominator) => ({ numerator, denominator });

// Rows below each other with KaTeX (see katex-lines.js). Everything uncoloured from the second row on is grey;
// keep: numbers of the rows that do not turn grey.
function lines(D, M, rows, { long = false, keep = [0] } = {}) {
  return katexLines(D, { width: M.width, height: 2 * M.middle }, rows, { long, isGrey: i => !keep.includes(i) });
}

// The building-block picture of the rule card, centred on the stage. Inserted like on the rule card (not as <image>),
// so the operation signs in the picture are translated.
async function image(D, M, name) {
  const fo = D.el("foreignObject", { x: 0, y: 0, width: M.width, height: 2 * M.middle, opacity: 0 });
  const holder = document.createElement("div");
  holder.className = "expl-image";
  holder.style.setProperty("--expl-image-width", M.picture.width + "px");   // width from the layout sheet (design/player.md)
  const frame = document.createElement("div");
  frame.className = "expl-image__frame";
  frame.append(holder);
  fo.append(frame);
  const svg = await D.image(url(`assets/images/math/${name}.svg`));
  if (svg) holder.append(svg);
  await D.fadeIn(fo, 500);
}

// The description of a fraction explanation. Each scene gets R: lines(rows, { long, keep }), image(name), cheer()
export function fractionExplanation(sceneList, viewBoxes) {
  const run = M => sceneList.map(scene => ({
    run: D => scene({
      lines: (rows, options) => lines(D, M, rows, options),
      image: name => image(D, M, name),
      cheer: () => D.cheer()
    })
  }));
  return { accent: "green", viewBoxes, scenes: run(PC), phone: { viewBox: PHONE.viewBox, scenes: run(PHONE) } };
}
