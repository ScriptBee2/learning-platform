// Main part „periodic table“ of a topic page (design/periodic-table.md): the table of the lib in the container,
// the element sheet as a dialog, and the bond mode for js/engine/bond.js (ctx.main.pick).
// The lib (lib/periodic-table/) knows no app keys: libT turns its keys into the keys of the app.
import { cloneTemplate, translateDom, loadStylesheet } from "../core/dom.js";
import { url } from "../core/paths.js";
import { openOverlay } from "../core/dialog.js";
import { connectTips } from "../core/tooltip.js";
import { PHONE } from "../core/phone.js";
import { loadElements, loadCategories } from "./elements.js";
import { createPeriodicTable, categoryClass } from "../../lib/periodic-table/periodic-table.js";
import { fillElementSheet } from "../../lib/periodic-table/element-sheet.js";

// first tab of the bottom bar, the hint in the head and the page frame for this main part
// (the table fits the window: design/periodic-table.md, „Entscheidungen (statt offener Punkte des Entwurfs)“, 1)
export const MAIN = {
  tab: { label: "chemistry.periodic-table.text.bar.table", icon: "table" },
  hint: "chemistry.periodic-table.text.page.hint",
  frame: "fit",
  notice: false,   // the hint stands under the table (lib), not on top (design/periodic-table.md, „Entscheidungen (statt offener Punkte des Entwurfs)“, 3)
};

const LIB_CSS = ["periodic-table.css", "element-sheet.css", "bond-film.css"];
const TEXT = "chemistry.periodic-table.text.";

// lib key → app key (design/periodic-table.md)
export function libTexts(t) {
  return (key, params) => {
    const [head, ...rest] = key.split(".");
    const tail = rest.join(".");
    if (head === "element") return t(`chemistry.element.${tail}`, params);
    if (head === "category") return t(`chemistry.element-group.${categoryClass(tail)}`, params);
    return t(TEXT + key, params);
  };
}

export async function mount(container, data, ctx) {
  const [elements, categories] = await Promise.all([
    loadElements(),
    loadCategories(),
    ...LIB_CSS.map(file => loadStylesheet(url(`lib/periodic-table/${file}`))),
  ]);
  const t = libTexts(ctx.t);
  const lang = ctx.session.lang;
  const outerExceptions = data?.outerExceptions ?? {};
  let picking = null;   // { onPick } while the bond mode is on

  function openSheet(element) {
    const dialog = cloneTemplate("element-sheet").firstElementChild;
    translateDom(dialog, ctx.t);
    const close = dialog.querySelector(".close");
    let current = element;
    let sheet = null;
    const fill = next => {
      // keep the focus on the paging button that was used
      const stepIndex = [...dialog.querySelectorAll(".element-sheet__step")].indexOf(document.activeElement);
      sheet?.destroy();   // takes away only what the lib added (head, body, paging); the × stays
      current = next;
      sheet = fillElementSheet(dialog, next, { elements, t, lang, outerExceptions, onStep: fill });
      if (stepIndex >= 0) {
        const step = dialog.querySelectorAll(".element-sheet__step")[stepIndex];
        if (step && getComputedStyle(step).visibility !== "hidden") step.focus();
        else close.focus();
      }
    };
    fill(element);
    const onKey = event => sheet.keydown(event);
    dialog.addEventListener("keydown", onKey);
    const untip = connectTips(dialog);
    const entry = openOverlay(dialog, {
      focus: close,
      onClose: () => {
        untip();
        sheet.destroy();
        dialog.removeEventListener("keydown", onKey);
        // after the dialog has given the focus back to the tile it was opened from: the tile shown last
        queueMicrotask(() => table.cell(current.symbol)?.focus());
      },
    });
    close.addEventListener("click", () => entry.close());
  }

  const table = createPeriodicTable(container, {
    elements,
    categories,
    t,
    phone: PHONE,
    onSelect: element => (picking ? picking.onPick(element) : openSheet(element)),
  });

  return {
    table,
    elements,
    // bond mode: filter off, only pickable tiles, a tap picks instead of opening the sheet
    pick({ pickable, onPick }) {
      picking = { onPick };
      table.setFilter(null);
      table.setPickable(pickable);
    },
    unpick() {
      picking = null;
      table.setPickable(null);
      table.setSelected([]);
    },
  };
}
