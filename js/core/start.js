// Startschirm für Dialoge (Quiz, Übungen): Titel mit Icon, optional Themenwahl, dann Stufen-Karten.
// Ein Klick auf eine Stufe startet. Farbe kommt aus dem Akzent des Dialogs. Styles: base.css (.start, .level-card).
import { escapeHtml } from "./dom.js";
import { ICONS } from "./panel.js";

export const LEVELS = ["easy", "medium", "hard"];

// topics: [{ id, title }] oder weglassen; levels: [{ id, desc, disabled }]
export function startHtml(t, { icon, title, sub, topics, levels }) {
  return '<div class="start">' +
    '<h2 class="start__title">' + ICONS[icon] + escapeHtml(title) + "</h2>" +
    (sub ? '<p class="start__sub">' + escapeHtml(sub) + "</p>" : "") +
    (topics ? '<p class="start__label">' + t("start.topic") + "</p>" +
      '<div class="start__topics" role="group" aria-label="' + t("start.topic") + '">' +
        topics.map((topic, i) => '<button type="button" class="topic-chip" data-topic="' + topic.id + '" aria-pressed="' + (i === 0) + '">' +
          escapeHtml(topic.title) + "</button>").join("") + "</div>" +
      '<p class="start__label">' + t("start.level") + "</p>" : "") +
    '<div class="start__levels">' + levels.map(level => levelCardHtml(t, level)).join("") + "</div>" +
  "</div>";
}

function levelCardHtml(t, { id, desc, disabled }) {
  const n = LEVELS.indexOf(id);
  return '<button type="button" class="level-card" data-level="' + id + '"' + (disabled ? " disabled" : "") + ">" +
    '<span class="level-card__bars" aria-hidden="true">' + [0, 1, 2].map(k => "<i" + (k <= n ? ' class="on"' : "") + "></i>").join("") + "</span>" +
    '<span><span class="level-card__name">' + t("uebungen.level." + id) + "</span>" +
    '<span class="level-card__desc">' + desc + "</span></span>" +
  "</button>";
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
