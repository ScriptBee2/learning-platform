import { test } from "node:test";
import assert from "node:assert/strict";
import { createTimers } from "../../js/core/timers.js";

test("clear stops pending timeouts, intervals and animation frames", context => {
  context.mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  const frames = new Map();
  let nextFrame = 1;
  globalThis.requestAnimationFrame = callback => { frames.set(nextFrame, callback); return nextFrame++; };
  globalThis.cancelAnimationFrame = id => frames.delete(id);
  context.after(() => { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; });

  const calls = [];
  const timers = createTimers();
  timers.later(() => calls.push("later"), 100);
  timers.every(() => calls.push("every"), 50);
  timers.frame(() => calls.push("frame"));

  context.mock.timers.tick(60);
  assert.deepEqual(calls, ["every"]);

  timers.clear();
  context.mock.timers.tick(500);
  assert.equal(frames.size, 0);
  assert.deepEqual(calls, ["every"]);
});

test("a timeout scheduled from a callback is cleared too", context => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const calls = [];
  const timers = createTimers();
  timers.later(() => {
    calls.push("first");
    timers.later(() => calls.push("second"), 100);
  }, 100);

  context.mock.timers.tick(100);
  timers.clear();
  context.mock.timers.tick(500);
  assert.deepEqual(calls, ["first"]);
});

test("cancel stops one timeout and leaves the others running", context => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const calls = [];
  const timers = createTimers();
  const missed = timers.later(() => calls.push("missed"), 100);
  timers.later(() => calls.push("next"), 100);

  timers.cancel(missed);
  context.mock.timers.tick(100);
  assert.deepEqual(calls, ["next"]);
});
