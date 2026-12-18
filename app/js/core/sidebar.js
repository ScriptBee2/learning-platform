// Sidebar (design/topic-page.md, „Seitenleiste“): opens and closes by its grip. Closed it slides out to the right,
// only the grip stays visible. Below 900 px it starts closed and lies over the content when open.
import { NARROW } from "./phone.js";

export function setupSidebar(sidebar) {
  const toggle = sidebar.querySelector(".sidebar__toggle");
  const set = collapsed => {
    sidebar.classList.toggle("sidebar--collapsed", collapsed);
    toggle.setAttribute("aria-expanded", String(!collapsed));
  };
  set(NARROW.matches);
  NARROW.addEventListener("change", () => set(NARROW.matches));
  toggle.addEventListener("click", () => set(!sidebar.classList.contains("sidebar--collapsed")));
}
