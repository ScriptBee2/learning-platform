// Untere Leiste der Themenseite auf dem Handy (am PC blendet das CSS sie aus).
// Ein Eintrag für die Seite selbst – „Wissen" (die Kapitel mit den Lochkarten), auf Sonderseiten etwas anderes
// (start = { name, icon }, z. B. „PSE" im Periodensystem) – und einer je Panel der Seitenleiste, gleiche Icons und Reihenfolge.
// Jeder Eintrag ist eine eigene Ansicht zwischen Kopf und Leiste:
//   Lernkarten  das Seitenmenü über die ganze Breite, nur mit dem Kartenstapel (data-ansicht="lernkarten" an <html>)
//   Übungen, Quiz, Spiele  der Knopf im Panel öffnet sein Fenster; das Fenster wird mit .overlay--ansicht zur Ansicht.
//   Schließt sich das Fenster (Beenden, Escape …), ist wieder „Wissen" gewählt – außer die Ansicht ist weitergewandert:
//   hat ein anderes Fenster die Klasse übernommen (Spielauswahl → Spiel und zurück, js/engine/spiele.js), gilt dieses.
import { ICONS } from "../core/panel.js";

export function baueLeiste({ t, sidebar, accent, schliesseFenster, start = { name: t("leiste.wissen"), icon: ICONS.lochkarte } }) {
  const panels = [...sidebar.querySelectorAll(".panel[data-baustein]")];
  if (!panels.length) return;
  const eintraege = [
    { ansicht: "wissen", name: start.name, icon: start.icon, accent },
    ...panels.map(panel => ({
      ansicht: panel.dataset.baustein,
      name: panel.dataset.kurz ?? panel.querySelector(".panel__title").textContent.trim(),   // data-kurz: kürzerer Name für die Leiste
      icon: panel.querySelector(".panel__icon")?.outerHTML ?? "",
      accent: [...panel.classList].find(name => name.startsWith("accent-"))?.slice(7) ?? "yellow",
      panel
    }))
  ];

  const leiste = document.createElement("nav");
  leiste.className = "leiste";
  leiste.setAttribute("aria-label", t("leiste.label"));
  leiste.style.setProperty("--spalten", eintraege.length);
  for (const eintrag of eintraege) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "leiste__tab accent-" + eintrag.accent;
    tab.dataset.ansicht = eintrag.ansicht;
    tab.innerHTML = eintrag.icon;
    tab.append(Object.assign(document.createElement("span"), { textContent: eintrag.name }));
    leiste.append(tab);
  }
  document.body.append(leiste);

  let aktuell = "wissen";
  let beobachter = null;
  const markieren = ansicht => {
    aktuell = ansicht;
    for (const tab of leiste.children) tab.toggleAttribute("aria-current", tab.dataset.ansicht === ansicht);
  };
  // Offenes Fenster einer Ansicht schließen, ohne dass das als „Fenster zu → Wissen" zählt
  const fensterZu = () => {
    beobachter?.disconnect();
    beobachter = null;
    document.querySelectorAll(".overlay--ansicht").forEach(overlay => overlay.classList.remove("overlay--ansicht"));
    schliesseFenster();
  };
  const alsAnsicht = overlay => {
    overlay.classList.add("overlay--ansicht");
    beobachter?.disconnect();
    beobachter = new MutationObserver(() => {
      if (!overlay.hidden) return;
      const weiter = overlay.classList.contains("overlay--ansicht") ? null : document.querySelector(".overlay--ansicht");
      if (weiter) { alsAnsicht(weiter); return; }
      fensterZu();
      markieren("wissen");
    });
    beobachter.observe(overlay, { attributes: true, attributeFilter: ["hidden"] });
  };

  leiste.addEventListener("click", event => {
    const tab = event.target.closest(".leiste__tab");
    if (!tab) return;
    const ansicht = tab.dataset.ansicht;
    if (ansicht === aktuell) {
      if (ansicht === "wissen") scrollTo({ top: 0, behavior: "smooth" });   // nochmal „Wissen": nach oben
      return;
    }
    fensterZu();
    markieren(ansicht);
    if (ansicht === "lernkarten") document.documentElement.dataset.ansicht = "lernkarten";
    else delete document.documentElement.dataset.ansicht;
    scrollTo(0, 0);
    const panel = eintraege.find(eintrag => eintrag.ansicht === ansicht).panel;
    if (!panel || ansicht === "lernkarten") return;
    panel.querySelector(".btn")?.click();
    const overlay = document.querySelector(".overlay:not([hidden])");
    if (overlay) alsAnsicht(overlay);
  });
  markieren("wissen");
}
