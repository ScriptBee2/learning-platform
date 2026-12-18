// Where files live: everything the app reads (data/, i18n/, profiles/, assets/, lib/, html/templates/) sits in app/.
// This root is the only place that knows it.
export const ROOT = new URL("../../", import.meta.url);

// a path relative to the app root, or a URL
export const url = target => new URL(target, ROOT).href;

// fetch with an ok check; the error carries the HTTP status (404 = not there)
async function fetchOk(target) {
  const response = await fetch(url(target));
  if (!response.ok) {
    const error = new Error(`${response.status} ${target}`);
    error.status = response.status;
    throw error;
  }
  return response;
}

export const fetchJson = async target => (await fetchOk(target)).json();
export const fetchText = async target => (await fetchOk(target)).text();
