// Dialogs (design/base-components.md, Dialoge): overlay over everything, the dialog in it.
// Closing by ×, a click beside it and Escape. While open, the focus is in the dialog and every other child of body
// is inert; on closing both are taken back and the focus returns to the element that opened it.
// On the phone, panels open as a view (.overlay--view, design/topic-page.md): the same dialog, other values.
import { make } from "./dom.js";
import { PHONE } from "./phone.js";

const open = [];

document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || open.length === 0) return;
  event.preventDefault();
  open.at(-1).escape();
});

// dialog: div.dialog with role, aria-modal and its label already set
// options: view ("phone": a view of the bottom bar on the phone, a normal dialog on the PC; "fixed": always a view
// on the phone, .overlay--view-fixed; with both the bottom bar stays usable), onClose, escape (replaces closing by Escape and by a click beside),
// focus (the element that gets the focus; without it the dialog itself with tabindex="-1"),
// keep (children of body that stay usable, e.g. the bottom bar under a phone view)
export function openOverlay(dialog, { view = null, onClose, escape, focus, keep = [] } = {}) {
  const returnFocus = document.activeElement;
  const kind = view === "fixed" ? "overlay--view-fixed" : view === "phone" && PHONE.matches ? "overlay--view" : null;
  const overlay = make("div", kind ? `overlay ${kind}` : "overlay");
  const bottombar = document.querySelector("nav.bottombar");
  if (kind && bottombar) keep = [...keep, bottombar];
  overlay.append(dialog);
  // only what this dialog made inert is given back (a dialog over a dialog)
  const madeInert = [...document.body.children].filter(child => !child.inert && !keep.includes(child));
  for (const child of madeInert) child.inert = true;
  document.body.append(overlay);
  if (focus) focus.focus();
  else {
    dialog.tabIndex = -1;
    dialog.focus();
  }

  const entry = {
    overlay,
    dialog,
    closed: false,
    close() {
      if (entry.closed) return;
      entry.closed = true;
      open.splice(open.indexOf(entry), 1);
      overlay.remove();
      for (const child of madeInert) child.inert = false;
      onClose?.();
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus();
    },
    escape: () => (escape ? escape() : entry.close()),
  };
  // a click beside closes only if the press began on the overlay too (a selection ending beside does not)
  let pressedBeside = false;
  overlay.addEventListener("pointerdown", event => (pressedBeside = event.target === overlay));
  overlay.addEventListener("click", event => {
    if (event.target === overlay && pressedBeside) entry.escape();
    pressedBeside = false;
  });
  open.push(entry);
  return entry;
}

// the × of a title bar
export function closeButton(t, extra = "") {
  const button = make("button", `close ${extra}`.trim(), "×");
  button.type = "button";
  button.setAttribute("aria-label", t("common.close"));
  return button;
}

let ids = 0;
export const uniqueId = prefix => `${prefix}-${++ids}`;
