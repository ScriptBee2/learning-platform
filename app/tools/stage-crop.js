// The crop of the stage for tools/fit-drawings.js: a browser on the app, the two
// stages, the measuring in the page and the rule for the crop (design/player.md, „Ausschnitt der Bühne“).
// The browser and the server come from the test harness (app/tests/harness/), as DESIGN.md says for tools/.
import fs from "node:fs";
import path from "node:path";
import { launchBrowser } from "../tests/harness/browser.js";
import { startStaticServer, REPO_ROOT } from "../tests/harness/static-server.js";
import { STAGE_SIZE } from "../js/engine/stage-size.js";

export const APP = path.join(REPO_ROOT, "app");
// the whole stage of PC and phone (js/engine/stage-size.js), the free edge around the content in stage units, the
// screen the tool measures on and the field the crop is written to. minZoom (formulas only): smaller than this a
// formula may not get on the phone; a row that would needs a fixed break (\\, design/data.md).
export const STAGES = {
  pc: { ...STAGE_SIZE.pc, margin: 16, screen: null, field: "viewBox" },
  phone: { ...STAGE_SIZE.phone, margin: 10, screen: [390, 844], field: "phoneViewBox", minZoom: 0.8 }
};
// formulas are enlarged at most this much (as the basics: 375 of 600), so their font size stays the class .expl-lines
export const MAX_ZOOM = 1.6;
const TEACHER = "aaaaaa";   // test profile that sees every module, drafts included
const AFTER_MS = 300;       // measured a little longer after the end of the scene (the last frame)
const LONGEST_MS = 30000;   // a scene that never ends (moving parts) is measured this long

export const readJson = file => JSON.parse(fs.readFileSync(file, "utf8"));
export const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
export const relative = file => path.relative(REPO_ROOT, file);

// box of the content { x, y, width, height } → crop "x y width height", or { tooBig: "width" | "height" }.
// The crop is the box with its edge, centred, and keeps the proportions of the stage (its height comes from them,
// so stage and dialog keep their size in every step).
// formula: enlarged at most MAX_ZOOM times (the crop is at least the stage divided by it); on the phone smaller than
// minZoom is not allowed: then tooBig says whether the rows are too wide (break a row) or too many (split the step).
// drawing: never bigger than the whole stage (a drawing is made for it; only enlarged) and kept inside it.
export function cropFor(box, stage, { formula = false } = {}) {
  const ratio = stage.width / stage.height;
  const needWidth = box.width + 2 * stage.margin;
  const needHeight = box.height + 2 * stage.margin;
  let width = formula ? Math.max(needWidth, stage.width / MAX_ZOOM) : needWidth;
  let height = formula ? Math.max(needHeight, stage.height / MAX_ZOOM) : needHeight;
  if (width / height > ratio) height = width / ratio;
  else width = height * ratio;
  if (formula && stage.minZoom && width > stage.width / stage.minZoom) {
    return { tooBig: needWidth / needHeight > ratio ? "width" : "height" };
  }
  let x = box.x + box.width / 2 - width / 2;
  let y = box.y + box.height / 2 - height / 2;
  if (!formula) {
    if (width > stage.width) [x, y, width, height] = [0, 0, stage.width, stage.height];
    x = Math.min(Math.max(x, 0), stage.width - width);
    y = Math.min(Math.max(y, 0), stage.height - height);
  }
  return [x, y, width, height].map(value => Math.round(value)).join(" ");
}

