// Panels der Seitenleiste: ein Rahmen für alle Bausteine.
// Jede Engine mit Seitenleisten-Panel exportiert PANEL = { title, icon, accent, rank }:
//   title  i18n-Schlüssel des Titels
//   icon   Schlüssel in ICONS (Strich-Icon wie die Fach-Icons)
//   accent feste Farbe des Bausteins (überall gleich), optional
//   rank   Platz im Lernweg: 1 Lernkarten, 2 Übungen, 3 Quiz, 4 Spiele
//   key    Name des Bausteins (data-baustein am Panel; auf dem Handy ein Eintrag der unteren Leiste)
// Die Seite sortiert die Panels nach rank; im Katalog steht nur, welche Bausteine ein Modul hat.

import { vorlage } from "./vorlagen.js";

const SVG = '<svg class="panel__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const DOT = 'fill="currentColor" stroke="none"';

export const ICONS = {
  karten: SVG + '<rect x="3.5" y="8" width="13" height="12" rx="2"/><path d="M7.5 8V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/></svg>',
  stift: SVG + '<path d="M15.5 4.5l4 4L9 19H5v-4z"/><path d="M13 7l4 4"/></svg>',
  quiz: SVG + '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.8" r=".7" ' + DOT + "/></svg>",
  wuerfel: SVG + '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.5" cy="8.5" r="1" ' + DOT + '/><circle cx="12" cy="12" r="1" ' + DOT + '/><circle cx="15.5" cy="15.5" r="1" ' + DOT + "/></svg>",
  lochkarte: SVG + '<path d="M5 4h11l3 3v13H5z"/><path d="M16 4v3h3"/><circle cx="8" cy="9" r=".9"/><circle cx="8" cy="13" r=".9"/><circle cx="8" cy="17" r=".9"/><path d="M11 10h5M11 14h5"/></svg>',
  bindung: SVG + '<circle cx="6.5" cy="12" r="3.5"/><circle cx="17.5" cy="12" r="3.5"/><path d="M10 11h4M10 13h4"/></svg>',
  tabelle: SVG + '<rect x="3" y="4" width="4" height="4" rx=".6"/><rect x="17" y="4" width="4" height="4" rx=".6"/><rect x="3" y="10" width="4" height="4" rx=".6"/><rect x="8" y="10" width="4" height="4" rx=".6"/><rect x="12.5" y="10" width="4" height="4" rx=".6"/><rect x="17" y="10" width="4" height="4" rx=".6"/><rect x="3" y="16" width="4" height="4" rx=".6"/><rect x="8" y="16" width="4" height="4" rx=".6"/><rect x="12.5" y="16" width="4" height="4" rx=".6"/><rect x="17" y="16" width="4" height="4" rx=".6"/></svg>'
};

// Panel aus der Vorlage „panel" (html/vorlagen/kern.html): Titel mit Icon, darunter der Inhalt der Engine.
// Gibt das Panel zurück; die Engine hängt es selbst in ihren Platz.
export function panel(t, panel, inhalt) {
  const node = vorlage("panel");
  if (panel.accent) node.classList.add("accent-" + panel.accent);
  if (panel.key) node.dataset.baustein = panel.key;
  const titel = node.querySelector(".panel__title");
  titel.textContent = t(panel.title);
  titel.insertAdjacentHTML("afterbegin", ICONS[panel.icon] ?? "");
  node.append(inhalt);
  return node;
}
