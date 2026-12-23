// Level D: the stages of all explanations (app/js/engine/stage.js, app/js/explain/<id>.js), in the browser:
// every explanation has a stage with as many scenes as scene texts; every scene plays to its end on the PC and on the
// phone, without an error, and leaves a picture; turning pages quickly in the real player leaves no remains; a stage
// that cannot be loaded leaves the flashcard usable; the colours of the calculation rows are hex values.
// The clock (harness/clock.js) advances animations instead of waiting for them; every test with the clock has a tab
// of its own (withApp), because after the clock the time of a tab runs fast.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { startApp, withApp, APP, readJson, texts, resolver, waitForRole, click, tap, focusOn, press, dialogs, FIXTURES, allowMissing } from "../harness/app.js";
import * as clock from "../harness/clock.js";

const IDS = fs.readdirSync(path.join(APP, "data/explain")).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).sort();
const SCENE_DONE = 30000;   // the test advances this long per scene; no scene takes longer

let app, page;
before(async () => { app = await startApp(); page = app.page; });
after(() => app?.close());

// an empty page of the app with translator, KaTeX and stage loader; window.stageFor(id) loads a stage with its labels
async function workbench(a = app) {
  await a.open("tests/harness/blank.html");
  await a.page.evaluate(`(async () => {
    // the same stylesheets as the topic page: the stage reads colours from CSS variables (js/explain/katex-lines.js)
    const html = new DOMParser().parseFromString(await (await fetch("/app/html/page.html")).text(), "text/html");
    await Promise.all([...html.querySelectorAll("link[rel=stylesheet]")].map(link => new Promise((resolve, reject) => {
      const added = document.createElement("link");
      added.rel = "stylesheet";
      added.href = new URL(link.getAttribute("href"), location.origin + "/app/html/page.html").href;
      added.onload = resolve;
      added.onerror = () => reject(new Error("CSS missing: " + added.href));
      document.head.append(added);
    })));
    const { loadStage } = await import("/app/js/engine/stage.js");
    const { loadTranslator, resolveTexts } = await import("/app/js/core/i18n.js");
    const { loadMath } = await import("/app/js/core/math.js");
    const t = await loadTranslator("de");
    await loadMath(t);
    window.stageFor = async id => {
      const data = resolveTexts(await (await fetch("/app/data/explain/" + id + ".json")).json(), t);
      const stage = await loadStage(id, { t, labels: data.labels, narrator: () => null });
      return { stage, sceneTexts: data.scenes.length };
    };
    window.newSvg = () => {
      document.body.replaceChildren();
      const dialog = document.createElement("div");
      dialog.className = "expl-dialog";
      const holder = document.createElement("div");
      holder.className = "expl-stage";
      holder.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
      dialog.append(holder);
      document.body.append(dialog);
      return holder.firstChild;
    };
  })()`);
}

// the stage decides its scenes by the screen (design: PC and phone may differ), so both sizes are checked
for (const [device, width, height] of [["PC", 1280, 800], ["phone", 390, 844]]) {
  test(`on the ${device} every explanation has a stage with as many scenes as scene texts`, () =>
    withApp({}, async own => {
      await own.page.viewport(width, height);
      await workbench(own);
      const wrong = await own.page.evaluate(`(async () => {
        const wrong = [];
        for (const id of ${JSON.stringify(IDS)}) {
          try {
            const { stage, sceneTexts } = await window.stageFor(id);
            if (stage.count !== sceneTexts) wrong.push(id + ": " + stage.count + " scenes for " + sceneTexts + " texts");
          } catch (error) { wrong.push(id + ": " + error.message); }
        }
        return wrong;
      })()`);
      assert.deepEqual(wrong, []);
    }));
}

for (const [device, width, height] of [["PC", 1280, 800], ["phone", 390, 844]]) {
  test(`on the ${device} every scene of every explanation plays to its end without an error and leaves a picture`, () =>
    withApp({}, async own => {
      const p = own.page;
      await p.viewport(width, height);
      await workbench(own);
      const counts = await p.evaluate(`(async () => {
        window.stages = {};
        for (const id of ${JSON.stringify(IDS)}) window.stages[id] = (await window.stageFor(id)).stage;
        return Object.fromEntries(Object.entries(window.stages).map(([id, s]) => [id, s.count]));
      })()`);
      await clock.install(p);
      const wrong = [];
      for (const id of IDS) for (let n = 0; n < counts[id]; n++) {
        // errors and warnings are named per scene here; the harness then reports them once more for the whole test
        p.errors.length = 0;
        p.warnings.length = 0;
        await p.evaluate(`window.svg = window.newSvg(), window.stages[${JSON.stringify(id)}].play(window.svg, ${n})`);
        await clock.advance(p, SCENE_DONE);
        // a step in the layout of the solution stage shows its rows as HTML beside the (then hidden) SVG
        const empty = await p.evaluate("window.svg.childElementCount === 0 && !document.querySelector('.expl-stage > .expl-lines')");
        if (empty) wrong.push(`${id} scene ${n + 1}: stage empty`);
        for (const e of [...p.errors, ...p.warnings]) wrong.push(`${id} scene ${n + 1}: ${e}`);
      }
      assert.deepEqual(wrong, []);
    }));
}

