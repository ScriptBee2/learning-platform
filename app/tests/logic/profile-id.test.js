// Level A: the tool that makes profile ids (app/tools/profile-id.js) and the page that reads them
// (app/js/core/profile.js) agree: every id the tool makes is one the page accepts. Random bytes are passed in.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { APP } from "../harness/app.js";
import { generateProfileId } from "../../tools/profile-id.js";

// the rule of the page, read from its code (the page is the contract: an id it does not accept is lost)
const PAGE_RULE = (() => {
  const code = fs.readFileSync(path.join(APP, "js/core/profile.js"), "utf8");
  const [, source] = code.match(/if \(!\/(.+?)\/\.test\(id/) ?? [];
  assert.ok(source, "the id rule of js/core/profile.js was not found: the reader misses something");
  return new RegExp(source);
})();

// gives these bytes, in rounds of the size asked for
const bytesFrom = list => { let i = 0; return bytes => { for (let k = 0; k < bytes.length; k++) bytes[k] = list[i++ % list.length]; }; };

test("a made id is one the page accepts", () => {
  for (let i = 0; i < 500; i++) assert.match(generateProfileId(), PAGE_RULE);
});

test("the bytes decide the letters: 0 → a, 25 → z, 26 → a again", () => {
  assert.equal(generateProfileId(bytesFrom([0, 25, 26, 1, 2, 3])), "azabcd");
});

// 256 is no multiple of 26: the bytes from 234 on would make a–v more likely than w–z, so they are dropped
test("bytes from 234 on are dropped, so every letter is equally likely", () => {
  assert.equal(generateProfileId(bytesFrom([234, 255, 0, 240, 1, 2, 3, 4])), "abcdea");
});

test("when one round of bytes is not enough, the tool asks for more", () => {
  let rounds = 0;
  const fill = bytes => { rounds++; bytes.fill(rounds === 1 ? 250 : 7); };
  assert.equal(generateProfileId(fill), "hhhhhh");
  assert.equal(rounds, 2);
});
