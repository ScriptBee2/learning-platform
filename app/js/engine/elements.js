// The elements of data/chemistry/elements.json (adapter): one list, ordered by atomic number.
// Each entry: { symbol, number, mass, en, group, period, category }; category is a key of "categories" (nobleGas …).
// group 0: lanthanoids and actinoids (f-block). The file is fetched once; a failed load is not kept.
import { fetchJson } from "../core/paths.js";

let loading = null;
function loadData() {
  loading ??= fetchJson("data/chemistry/elements.json")
    .then(raw => ({
      elements: Object.entries(raw.elements ?? {})
        .map(([symbol, entry]) => ({
          symbol,
          number: entry.number,
          mass: entry.mass,
          en: entry.en,
          group: entry.group,
          period: entry.period,
          category: entry.category,
        }))
        .sort((a, b) => a.number - b.number),
      // the category keys in the order of elements.json (filter chips of the periodic table)
      categories: Object.keys(raw.categories ?? {}),
    }))
    .catch(error => {
      loading = null;
      throw error;
    });
  return loading;
}

export const loadElements = () => loadData().then(data => data.elements);
export const loadCategories = () => loadData().then(data => data.categories);

// the name of an element in the language of the page
export const elementName = (symbol, t) => t(`chemistry.element.${symbol}`);
