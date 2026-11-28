import { loadCatalog } from "./catalog.js";
import { parseProfileId, loadProfile } from "./profile.js";
import { resolveLanguage, loadTranslator, localized } from "./i18n.js";
import { loadMascot } from "./mascot.js";

async function applyLanguage(catalog, profile, lang) {
  document.documentElement.lang = lang;
  const t = await loadTranslator(lang, catalog.standardSprache);
  return {
    lang,
    t,
    text: value => localized(value, lang, catalog.standardSprache),
    mascot: profile ? await loadMascot(profile.maskottchen, t) : null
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
    ...await applyLanguage(catalog, profile, lang)
  };
}

export async function withLanguage(session, lang) {
  if (lang === session.lang) return session;
  return { ...session, ...await applyLanguage(session.catalog, session.profile, lang) };
}
