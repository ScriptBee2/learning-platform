import { fetchJson } from "./site.js";
import { loadResolved } from "./i18n.js";

export const CUSTOM_TYP = "custom";

export function modulId(modul) {
  return `${modul.fach}-${modul.stufe}-${modul.thema}`;
}

export function contentLanguage(modul, lang) {
  return modul.sprachen.includes(lang) ? lang : modul.sprachen[0];
}

// Eine Datei je Inhalt für alle Sprachen; die Texte stehen in i18n/<sprache>.json
export function contentPath(modul, name) {
  return `data/content/${modul.fach}/${modul.stufe}/${modul.thema}/${name}.json`;
}

export function customTyp(modul) {
  return modul.typen.find(entry => entry.typ === CUSTOM_TYP) ?? null;
}

export function contentNames(modul) {
  return customTyp(modul)?.inhalte ?? modul.typen.map(entry => entry.typ);
}

export async function loadModulContent(modul, lang) {
  const names = contentNames(modul);
  const files = await Promise.all(names.map(name => loadResolved(contentPath(modul, name), lang)));
  return Object.fromEntries(names.map((name, i) => [name, files[i]]));
}

export function createCatalog(data) {
  return {
    ...data,
    findFach: id => data.faecher.find(fach => fach.id === id) ?? null,
    findModul: id => data.module.find(modul => modul.id === id) ?? null,
    moduleOfFach: fachId => data.module.filter(modul => modul.fach === fachId)
  };
}

export async function loadCatalog() {
  return createCatalog(await fetchJson("data/catalog.json"));
}
