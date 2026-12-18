// All texts come from i18n/<lang>.json, with German as fallback (DESIGN.md: Texte und Sprachen). No DOM here.
// German is loaded first and on its own, so the error display has texts even when catalog.json is missing.
import { fetchJson } from "./paths.js";

export const FALLBACK = "de";

// each language file is loaded once; a failure does not stay in the cache
const files = {};
function loadTexts(lang) {
  files[lang] ??= fetchJson(`i18n/${lang}.json`).catch(error => {
    delete files[lang];
    throw error;
  });
  return files[lang];
}

// a missing key shows the key itself and is reported once
const reported = new Set();
function missing(key) {
  if (!reported.has(key)) {
    reported.add(key);
    console.warn(`text missing in i18n: ${key}`);
  }
  return key;
}

// t(key, params); t.lang is the language that was really loaded
export async function loadTranslator(lang = FALLBACK) {
  const fallback = await loadTexts(FALLBACK);
  let texts = fallback;
  let loaded = FALLBACK;
  if (lang !== FALLBACK) {
    try {
      texts = { ...fallback, ...(await loadTexts(lang)) };
      loaded = lang;
    } catch (error) {
      console.warn(`texts for "${lang}" not loaded, German instead:`, error);
    }
  }

  const t = (key, params = {}) =>
    (Object.hasOwn(texts, key) ? texts[key] : missing(key))
      .replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
  t.lang = loaded;
  return t;
}

// replaces every "i18n:<key>" in a JSON value
export function resolveTexts(value, t) {
  if (typeof value === "string") return value.startsWith("i18n:") ? t(value.slice(5)) : value;
  if (Array.isArray(value)) return value.map(item => resolveTexts(item, t));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveTexts(item, t)]));
  }
  return value;
}
