// Fits the stage of the explanations (js/explain/<id>.js) to their drawings, on PC and phone (design/player.md,
// „Ausschnitt der Bühne“), and writes the crops into the text files: every scene of data/explain/<id>.json gets
// "viewBox" and "phoneViewBox". Run it after drawing or changing an explanation: npm run fit-drawings [id …]
// Drawings are only enlarged, never made smaller than the whole stage. A scene that shows only formula lines gets
// the rule of the formulas (cropFor in tools/stage-crop.js). A scene that zooms itself (sets the viewBox) gets no crop,
// nor does a step in the layout of the solution stage (sceneLines: rows and picture have a fixed size).
// The page itself measures nothing; it only shows the stored crop.
import path from "node:path";
import { APP, STAGES, cropFor, openApp, readJson, relative, writeJson } from "./stage-crop.js";
import { viewBoxOf } from "../js/engine/stage-size.js";

async function fitExplanation(app, id, moduleId) {
  const file = path.join(APP, "data/explain", `${id}.json`);
  const data = readJson(file);
  const { page } = app;
  let changed = 0;
  const notes = [];
  for (const stage of Object.values(STAGES)) {
    await app.openTopic(moduleId, stage, id);
    await page.waitFor(`document.querySelector(".expl-stage")?.checkVisibility()`);
    for (const [index, scene] of data.scenes.entries()) {
      if (index) await app.nextStep();
      const box = await app.measure(index, scene[stage.field] ?? viewBoxOf(stage));
      if (box.board) {
        if (scene[stage.field] !== undefined) changed++;
        delete scene[stage.field];
        continue;
      }
      const crop = box.ownZoom ? null : cropFor(box, stage, { formula: box.formulasOnly });
      const value = typeof crop === "string" ? crop : undefined;
      if (scene[stage.field] !== value) changed++;
      if (value) scene[stage.field] = value;
      else {
        delete scene[stage.field];
        notes.push(box.ownZoom ? `scene ${index + 1}: zooms itself, no crop`
          : `scene ${index + 1}: formulas too big on the phone (${crop.tooBig}), break them in the explanation file`);
      }
    }
  }
  writeJson(file, data);
  console.log(`${relative(file)}: ${changed} crops changed`);
  for (const note of notes) console.log(`  ${note}`);
}

const app = await openApp();
// explanation → a module whose topic page offers it (opened there with #<id>)
const moduleOf = new Map();
for (const entry of app.catalog.modules) for (const id of entry.explain ?? []) if (!moduleOf.has(id)) moduleOf.set(id, entry.id);
const wanted = process.argv.slice(2);
try {
  for (const id of wanted.length ? wanted : [...moduleOf.keys()]) {
    if (moduleOf.has(id)) await fitExplanation(app, id, moduleOf.get(id));
    else console.warn(`${id}: no module offers this explanation, left as it is`);
  }
} finally {
  await app.close();
}
