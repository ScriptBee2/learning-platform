// Level A: chance (app/js/core/random.js). Fixed random sources instead of Math.random: so every result is predictable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { shuffle, pick, pickOther } from "../../js/core/random.js";

// a fixed sequence of numbers in [0, 1), over and over from the start
const sequence = (...numbers) => { let i = 0; return () => numbers[i++ % numbers.length]; };

test("shuffle returns the same items, leaves the list itself as it was, and the same source gives the same order", () => {
  const list = ["a", "b", "c", "d", "e"];
  const copy = [...list];
  const once = shuffle(list, sequence(0.1, 0.7, 0.3, 0.9));
  assert.deepEqual([...once].sort(), [...list].sort());
  assert.deepEqual(list, copy, "shuffle changed the list itself");
  assert.deepEqual(shuffle(list, sequence(0.1, 0.7, 0.3, 0.9)), once);
});

test("shuffle can bring every item to the front (no item is stuck in its place)", () => {
  const list = ["a", "b", "c", "d"];
  const front = new Set();
  for (let k = 0; k < 40; k++) front.add(shuffle(list, sequence(k / 40, (k * 7 % 40) / 40, (k * 13 % 40) / 40))[0]);
  assert.deepEqual([...front].sort(), list);
});

test("pick takes an item of the list, and null from an empty list", () => {
  assert.equal(pick(["a", "b", "c"], () => 0), "a");
  assert.equal(pick(["a", "b", "c"], () => 0.999), "c");
  assert.equal(pick([], () => 0.5), null);
});

test("pickOther never gives the item to avoid, and null when there is no other", () => {
  for (const number of [0, 0.25, 0.5, 0.75, 0.999]) assert.notEqual(pickOther(["a", "b", "c"], "b", () => number), "b");
  assert.equal(pickOther(["b", "b"], "b", () => 0.5), null);
  assert.equal(pickOther([], "b", () => 0.5), null);
});
