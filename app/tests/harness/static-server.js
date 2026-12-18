// Small file server for the browser tests: serves the repository on a free port of 127.0.0.1.
// overrides: URL prefix → folder (e.g. the test profiles); files: URL path → content (own data for one test).
// Nothing outside the served folders is ever delivered, and nothing is cached between two tests.
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf"
};
const contentType = file => CONTENT_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";

// the file for a URL path, or null when the path leaves its folder (../ in any spelling)
function resolveFile(urlPath, overrides) {
  for (const [prefix, dir] of Object.entries(overrides)) {
    if (urlPath.startsWith(prefix)) return inside(dir, urlPath.slice(prefix.length));
  }
  return inside(REPO_ROOT, urlPath);
}
function inside(root, relative) {
  const base = path.resolve(root);
  const file = path.resolve(base, "." + path.posix.sep + relative);
  return file === base || file.startsWith(base + path.sep) ? file : null;
}

export async function startStaticServer({ overrides = {}, files = {} } = {}) {
  const server = http.createServer(async (request, response) => {
    const send = (status, body = "", type) => {
      response.writeHead(status, { "Cache-Control": "no-store", ...(type ? { "Content-Type": type } : {}) });
      response.end(body);
    };
    let urlPath;
    try {
      urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      return send(400);
    }
    if (Object.hasOwn(files, urlPath)) return send(200, files[urlPath], contentType(urlPath));
    const file = resolveFile(urlPath.endsWith("/") ? urlPath + "index.html" : urlPath, overrides);
    if (!file) return send(403);
    try {
      send(200, await fs.readFile(file), contentType(file));
    } catch {
      send(404);
    }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  return {
    url: pathAndQuery => `http://127.0.0.1:${server.address().port}/${pathAndQuery}`,
    close: () => new Promise(resolve => { server.closeAllConnections?.(); server.close(resolve); })
  };
}
