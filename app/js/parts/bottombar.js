// Bottom bar on the phone (design/topic-page.md, „Untere Leiste“): first the page itself („Wissen“) in the subject
// colour, then one tab per panel in its fixed colour. Exactly one tab carries aria-current.
import { cloneTemplate, setAccent } from "../core/dom.js";
import { iconSvg } from "../core/icons.js";

// tabs: [{ view, label, icon, accent, open(done) }]; open is missing for the page itself.
// open(done) shows the view and calls done() when it closes by itself.
// Returns { open(view) }: the only way to open a view, used by the tabs and the start buttons in the panels.
export function buildBottombar(nav, tabs) {
  nav.style.setProperty("--columns", String(tabs.length));   // number of tabs, computed at run time
  let close = null;
  const buttons = tabs.map(tab => {
    const button = cloneTemplate("bottombar-tab").firstElementChild;
    setAccent(button, tab.accent);
    button.dataset.view = tab.view;
    button.insertAdjacentHTML("afterbegin", iconSvg(tab.icon));
    button.querySelector("span").textContent = tab.label;
    nav.append(button);
    return { button, tab };
  });
  const mark = view => {
    for (const { button } of buttons) {
      if (button.dataset.view === view) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  };
  const home = tabs[0].view;
  const back = () => {
    close = null;
    mark(home);
  };
  const open = tab => {
    if (close) close();
    mark(tab.view);
    close = tab.open(back);
  };
  for (const { button, tab } of buttons) {
    button.addEventListener("click", () => {
      if (!tab.open) {
        // „Wissen“ closes the view; again „Wissen“ scrolls to the top
        if (close) close();
        else window.scrollTo({ top: 0, behavior: "smooth" });
        back();
        return;
      }
      open(tab);
    });
  }
  mark(home);

  // --bottombar-h: height of the bar with safe area, only for top, scroll-margin and space at the bottom
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--bottombar-h", `${nav.offsetHeight}px`);
  }).observe(nav);

  return {
    open(view) {
      const tab = tabs.find(item => item.view === view && item.open);
      if (tab) open(tab);
      else console.warn(`bottom bar: no view "${view}"`);
    },
  };
}
