// Mock test locked on the phone (design/mock-test.md, „Am Handy gesperrt“): instead of the topic page the mascot
// says in a bubble that the test is meant for the PC. Opened from the index card on the subject page, and when the
// topic page of a mock test is opened directly on the phone (then over the subject page).
import { url } from "../core/paths.js";
import { loadTemplates, cloneTemplate, translateDom } from "../core/dom.js";
import { openOverlay, closeButton } from "../core/dialog.js";
import { loadFigure, mascotName } from "../core/mascot.js";
import { PHONE } from "../core/phone.js";

// asked at the moment of the tap, so turning the phone or resizing the window counts
export const phoneLocked = entry => PHONE.matches && entry.types.some(part => part.type === "mock-test");

export async function openPhoneHint(session) {
  const { t, profile } = session;
  await loadTemplates(url("html/templates/mock-test.html"));
  const hint = cloneTemplate("mock-test-phone").firstElementChild;
  translateDom(hint, t);
  hint.querySelector(".mock-test-phone__name").textContent = mascotName(profile, t);
  const close = closeButton(t, "mock-test-phone__close");
  hint.querySelector(".mock-test-phone__bubble").prepend(close);
  const ok = hint.querySelector(".mock-test-phone__ok");

  let figure = null;
  const overlay = openOverlay(hint, { focus: ok, onClose: () => figure?.destroy() });
  close.addEventListener("click", () => overlay.close());
  ok.addEventListener("click", () => overlay.close());

  // the figure may be missing: the hint stays without it
  loadFigure(profile.mascot.type)
    .then(Figure => {
      if (!overlay.closed) figure = Figure.create(hint.querySelector(".mock-test-phone__figure"), { clip: "idleCalm" });
    })
    .catch(error => console.warn("mock test hint without mascot:", error));
}
