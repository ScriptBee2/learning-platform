// Level B: the questions of every quiz.json (design/quiz.md, "Richtige Antwort und Reihenfolge"). The quiz takes
// options[a] as the right answer (without a: the first) and leaves out a question whose a is no option, with a
// warning only the console sees. So every question of the real data must have exactly one right answer.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { APP, readJson } from "../harness/app.js";

const LEVELS = ["easy", "medium", "hard"];
const quizzes = fs.readdirSync(path.join(APP, "data/content"), { recursive: true })
  .filter(file => path.basename(file) === "quiz.json").map(file => `data/content/${file}`).sort();

test("there are quiz files to check", () => {
  assert.ok(quizzes.length >= 3, `only ${quizzes.length} quiz.json found: the reader misses something`);
});

test("every quiz question has a level, a question and at least two different answers, and a names one of them", () => {
  const wrong = [];
  for (const file of quizzes) {
    readJson(file).questions.forEach((q, i) => {
      const where = `${file} #${i + 1}`;
      if (!LEVELS.includes(q.level)) wrong.push(`${where}: level "${q.level}"`);
      if (!q.question) wrong.push(`${where}: no question`);
      const options = q.options ?? [];
      if (options.length < 2) wrong.push(`${where}: fewer than two answers`);
      if (new Set(options.map(o => JSON.stringify(o))).size !== options.length) wrong.push(`${where}: the same answer twice, so two are right`);
      if ("a" in q && !(Number.isInteger(q.a) && q.a >= 0 && q.a < options.length)) wrong.push(`${where}: a = ${q.a} is not one of the ${options.length} answers`);
      if ("fixed" in q && typeof q.fixed !== "boolean") wrong.push(`${where}: fixed is not true/false`);
    });
  }
  assert.deepEqual(wrong, []);
});