// in the page: box (in stage units) of everything the scene shows, as a union over the whole scene (parts that move
// or fade out count with every place they were seen), until the stage marks the end of the scene (data-scene-done,
// js/engine/stage.js). board: the step is in the layout of the solution stage (no crop).
// formulasOnly: nothing but formula lines. ownZoom: the scene changes the viewBox itself, during
// the scene or right at its start (then the viewBox at the start is not the one the stage set: expected).
// Not counted: sparkles of the cheer, hidden parts, shapes without fill and stroke. Inside a foreignObject only whole
// formulas and whole pictures count (not the root sign, not the parts of a picture); other HTML there is not used.
const measure = (index, expected) => `(async () => {
  const svg = document.querySelector(".expl-stage svg");   // in a step with rows: inside the picture of the step
  const begun = Date.now();
  while (svg.dataset.scene !== "${index}") {
    if (Date.now() - begun > ${LONGEST_MS}) throw new Error("scene ${index + 1} did not start");
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  const startBox = svg.getAttribute("viewBox");
  const hidden = el => {
    for (let node = el; node && node !== svg; node = node.parentElement) {
      if (node.getAttribute("opacity") === "0") return true;
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return true;
    }
    if (el.closest("foreignObject")) return false;
    const style = getComputedStyle(el);
    const paints = (paint, opacity) => paint !== "none" && Number(opacity) > 0;
    return !paints(style.fill, style.fillOpacity) && !paints(style.stroke, style.strokeOpacity);
  };
  // measured whole: a formula, a picture, an arrow, and the box of the final result with its border
  const WHOLE = ".katex-html, .expl-image svg, .step-arrow svg";
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, formulasOnly = true;
  let ownZoom = startBox !== ${JSON.stringify(expected)};
  const start = Date.now();
  let doneAt = null;
  while (Date.now() - start < ${LONGEST_MS} && (doneAt === null || Date.now() - doneAt < ${AFTER_MS})) {
    if (doneAt === null && "sceneDone" in svg.dataset) doneAt = Date.now();
    if (svg.getAttribute("viewBox") !== startBox) ownZoom = true;
    const toStage = svg.getScreenCTM().inverse();
    for (const el of svg.querySelectorAll("rect, circle, ellipse, line, path, polygon, polyline, text, image, use, " + WHOLE)) {
      const whole = el.matches(WHOLE) && !el.parentElement.closest(WHOLE);
      if (!whole && el.closest("foreignObject")) continue;
      if (el.classList.contains("spark") || hidden(el)) continue;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (!el.classList.contains("katex-html")) formulasOnly = false;
      for (const [x, y] of [[r.left, r.top], [r.right, r.bottom]]) {
        const p = new DOMPoint(x, y).matrixTransform(toStage);
        x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  // a step in the layout of the solution stage (sceneLines) has no crop: its rows and picture have a fixed size
  if (document.querySelector(".expl-stage > .expl-lines")) return { board: true };
  if (x0 === Infinity) throw new Error("the stage shows nothing");
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0, formulasOnly, ownZoom };
})()`;

// a browser on the app (test profiles, reduced motion: movements jump to their end, the reading pauses stay)
export async function openApp() {
  const server = await startStaticServer({ overrides: { "/app/profiles/": path.join(APP, "tests/fixtures/profiles") } });
  const browser = await launchBrowser();
  const page = await browser.newPage();
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  return {
    page,
    catalog: readJson(path.join(APP, "data/catalog.json")),
    // opens a topic page on the screen of the stage (pc or phone); hash: an explanation to open with it
    async openTopic(moduleId, stage, hash = "") {
      await (stage.screen ? page.viewport(...stage.screen) : page.viewport());
      await page.goto(server.url("app/tests/harness/blank.html"));   // a fresh page, also when only the screen changes
      await page.goto(server.url(`app/html/page.html?view=topic&module=${moduleId}&id=${TEACHER}&lang=de${hash ? "#" + hash : ""}`));
    },
    // measures scene index (0, 1, …) from its start to its end; expected: the viewBox the stage sets at the start
    // (the stored crop or the whole stage)
    measure: (index, expected) => page.evaluate(measure(index, expected)),
    async nextStep() {
      await page.evaluate(`document.querySelector(".expl-next").click()`);
    },
    async closeDialog() {
      await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await page.waitFor(`!document.querySelector(".expl-stage > svg")?.checkVisibility()`);
    },
    async close() {
      await browser.close();
      await server.close();
    }
  };
}
