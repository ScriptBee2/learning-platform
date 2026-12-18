// Who sees what: profiles/<id>.json (design/data.md, „Profile“).
import { fetchJson } from "./paths.js";

const MASCOT_TYPES = ["hamster", "nacho", "fish", "turtle"];

// null = no profile (invalid id or no such file) → welcome page; any other failure is an error
export async function loadProfile(id) {
  if (!/^[a-z]{6}$/.test(id ?? "")) return null;
  let raw;
  try {
    raw = await fetchJson(`profiles/${id}.json`);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(`profile ${id} is broken`);
  const type = raw.mascot?.type;
  const name = raw.mascot?.name;
  if (type !== undefined && !MASCOT_TYPES.includes(type)) console.warn(`profile ${id}: unknown mascot "${type}", hamster instead`);
  return {
    id,
    modules: Array.isArray(raw.modules) ? raw.modules : [],
    language: raw.language,
    mascot: {
      type: MASCOT_TYPES.includes(type) ? type : "hamster",
      name: typeof name === "string" ? name.trim() : "",
    },
  };
}

// "*" = teacher: every module, drafts too. Students: only listed modules, never drafts.
export const isTeacher = profile => profile.modules.includes("*");

export function isVisible(entry, profile) {
  if (isTeacher(profile)) return true;
  return profile.modules.includes(entry.id) && !entry.draft;
}

export const visibleModules = (catalog, profile, subjectId) =>
  catalog.modules.filter(entry => entry.subject === subjectId && isVisible(entry, profile));

// subjects in which the profile sees at least one module
export const visibleSubjects = (catalog, profile) =>
  catalog.subjects.filter(subject => visibleModules(catalog, profile, subject.id).length > 0);

