import { fetchJson } from "./site.js";

export function resolveLanguage({ requested, preferred, supported, fallback }) {
  return [requested, preferred].find(lang => supported.includes(lang)) ?? fallback;
}

export function localized(value, lang, fallback) {
  if (typeof value === "string") return value;
  return value[lang] ?? value[fallback];
}

export function createTranslator(strings, fallbackStrings) {
  return function t(key, params = {}) {
    const template = strings[key] ?? fallbackStrings[key];
    if (template === undefined) throw new Error(`Missing UI text: ${key}`);
    return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
  };
}

export async function loadTranslator(lang, fallback) {
  const strings = await fetchJson(`data/i18n/${lang}.json`);
  const fallbackStrings = lang === fallback ? strings : await fetchJson(`data/i18n/${fallback}.json`);
  return createTranslator(strings, fallbackStrings);
}
