// Level E, in the browser: nothing is cut off and nothing covers a control, in every view (harness/views.js) on the
// PC and on the phone. This is what a look at a screenshot would catch:
// - no text is cut off by a box that hides its overflow (a box that scrolls on purpose, overflow auto/scroll, is fine;
//   so is an ellipsis or a line clamp the design asks for);
// - no formula (.katex) is cut off the same way;
// - every button and link of the active layer (the open dialog, else the page; on the phone also the bottom bar) can
//   be reached: at least one of 15 points spread over it is the control itself, not something lying on top of it;
// - on the phone every control for which the design names --control-height is at least that high (not the chips and
//   tiles of the libraries in lib/: there the values of the original apply).
// Games (lib/games) are not opened here.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp } from "../harness/app.js";
import { VIEWS, DEVICES, openView } from "../harness/views.js";
import { designFiles, tableRows } from "../harness/design-tables.js";

// selectors whose height the design ties to --control-height (outside the libraries)
const LIBRARIES = ["design/periodic-table.md", "design/games.md"];
const CONTROL_HEIGHT = [...new Set(designFiles().filter(file => !LIBRARIES.includes(file)).flatMap(tableRows)
  .filter(r => /--control-height/.test(`${r.pc} ${r.phone}`) && /height/.test(r.affects))
  .flatMap(r => r.selectors).filter(s => !/:hover|:focus|:active|::/.test(s)))];

const CHECK = `(device, controlSelectors) => {
  const problems = [];
  const label = el => (el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\\s+/).join(".") : "")
    + ' "' + (el.getAttribute("aria-label") || el.textContent).replace(/\\s+/g, " ").trim().slice(0, 40) + '"');
  const shown = el => el.checkVisibility({ visibilityProperty: true }) && !el.closest("[aria-hidden=true], [inert]");
  const hides = el => { const s = getComputedStyle(el); return /hidden|clip/.test(s.overflowX + " " + s.overflowY) && !/auto|scroll/.test(s.overflowX + " " + s.overflowY); };
  // an ellipsis or a line clamp the design asks for, and text only for screen readers (.sr-only: 1px, clipped)
  const intended = el => { const s = getComputedStyle(el); return s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none")
    || (el.getBoundingClientRect().width <= 1 && /inset\\(50%\\)|rect\\(0/.test(s.clipPath + " " + s.clip)); };
  const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());

  // 1 and 2: text and formulas inside a box that hides what sticks out
  const cut = el => {
    if (intended(el)) return null;
    if (hides(el) && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) return "its own box";
    const r = el.getBoundingClientRect();
    for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
      const s = getComputedStyle(box);
      if (/auto|scroll/.test(s.overflowX + " " + s.overflowY)) return null;   // scrolls on purpose
      if (!hides(box) || intended(box)) continue;
      const b = box.getBoundingClientRect();
      const inside = r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
      if (inside && (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 2 || r.bottom > b.bottom + 2)) return label(box);
      return null;
    }
    return null;
  };
  for (const el of document.querySelectorAll("body *")) {
    if (!shown(el) || !(ownText(el) || el.classList.contains("katex"))) continue;
    if (el.closest(".katex") && !el.classList.contains("katex")) continue;
    const by = cut(el);
    if (by) problems.push("cut off by " + by + ": " + label(el));
  }

  // 3: the middle of every control of the active layer is the control
  const dialogs = [...document.querySelectorAll("[role=dialog], [role=alertdialog]")].filter(d => d.checkVisibility());
  const layer = dialogs.length ? [dialogs.at(-1), ...document.querySelectorAll("nav.bottombar")] : [document.body];
  const controls = layer.flatMap(root => [...root.querySelectorAll("button, a[href], [role=button], [role=link]")])
    // a control that takes clicks only on its painted shape (pointer-events: none on itself, e.g. the mascot figure
    // of lib/) cannot be judged by points spread over its box: left out
    .filter(el => shown(el) && !el.disabled && getComputedStyle(el).pointerEvents !== "none");
  // a control may lie partly under another on purpose (cards stacked in a box show only their tab): it is covered
  // when none of 15 points spread over it reaches it
  for (const el of controls) {
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    let top = null, reached = false;
    for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.15, 0.5, 0.85]) {
      const hit = document.elementFromPoint(r.x + r.width * fx, r.y + r.height * fy);
      if (hit && (el.contains(hit) || hit.contains(el))) reached = true;
      else if (fx === 0.5 && fy === 0.5) top = hit;
    }
    if (!reached && top) problems.push("covered by " + label(top) + ": " + label(el));
  }
  window.scrollTo(0, 0);

  // 4: controls the design ties to --control-height, on the phone
  if (device === "phone") {
    const probe = document.createElement("div");
    probe.style.height = "var(--control-height)";
    document.body.append(probe);
    const min = probe.getBoundingClientRect().height;
    probe.remove();
    if (!min) problems.push("--control-height is not set");
    for (const selector of controlSelectors) {
      let elements;
      try { elements = [...document.querySelectorAll(selector)]; } catch { continue; }
      for (const el of elements.filter(shown)) {
        const h = el.getBoundingClientRect().height;
        if (h < min - 0.5) problems.push(selector + " is " + h.toFixed(1) + "px high, at least " + min + "px: " + label(el));
      }
    }
  }
  return [...new Set(problems)];
}`;

let app;
before(async () => { app = await startApp(); });
after(() => app?.close());

test("the design names controls with --control-height (the reader works)", () => {
  assert.ok(CONTROL_HEIGHT.length >= 3, `only ${CONTROL_HEIGHT.length} selectors with --control-height: ${CONTROL_HEIGHT}`);
});

for (const deviceSpec of DEVICES) {
  for (const view of VIEWS) {
    test(`${view[0]} on the ${deviceSpec[0]}: nothing cut off, no control covered${deviceSpec[0] === "phone" ? ", controls high enough" : ""}`, async () => {
      await openView(app, view, deviceSpec);
      try {
        const problems = await app.page.evaluate(`(${CHECK})(${JSON.stringify(deviceSpec[0])}, ${JSON.stringify(CONTROL_HEIGHT)})`);
        assert.deepEqual(problems, []);
      } finally {
        await app.page.viewport();
      }
    });
  }
}
