// Shared helpers for the tests of app/ (rules: app/tests/test-concept.md, "Einen Test schreiben").
// - One Chrome per test file, one tab per app; every page starts clean (empty local and session storage).
// - Find elements by role and name, like a user or a screen reader; click and type with real input events.
// - Never wait a fixed time: waitFor waits for a state, click and focusOn wait for their element.
// - Motion is off (prefers-reduced-motion: reduce), every request is logged.
// - After every test the console of every app is checked: an error or warning the test did not allow fails it.
import fs from "node:fs";
import path from "node:path";
import { afterEach, after } from "node:test";
import { startStaticServer, REPO_ROOT } from "./static-server.js";
import { launchBrowser, WAIT_MS, deadline } from "./browser.js";
import * as clock from "./clock.js";

export { REPO_ROOT, WAIT_MS };
export const FIXTURES = path.join(REPO_ROOT, "app/tests/fixtures");
// paths relative to app/: app/ reads only from app/
export const APP = path.join(REPO_ROOT, "app");
export const readJson = relative => JSON.parse(fs.readFileSync(path.join(APP, relative), "utf8"));

// Mutation check without changing the code on disk: APP_MUTATION='[{"file":"js/…","from":"…","to":"…"}]'
// serves that file of app/ with this change. Only for runs by hand, never set it in a test file.
function mutations() {
  if (!process.env.APP_MUTATION) return {};
  return Object.fromEntries(JSON.parse(process.env.APP_MUTATION).map(({ file, from, to }) => {
    const text = fs.readFileSync(path.join(APP, file), "utf8");
    if (!text.includes(from)) throw new Error(`Mutation: "${from}" is not in ${file}`);
    return [`/app/${file}`, text.replace(from, to)];
  }));
}

// ---------- Console: errors and warnings ----------
// Messages every page may write, with the reason. Keep this list short; a test allows its own with app.allow().
const KNOWN = [
  // [kind, pattern, reason]
];
const apps = new Set();   // apps used since the last check (closed ones are checked once more, then dropped)

// fails the test if an app wrote an error or warning that is neither known nor allowed by the test; waits first until
// every open app has settled, so a late error belongs to the test that caused it
afterEach(async () => {
  const unexpected = [];
  for (const app of apps) {
    if (!app.closed) await settled(app.page).catch(error => unexpected.push(`not settled: ${error.message}`));
    unexpected.push(...app.unexpected());
    app.forget();
    if (app.closed) apps.delete(app);
  }
  if (unexpected.length) throw new Error(`console of the page:\n${unexpected.join("\n")}`);
});

let browser = null;   // one Chrome per test file, started by the first app
// Apps still open at the end of the file are closed (and their console checked) before Chrome; a Chrome that did not
// start was already reported by the test that needed it.
after(async () => {
  const late = [];
  for (const app of apps) if (!app.closed) await app.close().catch(error => late.push(error.message));
  const started = await browser?.catch(() => null);
  await started?.close();
  if (late.length) throw new Error(late.join("\n"));
});

