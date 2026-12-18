// The phone limit of the whole page (DESIGN.md, Maße, Grenzen, Handy): up to 600 px.
export const PHONE = window.matchMedia("(max-width: 600px)");
// below 900 px the sidebar starts collapsed and lies over the content (design/topic-page.md)
export const NARROW = window.matchMedia("(max-width: 900px)");
