// Level B: the catalog and the content files fit together (app/data/catalog.json, app/data/content/).
// The types come from the catalog itself, never from a list in this test: a new type needs no change here.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { APP, readJson } from "../harness/app.js";

const catalog = readJson("data/catalog.json");

test("every module id is <subject>-<level>-<topic>, and no id is used twice", () => {
  const wrong = catalog.modules.filter(entry => entry.id !== `${entry.subject}-${entry.level}-${entry.topic}`).map(entry => entry.id);
  assert.deepEqual(wrong, []);
  const ids = catalog.modules.map(entry => entry.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test("every building block of a module (drafts excepted) has its content file data/content/<subject>/<level>/<topic>/<type>.json, readable as JSON", () => {
  const problems = [];
  let checked = 0;
  for (const entry of catalog.modules) {
    for (const part of entry.types ?? []) {
      const file = `data/content/${entry.subject}/${entry.level}/${entry.topic}/${part.type}.json`;
      // a draft may still lack its files (only the teacher sees it, and then the error display); a file that is there
      // must still be JSON
      if (entry.draft && !fs.existsSync(path.join(APP, file))) continue;
      checked++;
      try {
        JSON.parse(fs.readFileSync(path.join(APP, file), "utf8"));
      } catch (error) {
        problems.push(`${entry.id}: ${file} (${error.code ?? error.message})`);
      }
    }
  }
  assert.ok(checked >= 10, `only ${checked} content files checked: the catalog reader misses something`);
  assert.deepEqual(problems, []);
});