// ---------- Settled: the page has finished what it started ----------
// No open request for QUIET_MS, the fonts loaded, two frames drawn (without the clock; with the clock the frames come
// only with clock.advance). A page counts as ready by its first element of a role, but icons, figures and panels
// come after it (inlineSvg(...).then): measurements, the console check and "every picture named" wait for this.
const QUIET_MS = 300;
export async function settled(page) {
  const end = Date.now() + WAIT_MS;
  let quietSince = Date.now();
  for (;;) {
    if (page.inflight.size) quietSince = Date.now();
    else if (Date.now() - quietSince >= QUIET_MS) break;
    if (Date.now() > end) throw new Error(`requests still open: ${[...page.inflight.values()].join(", ")}`);
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  // With the clock stopped, nothing that waits for time ends by itself (not even fonts.ready): there the network is
  // all that is waited for. And no wait in the page may hang the test, so it has a deadline too.
  if (page.clockInstalled) return;
  await deadline(page.evaluate("document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))"),
    WAIT_MS, () => "fonts or frames did not finish");
}

// Profiles come from app/tests/fixtures/profiles; further replacements (files, folders) as in static-server
export async function startApp({ files = {}, overrides = {} } = {}) {
  files = { ...mutations(), ...files };
  const server = await startStaticServer({
    overrides: { "/app/profiles/": path.join(FIXTURES, "profiles"), ...overrides },
    files
  });
  let page;
  try {
    browser ??= launchBrowser();
    page = await (await browser).newPage();
    const requests = [];
    page.on(message => { if (message.method === "Network.requestWillBeSent") requests.push(message.params.request.url); });
    await page.send("Network.enable");
    await page.send("Network.setCacheDisabled", { cacheDisabled: true });
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

    let allowed = [];
    const app = {
      page,
      requests,
      url: server.url,
      closed: false,
      // opens a page of the app after emptying the page's storage; target relative to app/, e.g. "index.html?id=aaaaaa"
      async open(target) {
        await clock.uninstall(page);
        await page.goto(server.url("app/tests/harness/blank.html"));
        await page.evaluate("localStorage.clear(), sessionStorage.clear()");
        requests.length = 0;
        await page.goto(server.url("app/" + target));
        await settled(page);
      },
      // allows an error or warning in this test only; the reason says why the page may write it
      allow(kind, pattern, reason) {
        if (!["error", "warning"].includes(kind) || !(pattern instanceof RegExp) || !reason) throw new Error("allow(kind, RegExp, reason)");
        allowed.push([kind, pattern]);
      },
      unexpected() {
        return page.log.filter(({ kind, text }) => ![...KNOWN, ...allowed].some(([k, pattern]) => k === kind && pattern.test(text)))
          .map(({ kind, text }) => `${kind}: ${text}`);
      },
      forget() {
        page.log.length = 0;
        allowed = [];
      },
      // closes the tab; with check (the default) the page settles first and its console is checked one last time
      async close({ check = true } = {}) {
        if (app.closed) return;
        app.closed = true;
        let unexpected = [];
        try {
          if (check) {
            await settled(page).catch(error => unexpected.push(`not settled: ${error.message}`));
            unexpected.push(...app.unexpected());
            app.forget();
          }
        } finally {
          try { await page.close(); } finally { await server.close(); }
        }
        if (unexpected.length) throw new Error(`console of the page:\n${unexpected.join("\n")}`);
      }
    };
    apps.add(app);
    return app;
  } catch (error) {
    await page?.close().catch(() => {});
    await server.close();
    throw error;
  }
}

// An app of its own for one test (own tab: own clock, own data); closed afterwards, its console checked after the test
export async function withApp(options, use) {
  const app = await startApp(options);
  let failed = false;
  try { return await use(app); }
  catch (error) { failed = true; throw error; }
  // after a failure the console is left to afterEach, so the failure itself is what the test reports
  finally { await app.close({ check: !failed }); }
}

// A file (or folder) the test takes away on purpose: allows exactly the failed requests (404) below this path and, if
// the page reports it, exactly this warning (a RegExp, or the start of the text); nothing else with similar words
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function allowMissing(app, urlPath, warning, reason = "the test takes this file away") {
  app.allow("error", new RegExp(`^Failed to load resource: the server responded with a status of 404 \\(Not Found\\) \\S*${escape(urlPath)}\\S*$`), reason);
  if (warning) app.allow("warning", warning instanceof RegExp ? warning : new RegExp(`^${escape(warning)}`), reason);
}

// i18n:<key> in data → the text in this language; anything else as it is
export const resolver = t => value => (typeof value === "string" && value.startsWith("i18n:") ? t(value.slice(5)) : value);

// the dialogs that are open right now (as an expression in the page)
export const OPEN_DIALOGS = `[...document.querySelectorAll("[role=dialog], [role=alertdialog]")].filter(d => d.checkVisibility())`;

// ---------- Role and name ----------
// Deliberately small: the roles the app uses today. The name roughly follows the browsers' rule:
// aria-label, aria-labelledby, else the visible text including the alt of images; parts with aria-hidden do not count.
const ROLES = `{
  link: "a[href], [role=link]",
  button: "button, [role=button]",
  heading: "h1, h2, h3, h4, h5, h6, [role=heading]",
  status: "[role=status], output",
  dialog: "dialog[open], [role=dialog]",
  img: "img[alt]:not([alt='']), svg[role=img], [role=img]"
}`;

const NAME = `function name(el) {
  if (el.getAttribute("aria-label")) return el.getAttribute("aria-label").trim();
  const by = el.getAttribute("aria-labelledby");
  if (by) return by.split(/\\s+/).map(id => document.getElementById(id)?.textContent ?? "").join(" ").trim();
  const text = node => {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1 || node.getAttribute("aria-hidden") === "true" || node.tagName.toLowerCase() === "annotation") return "";
    if (node.tagName === "IMG") return node.getAttribute("alt") ?? "";
    return [...node.childNodes].map(text).join("");
  };
  return text(el).replace(/\\s+/g, " ").trim();
}`;

// visible for a person and a screen reader: shown, and not inside aria-hidden
const VISIBLE = `const visible = el => !el.closest("[aria-hidden=true]") && el.checkVisibility({ visibilityProperty: true });`;

// Visible elements of a role as [{ name, ...extra }]; extra reads more properties, e.g. href or level
export function byRole(page, role, extra = "(() => ({}))") {
  return page.evaluate(`(() => {
    ${NAME} ${VISIBLE}
    return [...document.querySelectorAll(${ROLES}[${JSON.stringify(role)}])].filter(visible)
      .map(el => ({ name: name(el), ...(${extra})(el) }));
  })()`);
}

export const links = page => byRole(page, "link", "el => ({ href: el.href })");
export const headings = page => byRole(page, "heading", "el => ({ level: Number(el.getAttribute('aria-level') ?? el.tagName.slice(1)) })");

// Waits until there is a visible element of this role (optionally with this name, with `prefix` only its start)
export function waitForRole(page, role, name, { prefix = false } = {}) {
  const check = name === undefined ? "list.length > 0"
    : prefix ? `list.some(e => e.name.startsWith(${JSON.stringify(name)}))` : `list.some(e => e.name === ${JSON.stringify(name)})`;
  return page.waitFor(`(() => { ${NAME} ${VISIBLE}
    const list = [...document.querySelectorAll(${ROLES}[${JSON.stringify(role)}])].filter(visible)
      .map(el => ({ name: name(el) }));
    return ${check};
  })()`);
}

// Texts as the page loads them: the language, what is missing from German, placeholders filled
export function texts(lang) {
  const de = readJson("i18n/de.json");
  const own = lang === "de" ? {} : readJson(`i18n/${lang}.json`);
  const all = { ...de, ...own };
  return (key, params = {}) => {
    if (!Object.hasOwn(all, key)) throw new Error(`text key missing in i18n/de.json: ${key}`);
    return all[key].replace(/\{(\w+)\}/g, (m, n) => params[n] ?? m);
  };
}

// ---------- Using the page like a person ----------
// Real mouse and keyboard events through DevTools: a click moves the focus as in the browser, keys go to the
// focused element (not only as an event on document).

// test of a name: exact, with `prefix` only the start, or a RegExp (as code for the page)
const matches = (name, prefix) => name instanceof RegExp ? `${name}.test(name(el))`
  : prefix ? `name(el).startsWith(${JSON.stringify(name)})` : `name(el) === ${JSON.stringify(name)}`;

// Waits until the element is there, visible and (for the mouse) not covered, scrolls it into view; { x, y } of its
// middle. find is code for the page that gives { el, hidden }. On timeout it says what was wrong.
async function reach(page, find, label, { uncovered = true } = {}) {
  const where = () => page.evaluate(`(() => { ${NAME} ${VISIBLE}
    const { el, hidden } = ${find};
    if (!el) return { problem: hidden ? "there, but hidden" : "not there" };
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    const top = document.elementFromPoint(x, y);
    if (${uncovered} && top && !el.contains(top)) return { problem: "covered by " + top.tagName.toLowerCase() + (top.className ? "." + String(top.className).trim().replace(/\\s+/g, ".") : "") };
    return { x, y };
  })()`);
  let last;
  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    last = await where();
    if (!last.problem) return last;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`${label}: ${last.problem}\nPage errors: ${page.errors.join(" | ") || "none"}`);
}

