// Lern-Fenster auf dem Handy (Quiz, Übungen): was eine laufende Runde zusätzlich braucht.
//   Titelzeile   Name mit Icon und die gewählte Stufe als Schildchen (über den Punkten)
//   Beenden      neben den Punkten; fragt nach, wenn in der Runde schon etwas passiert ist
//   is-laeuft    am Fenster, solange eine Runde läuft (Frage, Aufgabe oder Ergebnis): das CSS zeigt dann
//                Titelzeile und Beenden und lässt das Maskottchen Pause machen
// Am PC blendet das CSS Titelzeile und Beenden aus; dort bleibt alles wie bisher.
// Gerüste: html/vorlagen/kern.html (lern-titel, lern-beenden, lern-rueckfrage).
import { vorlage, refs } from "./vorlagen.js";
import { ICONS } from "./panel.js";

export function lernRunde(overlay, t, { name, icon, frage, text, bleiben, mittendrin, beenden }) {
  const fenster = overlay.querySelector(".lern-fenster");
  const titel = vorlage("lern-titel");
  const titelName = titel.querySelector(".lern-titel__name");
  titelName.textContent = name;
  titelName.insertAdjacentHTML("afterbegin", ICONS[icon] ?? "");
  fenster.querySelector(".lern-fenster__kopf").before(titel);

  const knopf = vorlage("lern-beenden", t);
  fenster.querySelector(".lern-fenster__kopf .close").before(knopf);

  // Rückfrage liegt über allem (auch über der unteren Leiste), darum direkt im body
  const rueckfrage = vorlage("lern-rueckfrage", t);
  const teile = refs(rueckfrage);
  teile.frage.textContent = frage;
  teile.text.textContent = text;
  teile.bleiben.textContent = bleiben;
  document.body.append(rueckfrage);
  const zu = () => { rueckfrage.hidden = true; };

  knopf.addEventListener("click", () => {
    if (!mittendrin()) { beenden(); return; }
    // gleiche Farbe wie das Fenster (Klasse oder, bei den Übungen, je Stufe gesetzt)
    const farben = getComputedStyle(fenster);
    for (const name of ["--accent", "--accent-text"]) rueckfrage.style.setProperty(name, farben.getPropertyValue(name));
    rueckfrage.hidden = false;
    teile.bleiben.focus();
  });
  rueckfrage.addEventListener("click", event => {
    if (event.target === rueckfrage || event.target === teile.bleiben) zu();
    if (event.target === teile.beenden) { zu(); beenden(); }
  });
  rueckfrage.addEventListener("keydown", event => { if (event.key === "Escape") { event.stopPropagation(); zu(); } });

  return {
    stufe(text) { titel.querySelector(".lern-titel__stufe").textContent = text; },
    laeuft(an) { fenster.classList.toggle("is-laeuft", an); if (!an) zu(); }
  };
}
