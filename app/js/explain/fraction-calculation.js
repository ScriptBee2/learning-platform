import { url } from "../core/paths.js";
// Shared tools of the fraction explanations:
//   ruleCardScene     the overview of a flashcard (*-fractions.js): the picture file of the rule card
//                     (add.svg, multiply.svg, divide.svg, scale-up.svg) as it is
//   ruleCardImage     the picture file of a rule card on the stage (used by ruleCardScene)
//   paint, by         colored pieces of the calculation rows of the *-fractions.js steps
// Picture language as on the rule cards: a brick over a bar over a brick is a fraction; bricks stacked on each other
// are added (two bricks = twice as many); bricks side by side with · are multiplied. The colors are those of the
// rows of the card (numerator, denominator …), only from classes (bricks.js).

// Layout sheet of the bricks, one per stage (units = px): w, h: brick body; gap: between two parts; sign: room of a
// sign; barGap: from the bar to the brick next to it (below: plus its studs); pad: margin of the picture; card: width of the rule card picture in the overview.
export const BRICKS = {
  pc: { w: 44, h: 24, gap: 10, sign: 52, barGap: 5, pad: 8, card: 420 },
  phone: { w: 30, h: 16, gap: 6, sign: 30, barGap: 4, pad: 6, card: 280 }
};

// A piece of a row in one color, for numerator and denominator of fr (katex-lines.js): fr(paint("red")("3"), "4")
export const paint = tone => text => [[tone, text]];

// Numerator or denominator of a fraction (tone) with the number it is multiplied or divided by (blue), for fr:
// fr(by("green", "1", " · 3"), by("green", "4", " · 3")) is (1 · 3) / (4 · 3) with the factor blue
export const by = (tone, number, op) => [[tone, number], ["blue", op]];

// The overview scene of a flashcard: the picture file of its rule card (assets/images/math/<name>.svg), unchanged,
// centred on the stage; its width from the layout sheet (bricks.card).
export const ruleCardScene = name => async ({ D, M, cheer }) => {
  await ruleCardImage(D, { width: M.stage[0], height: M.stage[1], pictureWidth: M.bricks.card }, name);
  cheer();
};

// The building-block picture of a rule card, centred on a stage width × height. Inserted like on the rule card
// (not as <image>), so the operation signs in the picture are translated. pictureWidth: from the layout sheet
// (design/player.md).
export async function ruleCardImage(D, { width, height, pictureWidth }, name) {
  const fo = D.el("foreignObject", { x: 0, y: 0, width, height, opacity: 0 });
  const holder = document.createElement("div");
  holder.className = "expl-image";
  holder.style.setProperty("--expl-image-width", pictureWidth + "px");
  const frame = document.createElement("div");
  frame.className = "expl-image__frame";
  frame.append(holder);
  fo.append(frame);
  const svg = await D.image(url(`assets/images/math/${name}.svg`));
  if (svg) holder.append(svg);
  await D.fadeIn(fo, 500);
}