const byName = (role, name, prefix) => `(() => {
  const all = [...document.querySelectorAll(${ROLES}[${JSON.stringify(role)}])].filter(el => ${matches(name, prefix)});
  return { el: all.find(visible) ?? null, hidden: all.length > 0 };
})()`;

async function mouse(page, { x, y }) {
  for (const type of ["mousePressed", "mouseReleased"])
    await page.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
}

// Clicks the visible element of this role with this name (exact, with `prefix` only the start, or a RegExp)
export async function click(page, role, name, { prefix = false } = {}) {
  await mouse(page, await reach(page, byName(role, name, prefix), `click ${role} "${name}"`));
}

// Taps the element of a CSS selector with the mouse (with `index` the n-th visible one). Only where there is no
// role and name to find it by, or where design/ names the class as the contract (e.g. the tiles of the periodic table).
export async function tap(page, selector, { index = 0 } = {}) {
  const find = `(() => { const all = [...document.querySelectorAll(${JSON.stringify(selector)})];
    return { el: all.filter(visible)[${index}] ?? null, hidden: all.length > 0 }; })()`;
  await mouse(page, await reach(page, find, `tap ${selector}`));
}

const KEY_CODES = { Escape: 27, Enter: 13, Tab: 9, " ": 32, ArrowLeft: 37, ArrowRight: 39 };
// presses a key on the focused element (Escape, Enter, Tab, " ", ArrowLeft, ArrowRight)
export async function press(page, key, { shift = false } = {}) {
  if (!Object.hasOwn(KEY_CODES, key)) throw new Error(`press: unknown key ${key}`);
  const code = key === " " ? "Space" : key;
  const base = { key, code, windowsVirtualKeyCode: KEY_CODES[key], modifiers: shift ? 8 : 0 };
  await page.send("Input.dispatchKeyEvent", { type: "keyDown", ...base, ...(key === "Enter" ? { text: "\r" } : {}) });
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
}