// In the real player: "Next" three times quickly while the scenes still play, then advance. The stage must then
// look exactly as after turning the pages slowly to the same step (picture and rows of the stage). Each way in a tab of its own.
const DE = texts("de");
const tx = resolver(DE);
const EXPLANATION = "order-of-operations";
const PAGE = `html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa#${EXPLANATION}`;

const toStep = (steps, wait) => withApp({}, async own => {
  const p = own.page;
  await own.open(PAGE);
  await p.waitFor(`document.querySelector("[role=dialog] .expl-stage svg")`);
  await clock.install(p);
  for (let i = 0; i < steps; i++) {
    if (wait) await clock.advance(p, SCENE_DONE);
    await click(p, "button", DE("common.next"));
  }
  await clock.advance(p, SCENE_DONE);
  return p.evaluate(`document.querySelector("[role=dialog] .expl-stage").innerHTML.replace(/svg\\d+-/g, "")`);
});

test("turning pages quickly while scenes still play leaves no remains of the old scenes", async () => {
  const slow = await toStep(3, true);
  const fast = await toStep(3, false);
  assert.ok(slow.length > 0, "stage empty: the test checks nothing");
  assert.equal(fast, slow);
});

// the stage does not load → the flashcard stays open, a warning, no second dialog; the lock is released again
test("when the stage of an explanation cannot be loaded the flashcard stays open, and explanations still open afterwards", async () => {
  const card = readJson("data/content/math/sec-2/basics/flashcards.json").cards.find(k => k.explainBtn);
  assert.ok(card, "no flashcard with a step-by-step button: the test checks nothing");
  const other = readJson("data/catalog.json").modules.find(m => m.id === "math-sec-2-basics").explain.find(id => id !== card.explainBtn);
  await withApp({ overrides: { [`/app/js/explain/${card.explainBtn}.js`]: path.join(FIXTURES, "does-not-exist") } }, async without => {
    const p = without.page;
    allowMissing(without, `/app/js/explain/${card.explainBtn}.js`, `explanation ${card.explainBtn} not opened:`,
      "the test takes the script of the explanation away; the page reports the explanation it could not open");
    await without.open("html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa");
    await focusOn(p, "button", tx(card.front));
    await press(p, "Enter");
    await p.waitFor(`document.querySelector("[role=dialog] .sbs-button")`);
    for (let attempt = 1; attempt <= 2; attempt++) {   // twice: after the failure the lock is free again
      await tap(p, "[role=dialog] .sbs-button");
      // the button is locked while the explanation loads (synchronously on the click); free again = attempt over
      await p.waitFor(`document.querySelector("[role=dialog] .sbs-button:not(:disabled)")`);
    }
    assert.ok(p.warnings.filter(w => w.includes(card.explainBtn)).length >= 2, `warnings: ${p.warnings}`);
    assert.deepEqual((await dialogs(p)).map(d => d.name), [tx(card.front)]);
    await press(p, "Escape");
    await p.evaluate(`location.hash = ${JSON.stringify(other)}`);
    await p.waitFor(`document.querySelector("[role=dialog] .expl-stage svg")`);
  });
});

// KaTeX takes only hex values in \textcolor (design/player.md). So every colour of the calculation rows (VARIABLES in
// js/explain/katex-lines.js) must be a hex value in the player: not empty, no var(), no color-mix.
test("every colour of the calculation rows is a hex value in the player", async () => {
  await workbench();
  const values = await page.evaluate(`(async () => {
    const { VARIABLES } = await import("/app/js/explain/katex-lines.js");
    if (!VARIABLES) return null;
    const style = getComputedStyle(window.newSvg());
    return Object.entries(VARIABLES).map(([word, name]) => [word, name, style.getPropertyValue(name).trim()]);
  })()`);
  assert.ok(values, "katex-lines.js does not export VARIABLES");
  assert.ok(values.length >= 5, JSON.stringify(values));
  const wrong = values.filter(([, , value]) => !/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value))
    .map(([word, name, value]) => `${word} (${name}): "${value}"`);
  assert.deepEqual(wrong, []);
});
