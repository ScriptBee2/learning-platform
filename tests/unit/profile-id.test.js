import { test } from "node:test";
import assert from "node:assert/strict";
import { generateProfileId } from "../../tools/profile-id.js";
import { PROFILE_ID_PATTERN } from "../../js/core/profile.js";

function bytesFrom(sequence) {
  let next = 0;
  return bytes => {
    for (let i = 0; i < bytes.length; i++) bytes[i] = sequence[next++ % sequence.length];
  };
}

test("generated IDs match the profile ID pattern", () => {
  for (let i = 0; i < 200; i++) assert.match(generateProfileId(), PROFILE_ID_PATTERN);
});

test("bytes are mapped onto the alphabet", () => {
  assert.equal(generateProfileId(bytesFrom([0, 1, 2, 25, 26, 51])), "abczaz");
});

test("bytes that would bias the alphabet are skipped", () => {
  assert.equal(generateProfileId(bytesFrom([255, 234, 0, 1, 2, 3, 4, 5])), "abcdef");
});
