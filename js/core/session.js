import { loadCatalog } from "./catalog.js";
import { parseProfileId, loadProfile } from "./profile.js";
import { resolveLanguage, loadTranslator, resolveTexts } from "./i18n.js";
import { loadFigure, createMascot } from "./mascot.js";

async function applyLanguage(catalog, profile, figureLoad, lang) {
  document.documentElement.lang = lang;
  const [t, figure] = await Promise.all([loadTranslator(lang, catalog.standardSprache), figureLoad]);
  return {
    lang,
    t,
    text: value => resolveTexts(value, t),   // Katalogtexte: „i18n:<schlüssel>“
    mascot: figure ? createMascot(figure, profile.maskottchen, t) : null
  };
}

export async function startSession(search) {
  const catalog = await loadCatalog();
  const profileId = parseProfileId(search);
  const profile = profileId ? await loadProfile(profileId) : null;
  const figureLoad = profile ? loadFigure(profile.maskottchen.typ) : Promise.resolve(null);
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
    figureLoad,
    ...await applyLanguage(catalog, profile, figureLoad, lang)
  };
}

export async function withLanguage(session, lang) {
  if (lang === session.lang) return session;
  return { ...session, ...await applyLanguage(session.catalog, session.profile, session.figureLoad, lang) };
}
