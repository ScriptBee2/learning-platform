// Level D: error display (design/start-and-subject-pages.md, "Fehleranzeige": never a white page) for loading errors,
// and the message "not unlocked" for what the profile cannot open.
// A page that cannot load its data shows the title and sentence of the error display, no link and no figure.
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { withApp, readJson, texts, links, headings, waitForRole, byRole, FIXTURES, allowMissing } from "../harness/app.js";

// the page logs the cause of the error display (console.error), and a missing file as a failed request
async function errorDisplay(app, target, cause) {
  const DE = texts("de");
  app.allow("error", cause, "the error display logs its cause");
  await app.open(target);
  await waitForRole(app.page, "heading", DE("common.error.title"));
  assert.deepEqual((await headings(app.page)).map(h => h.name), [DE("common.error.title")]);
  assert.ok((await app.page.evaluate("document.body.innerText")).includes(DE("common.error.text")));
  assert.deepEqual(await links(app.page), [], "the error display has no link");
  assert.deepEqual(await byRole(app.page, "status"), [], "the error display has no figure");
}

test("when the catalog cannot be loaded, the start page shows the error display instead of staying blank", async () => {
  await withApp({ files: { "/app/data/catalog.json": "{ not json" } }, app => errorDisplay(app, "index.html?id=aaaaaa", /^SyntaxError: .*JSON/));
});

// Not unlocked (design/topic-page.md): a subject, module or view the profile cannot open is no loading error. The
// page shows the title of the start page, one sentence and the sign back to the start page, without console error.
async function notUnlocked(app, target, id) {
  const DE = texts("de");
  await app.open(target);
  await waitForRole(app.page, "heading", DE("start.title"));
  assert.ok((await app.page.evaluate("document.body.innerText")).includes(DE("unavailable.text")));
  const back = await links(app.page);
  assert.equal(back.length, 1, "only the sign back to the start page");
  assert.equal(new URL(back[0].href).pathname.replace(/^.*\/app\//, ""), "index.html");
  assert.equal(new URL(back[0].href).searchParams.get("id"), id);
  assert.notEqual(await app.page.evaluate("document.body.dataset.state"), "error");
}

test("a module, a subject or a view that does not exist shows 'not unlocked' with the way back to the start page", () =>
  withApp({}, async app => {
    for (const target of ["view=topic&module=does-not-exist", "view=subject&subject=does-not-exist", "view=does-not-exist"])
      await notUnlocked(app, `html/page.html?${target}&id=aaaaaa`, "aaaaaa");
  }));

// The draft is listed in the profile, but students never see it, not even through a shared address
test("a student who opens a listed draft module directly gets 'not unlocked', not its content", async () => {
  const catalog = readJson("data/catalog.json");
  catalog.modules.find(m => m.id === "math-sec-2-term-transformation").draft = true;
  await withApp({ files: { "/app/data/catalog.json": JSON.stringify(catalog) } },
    app => notUnlocked(app, "html/page.html?view=topic&module=math-sec-2-term-transformation&id=bbbbbb", "bbbbbb"));
});

// A visible module whose main content cannot be loaded is a loading error, not "not unlocked": here the rule cards of
// a module the teacher sees are taken away (the test does not rely on a real module without content)
test("a visible module whose main content file is missing shows the error display, not a blank page and not 'not unlocked'", () =>
  withApp({ overrides: { "/app/data/content/math/sec-2/basics/rule-cards.json": path.join(FIXTURES, "does-not-exist") } }, async app => {
    allowMissing(app, "/app/data/content/math/sec-2/basics/rule-cards.json", null, "the test takes the main content away");
    await errorDisplay(app, "html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa", /^Error: 404 data\/content\/math\/sec-2\/basics\/rule-cards\.json/);
    assert.equal(await app.page.evaluate("document.body.dataset.state"), "error");
  }));
