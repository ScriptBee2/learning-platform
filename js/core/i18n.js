// Alle Texte der Seite stehen zentral in i18n/<sprache>.json (ein flaches Wörterbuch je Sprache, Schlüssel wie
// „mathe.grundlagen.lochkarte.punkt-vor-strich.merksatz“). Fehlt ein Schlüssel in einer Sprache, gilt Deutsch.
// Datendateien (Katalog, Inhalte, Erklärungen …) sind sprachneutral: Wo Text steht, steht „i18n:<schlüssel>“.
import { fetchJson } from "./site.js";

export const STANDARD_SPRACHE = "de";
export const I18N_MARKE = "i18n:";

export function resolveLanguage({ requested, preferred, supported, fallback }) {
  return [requested, preferred].find(lang => supported.includes(lang)) ?? fallback;
}

function fill(template, params) {
  return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

export function createTranslator(strings, fallback = strings) {
  // t.roh: der Text unverändert, ohne Platzhalter zu füllen (Inhalte enthalten TeX wie \frac{1}{2})
  function roh(key) {
    if (key in strings) return strings[key];
    if (typeof fallback === "function") return fallback.roh ? fallback.roh(key) : fallback(key);
    if (key in fallback) return fallback[key];
    throw new Error(`Missing text: ${key}`);
  }
  function t(key, params = {}) {
    if (key in strings) return fill(strings[key], params);
    if (typeof fallback === "function") return fallback(key, params);
    if (key in fallback) return fill(fallback[key], params);
    throw new Error(`Missing text: ${key}`);
  }
  t.roh = roh;
  return t;
}

// Ersetzt in Daten jeden Wert „i18n:<schlüssel>“ durch den Text (rekursiv, Objekte und Listen).
// Unverändert eingesetzt: Platzhalter wie {n} füllt erst, wer den Text benutzt.
export function resolveTexts(value, t) {
  if (Array.isArray(value)) return value.map(item => resolveTexts(item, t));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveTexts(item, t)]));
  if (typeof value === "string" && value.startsWith(I18N_MARKE)) return (t.roh ?? t)(value.slice(I18N_MARKE.length));
  return value;
}

const woerterbuecher = new Map();   // Sprache → Promise<Wörterbuch>
const uebersetzer = new Map();      // Sprache → Promise<t>

function woerterbuch(lang) {
  if (!woerterbuecher.has(lang)) woerterbuecher.set(lang, fetchJson(`i18n/${lang}.json`));
  return woerterbuecher.get(lang);
}

// Übersetzer einer Sprache; was dort fehlt, kommt aus der Standardsprache
export function loadTranslator(lang, fallback = STANDARD_SPRACHE) {
  const id = lang + "|" + fallback;
  if (!uebersetzer.has(id)) {
    uebersetzer.set(id, Promise.all([woerterbuch(lang), lang === fallback ? null : woerterbuch(fallback)])
      .then(([strings, fallbackStrings]) => createTranslator(strings, fallbackStrings ?? strings)));
  }
  return uebersetzer.get(id);
}

// Sprachneutrale Datei laden und ihre Texte in der Sprache einsetzen
export async function loadResolved(path, lang) {
  const [data, t] = await Promise.all([fetchJson(path), loadTranslator(lang)]);
  return resolveTexts(data, t);
}
