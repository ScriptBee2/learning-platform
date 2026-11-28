import { fetchJson } from "./site.js";

export const CUSTOM_TYP = "custom";

export function modulId(modul) {
  return `${modul.fach}-${modul.stufe}-${modul.thema}`;
}

export function contentLanguage(modul, lang) {
  return modul.sprachen.includes(lang) ? lang : modul.sprachen[0];
}

export function contentPath(modul, name, lang) {
  return `data/content/${modul.fach}/${modul.stufe}/${modul.thema}/${name}.${lang}.json`;
}

export function customTyp(modul) {
  return modul.typen.find(entry => entry.typ === CUSTOM_TYP) ?? null;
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
