// Level C: the design guidelines are split into the core DESIGN.md and one file per building block in design/.
// References between them are Markdown links; each must point to a file and, if it has an anchor, to a heading.
// Agents and people follow these links, so a broken one sends them to nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const ROOT = new URL("../../../", import.meta.url);
const read = file => readFileSync(new URL(file, ROOT), "utf8");
const blocks = readdirSync(new URL("design", ROOT)).filter(n => n.endsWith(".md")).sort().map(n => "design/" + n);
const all = ["DESIGN.md", ...blocks];
const withoutCode = md => md.replace(/^```[\s\S]*?^```/gm, "");

// anchors as on GitHub: lower case, punctuation gone, spaces to "-"; the same heading again gets -1, -2 …
function anchors(md) {
  const seen = new Map();
  return new Set([...withoutCode(md).matchAll(/^#{1,6} (.+)$/gm)].map(([, title]) => {
    const anchor = title.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
    const n = seen.get(anchor) ?? 0;
    seen.set(anchor, n + 1);
    return n ? `${anchor}-${n}` : anchor;
  }));
}

function target(from, link) {
  const [file, anchor] = link.split("#");
  const path = file ? new URL(file, new URL(from, ROOT)).pathname.slice(ROOT.pathname.length) : from;
  return { path, anchor };
}

test("every link between the design files points to an existing file and heading", () => {
  const broken = [];
  for (const from of all) {
    for (const [, link] of withoutCode(read(from)).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/.test(link)) continue;
      const { path, anchor } = target(from, link);
      if (!path.endsWith(".md")) continue;
      if (!existsSync(new URL(path, ROOT))) { broken.push(`${from}: ${link} (file missing)`); continue; }
      if (anchor && !anchors(read(path)).has(decodeURIComponent(anchor))) broken.push(`${from}: ${link} (heading missing)`);
    }
  }
  assert.deepEqual(broken, [], "broken links:\n" + broken.join("\n"));
});

test("design files refer to each other by link, not by section number", () => {
  const numbers = all.flatMap(f => [...read(f).matchAll(/Abschnitte? \d+/g)].map(([t]) => `${f}: ${t}`));
  assert.deepEqual(numbers, [], "references by number: " + numbers.join(", "));
});

test("the core's reading table names every design file, and only existing ones", () => {
  const table = read("DESIGN.md").split("## Was lesen?")[1]?.split("\n## ")[0] ?? "";
  assert.ok(table, "DESIGN.md has no section „Was lesen?“");
  const named = new Set([...table.matchAll(/`(design\/[\w-]+\.md)`/g)].map(([, f]) => f));
  assert.deepEqual([...named].filter(f => !blocks.includes(f)), [], "the table „Was lesen?“ names files that do not exist");
  assert.deepEqual(blocks.filter(f => !named.has(f)), [], "the table „Was lesen?“ misses a file");
});

test("every design file starts with a title and a link back to the core", () => {
  const without = blocks.filter(f => !/^# .+\n\n.*\]\(\.\.\/DESIGN\.md\)/.test(read(f)));
  assert.deepEqual(without, [], "without title or link to the core: " + without.join(", "));
});

test("every design file says where its contents come from (line „Inhalte“)", () => {
  const without = blocks.filter(f => !/^\*\*Inhalte:\*\* \S/m.test(read(f).split("\n## ")[0]));
  assert.deepEqual(without, [], "without line „Inhalte“ in the head: " + without.join(", "));
});
