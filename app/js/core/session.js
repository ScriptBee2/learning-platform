// Page start, the same for every page: address, catalog, profile, language, texts, <html lang>,
// the welcome page without a profile, and the error display.
import { loadCatalog } from "./catalog.js";
import { loadProfile } from "./profile.js";
import { loadTranslator, FALLBACK } from "./i18n.js";

// ?lang= if the catalog knows it, else the profile's language, else the default language.
// chosen: the ?lang= value, only if valid (links carry it on)
export function chooseLanguage(catalog, profile, params) {
  const wanted = params.get("lang");
  if (wanted && catalog.languages.includes(wanted)) return { lang: wanted, chosen: wanted };
  if (profile?.language && catalog.languages.includes(profile.language)) return { lang: profile.language, chosen: null };
  return { lang: catalog.defaultLanguage, chosen: null };
}

async function startSession(params, partial) {
  // texts first (fallback language, without the catalog), so every later failure can show the error display
  const texts = loadTranslator(FALLBACK);
  const catalogLoad = loadCatalog();
  catalogLoad.catch(() => {});   // awaited below; the texts are awaited first
  partial.t = await texts;
  const catalog = await catalogLoad;
  const profile = await loadProfile(params.get("id"));
  const { lang, chosen } = chooseLanguage(catalog, profile, params);
  const t = lang === partial.t.lang ? partial.t : await loadTranslator(lang);
  partial.t = t;
  // a chosen language that could not be loaded is not carried on
  return { catalog, profile, params, lang: t.lang, chosenLang: chosen === t.lang ? chosen : null, t };
}

// The page passes its parts (core knows no parts): showPage(session) with a profile,
// showWelcome(session) without one, showError(t | null) on a loading error.
// Each part sets the title of the tab itself.
export async function runPage({ showPage, showWelcome, showError }) {
  const params = new URLSearchParams(window.location.search);
  const partial = { t: null };
  try {
    const session = await startSession(params, partial);
    document.documentElement.lang = session.lang;
    if (session.profile) await showPage(session);
    else await showWelcome(session);
  } catch (error) {
    console.error(error);
    document.body.dataset.state = "error";
    if (partial.t) document.documentElement.lang = partial.t.lang;
    await showError(partial.t).catch(more => console.error(more));
  }
}