// Name of the focused element (empty when nothing in particular is focused)
export function focusedName(page) {
  return page.evaluate(`(() => { ${NAME} const el = document.activeElement; return !el || el === document.body ? "" : name(el); })()`);
}

// Open dialogs (role=dialog or alertdialog) with their name
export function dialogs(page) {
  return page.evaluate(`(() => { ${NAME}
    return [...document.querySelectorAll("[role=dialog], [role=alertdialog], dialog[open]")]
      .filter(el => el.checkVisibility({ visibilityProperty: true }))   // a dialog may hide its page with aria-hidden, not itself
      .map(el => ({ role: el.getAttribute("role") ?? "dialog", name: name(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") ? el : document.createElement("x")) }));
  })()`);
}

// Puts the focus on the visible element of this role with this name (as if tabbed to it; then e.g. press Enter)
export async function focusOn(page, role, name, { prefix = false } = {}) {
  await reach(page, byName(role, name, prefix), `focus ${role} "${name}"`, { uncovered: false });
  const ok = await page.evaluate(`(() => { ${NAME} ${VISIBLE}
    const { el } = ${byName(role, name, prefix)};
    el?.focus();
    return !!el && document.activeElement === el;
  })()`);
  if (!ok) throw new Error(`cannot focus: ${role} "${name}"`);
}
