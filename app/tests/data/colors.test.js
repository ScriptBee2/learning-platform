// Level B: every subject of the catalog gets a colour in app/.
// app/js/parts/cards.js turns the subject accents into colour classes; if one is missing, the card stays grey.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT, readJson } from "../harness/app.js";
import { accentClass } from "../../js/parts/cards.js";

function css(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap(e => {
    const target = path.join(folder, e.name);
    return e.isDirectory() ? css(target) : e.name.endsWith(".css") ? [fs.readFileSync(target, "utf8")] : [];
  }).join("\n");
}

test("every subject accent of the catalog is a colour class in app/css that sets both --accent and --accent-text", () => {
  const all = css(path.join(REPO_ROOT, "app/css"));
  const missing = readJson("data/catalog.json").subjects.filter(subject => {
    const className = accentClass(subject.accent);
    const rule = new RegExp(`\\.${className}\\s*\\{([^}]*)\\}`).exec(all)?.[1] ?? "";
    return !/--accent:/.test(rule) || !/--accent-text:/.test(rule);
  }).map(subject => `${subject.id} → .${accentClass(subject.accent)}`);
  assert.deepEqual(missing, []);
});
