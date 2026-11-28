const NARROW_SCREEN = "(max-width: 900px)";

export function initSidebar(sidebar, toggle) {
  if (window.matchMedia(NARROW_SCREEN).matches) sidebar.classList.add("sidebar--collapsed");
  const syncExpanded = () => {
    toggle.setAttribute("aria-expanded", String(!sidebar.classList.contains("sidebar--collapsed")));
  };
  syncExpanded();
  toggle.addEventListener("click", () => {
    sidebar.classList.toggle("sidebar--collapsed");
    syncExpanded();
  });
}
