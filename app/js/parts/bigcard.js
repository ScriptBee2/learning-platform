// The card in the dialog (design/cards.md): flash card and punch card are the same dialog.
// Coloured title bar with ×, below it the back of the card, which scrolls.
import { cloneTemplate, setAccent } from "../core/dom.js";
import { openOverlay, closeButton, uniqueId } from "../core/dialog.js";

// fill(body) puts the back into div.bigcard__body; bodyClass: "prose" (flash card) or "rule-detail" (punch card)
export function openBigcard({ title, accent, bodyClass, fill, t }) {
  const dialog = cloneTemplate("bigcard").firstElementChild;
  setAccent(dialog, accent);
  const text = dialog.querySelector(".bigcard__text");
  text.id = uniqueId("bigcard-title");
  text.textContent = title;
  dialog.setAttribute("aria-labelledby", text.id);
  const close = closeButton(t, "close--on-accent");
  dialog.querySelector(".bigcard__title").append(close);
  const body = dialog.querySelector(".bigcard__body");
  body.classList.add(bodyClass);
  fill(body);
  const entry = openOverlay(dialog, { focus: close });
  close.addEventListener("click", entry.close);
  return entry;
}
