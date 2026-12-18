// Level A: who sees what (app/js/core/profile.js). The network is replaced, the rules are real.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadProfile, isVisible, isTeacher, visibleModules, visibleSubjects } from "../../js/core/profile.js";

// catalog in the shape loadCatalog returns
const catalog = {
  subjects: [{ id: "math" }, { id: "chemistry" }, { id: "english" }],
  modules: [
    { id: "math-a", subject: "math", draft: false },
    { id: "chemistry-a", subject: "chemistry", draft: false },
    { id: "english-a", subject: "english", draft: true },
  ],
};

// profile files as on the server: id → content, or a number as HTTP status
function server(t, files) {
  const requested = [];
  t.mock.method(globalThis, "fetch", async url => {
    const id = /profiles\/(\w+)\.json$/.exec(String(url))?.[1];
    requested.push(id);
    const content = Object.hasOwn(files, id) ? files[id] : 404;
    return typeof content === "number" ? { ok: false, status: content } : { ok: true, status: 200, json: async () => content };
  });
  return requested;
}

const profile = async (t, content) => { server(t, { abcdef: content }); return loadProfile("abcdef"); };

test("only six lower-case letters are asked for as a profile; anything else is no profile", async t => {
  const requested = server(t, {});
  for (const id of [null, "", "abc", "abcdefg", "ABCDEF", "abc12x", "../aaa"]) assert.equal(await loadProfile(id), null, String(id));
  assert.deepEqual(requested, []);
});

test("a well-formed id without a profile file is no profile, so the welcome page follows", async t => {
  server(t, {});
  assert.equal(await loadProfile("zzzzzz"), null);
});

test("a server error is not mistaken for a missing profile", async t => {
  server(t, { abcdef: 500 });
  await assert.rejects(loadProfile("abcdef"));
});

test("the teacher (*) sees every module, drafts too", async t => {
  const teacher = await profile(t, { modules: ["*"] });
  assert.equal(isVisible(catalog.modules[2], teacher), true);
  assert.deepEqual(visibleSubjects(catalog, teacher).map(s => s.id), ["math", "chemistry", "english"]);
});

test("a student sees only listed modules and never a draft, so a subject with only a listed draft stays hidden", async t => {
  const student = await profile(t, { modules: ["math-a", "english-a"] });
  assert.equal(isVisible(catalog.modules[1], student), false);
  assert.equal(isVisible(catalog.modules[2], student), false);
  assert.deepEqual(visibleSubjects(catalog, student).map(s => s.id), ["math"]);
});

test("a profile without a module list sees no subjects instead of crashing", async t => {
  assert.deepEqual(visibleSubjects(catalog, await profile(t, { language: "de" })), []);
});

test("a profile without a mascot gets the hamster", async t => {
  assert.equal((await profile(t, { modules: [] })).mascot.type, "hamster");
});

test("the subject page of the teacher lists every module of that subject, drafts too; other subjects stay out", async t => {
  const teacher = await profile(t, { modules: ["*"] });
  assert.equal(isTeacher(teacher), true);
  assert.deepEqual(visibleModules(catalog, teacher, "english").map(m => m.id), ["english-a"]);
  assert.deepEqual(visibleModules(catalog, teacher, "math").map(m => m.id), ["math-a"]);
});

test("for a student a subject with only a draft, or an unknown subject, has no modules", async t => {
  const student = await profile(t, { modules: ["math-a", "english-a"] });
  assert.equal(isTeacher(student), false);
  assert.deepEqual(visibleModules(catalog, student, "english"), []);
  assert.deepEqual(visibleModules(catalog, student, "does-not-exist"), []);
});

test("each figure of the profile is kept; an unknown one, or none that is text, becomes the hamster", async t => {
  t.mock.method(console, "warn", () => {});
  const cases = { aaaaaa: ["fish", "fish"], bbbbbb: ["turtle", "turtle"], cccccc: ["nacho", "nacho"], dddddd: ["fisch", "hamster"], eeeeee: ["toString", "hamster"], ffffff: [7, "hamster"] };
  server(t, Object.fromEntries(Object.entries(cases).map(([id, [type]]) => [id, { mascot: { type } }])));
  for (const [id, [type, figure]] of Object.entries(cases)) assert.equal((await loadProfile(id)).mascot.type, figure, String(type));
});

test("a broken profile file is an error, not an empty profile", async t => {
  server(t, { aaaaaa: [], bbbbbb: "text", cccccc: null });
  for (const id of ["aaaaaa", "bbbbbb", "cccccc"]) await assert.rejects(loadProfile(id), id);
});
