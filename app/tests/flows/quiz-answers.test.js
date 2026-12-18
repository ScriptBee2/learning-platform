// Level D: right answer and order in the quiz (design/quiz.md, "Richtige Antwort und Reihenfolge"), with our own
// quiz.json instead of the real one: so it is known which answer is right without working out the content.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, texts, waitForRole, click, tap } from "../harness/app.js";

const DE = texts("de");
const PAGE = "html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa";
const QUESTIONS = [
  // fixed: order of the data, options[a] is right
  { level: "easy", question: "Fixed question", options: ["Yes", "No", "Maybe"], a: 1, fixed: true },
  // a without fixed: shuffled, the text at position a stays the right one
  { level: "easy", question: "Mixed question", options: ["one", "two", "three", "four"], a: 2 },
  // without a: the first is right
  { level: "easy", question: "First is right", options: ["first", "second"] },
  // a outside the answers: the question is left out instead of appearing without a right answer
  { level: "easy", question: "Broken question", options: ["x", "y"], a: 5 },
];
const RIGHT = { "Fixed question": "No", "Mixed question": "three", "First is right": "first" };

let app, page, played;
// one round for all tests: note the answers of every question and choose the one the data says is right
before(async () => {
  app = await startApp({ files: { "/app/data/content/math/sec-2/basics/quiz.json": JSON.stringify({ questions: QUESTIONS }) } });
  page = app.page;
  app.allow("warning", /^quiz: question left out, answer \d+ is not one of its \d+ options: Broken question/, "the broken question of the data is reported and left out");
  played = await round();
});
after(() => app?.close());

const question = () => page.evaluate(`document.querySelector("[role=dialog] .qz-q")?.textContent.trim() ?? null`);
const answers = () => page.evaluate(`[...document.querySelectorAll("[role=dialog] .qz-opt__text")].map(o => o.textContent.trim())`);

async function round() {
  await app.open(PAGE);
  await click(page, "button", DE("quiz.start"));
  await click(page, "button", DE("exercises.level.easy"), { prefix: true });
  const seen = {};
  for (;;) {
    await page.waitFor(`document.querySelector("[role=dialog] .qz-q") || document.querySelector("[role=dialog] .qz-done__score")`);
    const q = await question();
    if (q === null) break;
    seen[q] = await answers();
    const index = seen[q].indexOf(RIGHT[q]);
    assert.ok(index >= 0, `${q}: the right answer is missing among ${seen[q]}`);
    await tap(page, "[role=dialog] .qz-opt", { index });
    // the chosen answer is marked as right
    assert.equal(await page.evaluate(`document.querySelectorAll("[role=dialog] .qz-opt")[${index}].classList.contains("qz-opt--ok")`), true, q);
    await page.waitFor(`document.querySelector("[role=dialog] .qz-q")?.textContent.trim() !== ${JSON.stringify(q)}`);
  }
  const result = await page.evaluate(`document.querySelector("[role=dialog] .qz-done__score").textContent`);
  return { seen, result };
}

test("a fixed question keeps the order of the data, and its answer a is the right one", () => {
  assert.deepEqual(played.seen["Fixed question"], ["Yes", "No", "Maybe"]);
});

test("with a but without fixed, the answer at a stays the right one wherever it is shown; without a the first is right", () => {
  // round() always chooses the answer the data says is right and checks the mark
  assert.deepEqual([...played.seen["Mixed question"]].sort(), ["four", "one", "three", "two"]);
  assert.ok(played.seen["First is right"]);
});

test("a question whose a is not one of its answers is left out, and the round counts only the others", () => {
  assert.equal("Broken question" in played.seen, false);
  assert.equal(played.result.replace(/\s+/g, " ").trim(), DE("quiz.score", { score: 3, total: 3 }));
});
