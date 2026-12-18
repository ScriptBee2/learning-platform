// Tooltips (design/base-components.md, Auswahl und Anzeige): span.tip > span.tip__bubble > span.tip__tail.
// Hover and focus open them by CSS; tapping opens (.is-open), tapping again or beside closes. Escape closes
// the open tip and stops there, so a dialog around it stays open. Listeners sit on root, not on the document.
export function connectTips(root) {
  const close = except => {
    let closed = false;
    for (const tip of root.querySelectorAll(".tip.is-open")) {
      if (tip === except) continue;
      tip.classList.remove("is-open");
      closed = true;
    }
    return closed;
  };
  const onClick = event => {
    // a tap into the open bubble leaves it open (reading, selecting)
    if (event.target.closest(".tip__bubble")) return;
    const tip = event.target.closest(".tip");
    if (!tip || !root.contains(tip)) {
      close();
      return;
    }
    close(tip);
    tip.classList.toggle("is-open");
  };
  const onKey = event => {
    if (event.key !== "Escape") return;
    if (close()) event.stopPropagation();
  };
  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);
  return () => {
    root.removeEventListener("click", onClick);
    root.removeEventListener("keydown", onKey);
    close();
  };
}
