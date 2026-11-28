import { test } from "node:test";
import assert from "node:assert/strict";
import { startLink, hubLink, modulLink } from "../../js/core/navigation.js";

const grundlagen = { id: "mathe-sek2-grundlagen", typen: [{ typ: "regelkarten", slot: "main" }] };
const periodensystem = { id: "chemie-sek2-periodensystem", typen: [{ typ: "custom", href: "html/periodensystem.html" }] };

function query(href) {
  const url = new URL(href);
  return { path: url.pathname.split("/").slice(-2).join("/"), params: Object.fromEntries(url.searchParams) };
}

test("links carry the profile ID", () => {
  const session = { profileId: "abisve", langParam: null };
  assert.deepEqual(query(startLink(session)).params, { id: "abisve" });
  assert.deepEqual(query(hubLink({ id: "mathe" }, session)).params, { view: "hub", fach: "mathe", id: "abisve" });
});

test("an explicitly requested language travels with the links", () => {
  const session = { profileId: "abisve", langParam: "en" };
  assert.deepEqual(query(modulLink(grundlagen, session)).params, { view: "thema", modul: "mathe-sek2-grundlagen", id: "abisve", lang: "en" });
});

test("custom modules link to their own page", () => {
  const link = query(modulLink(periodensystem, { profileId: "abisve", langParam: null }));
  assert.equal(link.path, "html/periodensystem.html");
  assert.deepEqual(link.params, { id: "abisve" });
});

test("without a profile no ID is added", () => {
  assert.deepEqual(query(startLink({ profileId: null, langParam: null })).params, {});
});
