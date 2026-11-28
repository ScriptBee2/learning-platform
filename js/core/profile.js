import { fetchJson, HttpError } from "./site.js";

export const PROFILE_ID_PATTERN = /^[a-z]{6}$/;
const ALL_MODULES = "*";

export function parseProfileId(search) {
  const params = new URLSearchParams(search);
  const bareKey = [...params.keys()].find(key => params.get(key) === "" && PROFILE_ID_PATTERN.test(key));
  const id = params.get("id") ?? bareKey ?? "";
  return PROFILE_ID_PATTERN.test(id) ? id : null;
}

export function seesAllModules(profile) {
  return profile.module.includes(ALL_MODULES);
}

export function isVisible(modul, profile) {
  if (seesAllModules(profile)) return true;
  return !modul.draft && profile.module.includes(modul.id);
}

export async function loadProfile(id) {
  try {
    return await fetchJson(`profiles/${id}.json`);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null;
    throw error;
  }
}
