// Startschirm für Dialoge (Quiz, Übungen): Titel mit Icon, optional Themenwahl, dann Stufen-Karten.
// Ein Klick auf eine Stufe startet. Farbe kommt aus dem Akzent des Dialogs.
// Gerüst: html/vorlagen/kern.html (start, start-thema, start-stufe). Styles: css/lernfenster.css (.start, .level-card), base.css (.wahl, .chip).
import { ICONS } from "./panel.js";
import { vorlage, refs } from "./vorlagen.js";

export const LEVELS = ["easy", "medium", "hard"];

// topics: [{ id, title }] oder weglassen; levels: [{ id, desc, disabled }]
export function startSchirm(t, { icon, title, sub, topics, levels }) {
  const node = vorlage("start", t);
  const teil = refs(node);
  const titel = node.querySelector(".start__title");
  titel.textContent = title;
  titel.insertAdjacentHTML("afterbegin", ICONS[icon]);
  if (sub) teil.sub.textContent = sub; else teil.sub.remove();
  if (topics) {
    teil.themen.append(...topics.map((topic, i) => {
      const chip = vorlage("start-thema");
      chip.dataset.topic = topic.id;
      chip.setAttribute("aria-pressed", String(i === 0));
      chip.textContent = topic.title;
      return chip;
    }));
  } else {
    node.querySelectorAll("[data-themen]").forEach(el => el.remove());
  }
  node.querySelectorAll("[data-themen]").forEach(el => el.removeAttribute("data-themen"));
  teil.stufen.append(...levels.map(level => stufenKarte(t, level)));
  node.querySelectorAll("[data-ref]").forEach(el => el.removeAttribute("data-ref"));
  return node;
}

function stufenKarte(t, { id, desc, disabled }) {
  const card = vorlage("start-stufe");
  const n = LEVELS.indexOf(id);
  card.dataset.level = id;
  card.disabled = Boolean(disabled);
  card.querySelectorAll(".level-card__bars i").forEach((bar, k) => { if (k <= n) bar.className = "on"; });
  card.querySelector(".level-card__name").textContent = t("uebungen.level." + id);
  card.querySelector(".level-card__desc").textContent = desc;
  return card;
}

// Verdrahtet Themen-Chips und Stufen-Karten. isEmpty(topic, level) sperrt Karten ohne Inhalt.
export function bindStart(root, { onStart, isEmpty = () => false }) {
  let topic = root.querySelector(".topic-chip")?.dataset.topic ?? "";
  const cards = [...root.querySelectorAll(".level-card")];
  const refresh = () => cards.forEach(card => { card.disabled = isEmpty(topic, card.dataset.level); });
  root.querySelectorAll(".topic-chip").forEach(chip => chip.addEventListener("click", () => {
    root.querySelectorAll(".topic-chip").forEach(other => other.setAttribute("aria-pressed", String(other === chip)));
    topic = chip.dataset.topic;
    refresh();
  }));
  cards.forEach(card => card.addEventListener("click", () => onStart(topic, card.dataset.level)));
  refresh();
  (root.querySelector(".topic-chip") ?? root.querySelector(".level-card:not(:disabled)"))?.focus();
}
