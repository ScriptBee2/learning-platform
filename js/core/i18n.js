import { fetchJson } from "./site.js";

export function resolveLanguage({ requested, preferred, supported, fallback }) {
  return [requested, preferred].find(lang => supported.includes(lang)) ?? fallback;
}

export function localized(value, lang, fallback) {
  if (typeof value === "string") return value;
  return value[lang] ?? value[fallback];
}

function fill(template, params) {
  return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

export function createTranslator(strings, fallback = strings) {
  return function t(key, params = {}) {
    if (key in strings) return fill(strings[key], params);
    if (typeof fallback === "function") return fallback(key, params);
    if (key in fallback) return fill(fallback[key], params);
    throw new Error(`Missing text: ${key}`);
  };
}

export async function loadTranslator(lang, fallback) {
  const strings = await fetchJson(`data/i18n/${lang}.json`);
  const fallbackStrings = lang === fallback ? strings : await fetchJson(`data/i18n/${fallback}.json`);
  return createTranslator(strings, fallbackStrings);
}
