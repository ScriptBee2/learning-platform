import { test } from "node:test";
import assert from "node:assert/strict";
import { pick, pickOther } from "../../js/core/random.js";

test("pick returns an element of the list", () => {
  const items = ["a", "b", "c"];
  for (let i = 0; i < 50; i++) assert.ok(items.includes(pick(items)));
});

test("pickOther never returns the excluded element", () => {
  for (let i = 0; i < 50; i++) assert.notEqual(pickOther(["a", "b", "c"], "a"), "a");
});

test("pickOther returns null instead of looping when there is no other element", () => {
  assert.equal(pickOther(["a"], "a"), null);
  assert.equal(pickOther([], "a"), null);
});
