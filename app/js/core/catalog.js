// What exists: data/catalog.json (design/data.md, „Katalog“).
import { fetchJson } from "./paths.js";

// building block types of a module
const TYPES = ["rule-cards", "periodic-table", "mock-test", "flashcards", "exercises", "quiz", "draw-function", "bond", "tips", "games"];
function moduleTypes(entry) {
  const types = [];
  for (const part of entry.types ?? []) {
    if (!TYPES.includes(part.type)) {
      console.warn(`module ${entry.id}: unknown type "${part.type}", left out`);
      continue;
    }
    types.push({ type: part.type });
  }
  return types;
}

export async function loadCatalog() {
  const raw = await fetchJson("data/catalog.json");
  return {
    languages: raw.languages ?? [],
    defaultLanguage: raw.defaultLanguage,
    subjects: (raw.subjects ?? []).map(subject => ({
      id: subject.id,
      title: subject.title,
      accent: subject.accent,
      icon: subject.icon,
    })),
    modules: (raw.modules ?? []).map(entry => ({
      id: entry.id,
      subject: entry.subject,
      level: entry.level,
      topic: entry.topic,
      title: entry.title,
      text: entry.text,
      icon: entry.icon,
      draft: Boolean(entry.draft),
      pageTitle: entry.pageTitle ?? entry.title,
      types: moduleTypes(entry),
      explain: entry.explain ?? [],
    })),
  };
}
