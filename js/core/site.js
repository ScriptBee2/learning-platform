const SITE_ROOT = new URL("../../", import.meta.url);

export class HttpError extends Error {
  constructor(url, status) {
    super(`${status} ${url}`);
    this.status = status;
  }
}

export function siteUrl(path) {
  return new URL(path, SITE_ROOT);
}

export async function fetchJson(path) {
  const url = siteUrl(path);
  const response = await fetch(url, { cache: "no-cache" });   // Inhalte ändern sich oft: immer nachfragen (sonst 304)
  if (!response.ok) throw new HttpError(url, response.status);
  return response.json();
}
