import { loadCatalog } from "./catalog.js";
import { parseProfileId, loadProfile } from "./profile.js";
import { resolveLanguage, loadTranslator, localized } from "./i18n.js";

async function applyLanguage(catalog, lang) {
  document.documentElement.lang = lang;
  return {
    lang,
    t: await loadTranslator(lang, catalog.standardSprache),
    text: value => localized(value, lang, catalog.standardSprache)
  };
}

export async function startSession(search) {
  const catalog = await loadCatalog();
  const profileId = parseProfileId(search);
  const profile = profileId ? await loadProfile(profileId) : null;
  const requestedLang = new URLSearchParams(search).get("lang");
  const lang = resolveLanguage({
    requested: requestedLang,
    preferred: profile?.sprache,
    supported: catalog.sprachen,
    fallback: catalog.standardSprache
  });
  return {
    catalog,
    profile,
    profileId: profile ? profileId : null,
    langParam: catalog.sprachen.includes(requestedLang) ? requestedLang : null,
    ...await applyLanguage(catalog, lang)
  };
}

export async function withLanguage(session, lang) {
  if (lang === session.lang) return session;
  return { ...session, ...await applyLanguage(session.catalog, lang) };
}
