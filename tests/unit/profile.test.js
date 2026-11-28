import { test } from "node:test";
import assert from "node:assert/strict";
import { parseProfileId, isVisible, seesAllModules } from "../../js/core/profile.js";

const published = { id: "mathe-sek2-grundlagen", draft: false };
const draft = { id: "mathe-sek2-termumformung", draft: true };
const teacher = { module: ["*"] };
const student = { module: ["mathe-sek2-grundlagen", "mathe-sek2-termumformung"] };

test("a bare query is read as the profile ID", () => {
  assert.equal(parseProfileId("?abisve"), "abisve");
});

test("a bare query finds the profile ID among other bare flags", () => {
  assert.equal(parseProfileId("?debug&abisve"), "abisve");
});

test("the id parameter is read as the profile ID", () => {
  assert.equal(parseProfileId("?view=hub&fach=mathe&id=abisve"), "abisve");
});

test("IDs that are not six lowercase letters are rejected", () => {
  for (const search of ["", "?abc123", "?abcdefg", "?ABCDEF", "?id=abc", "?view=hub"]) {
    assert.equal(parseProfileId(search), null, search);
  }
});

test("the teacher profile sees all modules including drafts", () => {
  assert.equal(seesAllModules(teacher), true);
  assert.equal(isVisible(published, teacher), true);
  assert.equal(isVisible(draft, teacher), true);
});

test("a student sees listed modules but never drafts", () => {
  assert.equal(seesAllModules(student), false);
  assert.equal(isVisible(published, student), true);
  assert.equal(isVisible(draft, student), false);
  assert.equal(isVisible({ id: "chemie-sek2-bindungsarten", draft: false }, student), false);
});
