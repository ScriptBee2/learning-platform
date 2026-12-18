// DOM helpers: templates, texts into the DOM, inline SVG.
// Templates that only one page needs sit inline in its HTML; shared ones in html/templates/
// (loaded once with loadTemplates). Template ids are unique across all files.
import { fetchText } from "./paths.js";

const loadedFiles = {};

// appends the <template>s of a shared file to the document, once
export function loadTemplates(file) {
  const key = String(file);
  loadedFiles[key] ??= fetchText(file)
    .then(html => {
      const holder = document.createElement("div");
      holder.innerHTML = html;
      document.body.append(...holder.querySelectorAll("template"));
    })
    .catch(error => {
      delete loadedFiles[key];
      throw error;
    });
  return loadedFiles[key];
}

// a copy of a template's content (DocumentFragment)
export function cloneTemplate(id) {
  const template = document.getElementById(id);
  if (!(template instanceof HTMLTemplateElement)) throw new Error(`template missing: ${id}`);
  return template.content.cloneNode(true);
}

// data-i18n (text), data-i18n-html (with markup), data-i18n-attr="alt:key;aria-label:key"
export function translateDom(root, t) {
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll("[data-i18n-html]")) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of root.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr, key] = pair.split(":").map(part => part.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    }
  }
}

// a finished drawing (assets/…) as a real <svg>, so it takes currentColor; null if it cannot be loaded
// SVG put into the page (design/cards.md, „Bilder (SVG)“): fetched once per address, ids made unique
// per picture (also url(#…) and href="#…"), scripts removed; the aspect ratio comes from the file's own viewBox
const svgFiles = new Map();
let svgCount = 0;
export async function inlineSvg(path) {
  try {
    if (!svgFiles.has(path)) svgFiles.set(path, fetchText(path).catch(error => { svgFiles.delete(path); throw error; }));
    const prefix = `svg${++svgCount}-`;
    const text = (await svgFiles.get(path))
      .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
      .replace(/href="#([^"]+)"/g, (_, id) => `href="#${prefix}${id}"`);
    const holder = document.createElement("div");
    holder.innerHTML = text;
    const svg = holder.querySelector("svg");
    if (!svg) throw new Error(`no svg in ${path}`);
    for (const script of svg.querySelectorAll("script")) script.remove();
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    return svg;
  } catch (error) {
    console.warn(error);
    return null;
  }
}

// a stylesheet (a lib's own CSS) into <head>, once per address; resolves when it is loaded,
// a failed load is not kept, so the next call tries again
const sheets = new Map();
export function loadStylesheet(href) {
  const key = String(href);
  if (!sheets.has(key)) {
    sheets.set(key, new Promise((resolve, reject) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = key;
      link.onload = () => resolve(link);
      link.onerror = () => {
        link.remove();
        sheets.delete(key);
        reject(new Error(`stylesheet not loaded: ${key}`));
      };
      document.head.append(link);
    }));
  }
  return sheets.get(key);
}

// accent colour of a building block (DESIGN.md, Akzentfarbe): always as the class, which sets --accent and --accent-text
const ACCENTS = ["blue", "cyan", "green", "amber", "yellow", "orange", "red", "purple", "indigo",
  "math", "chemistry", "german", "english", "physics"];
export function setAccent(el, accent) {
  for (const name of ACCENTS) el.classList.remove(`accent-${name}`);
  if (ACCENTS.includes(accent)) el.classList.add(`accent-${accent}`);
  else console.warn(`unknown accent: ${accent}`);
  return el;
}

// a small element with classes and optional text
export function make(tag, className = "", text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
