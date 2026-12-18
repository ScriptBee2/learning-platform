// Level A: ways between the pages (app/js/core/navigation.js). Every link carries the profile and the chosen language.
// Whether the target understands the link is checked by the walk-through in flows/subject.test.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startLink, subjectLink, topicLink } from "../../js/core/navigation.js";

const query = href => Object.fromEntries(new URL(href).searchParams);
const pathOf = href => new URL(href).pathname.replace(/^.*\/app\//, "app/");
const withLanguage = { profile: { id: "abcdef" }, chosenLang: "en" };
const withoutLanguage = { profile: { id: "abcdef" }, chosenLang: null };
const topic = { id: "math-a", types: [{ type: "rule-cards" }, { type: "quiz" }] };

test("every kind of link carries the profile id and the chosen language", () => {
  for (const href of [startLink(withLanguage), subjectLink({ id: "math" }, withLanguage), topicLink(topic, withLanguage)]) {
    const q = query(href);
    assert.deepEqual([q.id, q.lang], ["abcdef", "en"], href);
  }
});

test("without a chosen language no link carries one, so the profile's language applies on the next page", () => {
  for (const href of [startLink(withoutLanguage), subjectLink({ id: "math" }, withoutLanguage), topicLink(topic, withoutLanguage)])
    assert.equal("lang" in query(href), false, href);
});

test("without a profile no link carries an id", () => {
  assert.equal("id" in query(startLink({ profile: null, chosenLang: null })), false);
});

test("subject and topic links name what they open", () => {
  assert.equal(query(subjectLink({ id: "math" }, withoutLanguage)).subject, "math");
  assert.equal(query(topicLink(topic, withoutLanguage)).module, "math-a");
});

test("links point into app/, wherever the current page is", () => {
  assert.equal(pathOf(startLink(withoutLanguage)), "app/index.html");
  assert.equal(pathOf(topicLink(topic, withoutLanguage)), "app/html/page.html");
});
