import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = fileURLToPath(new URL("../../", import.meta.url));

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".png": "image/png"
};

function resolveFile(urlPath, overrides) {
  for (const [prefix, dir] of Object.entries(overrides)) {
    if (urlPath.startsWith(prefix)) return path.join(dir, urlPath.slice(prefix.length));
  }
  return path.join(REPO_ROOT, urlPath);
}

export async function startStaticServer({ overrides = {}, files = {} } = {}) {
  const server = http.createServer(async (request, response) => {
    const urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (urlPath in files) {
      response.writeHead(200, { "Content-Type": CONTENT_TYPES[path.extname(urlPath)] });
      response.end(files[urlPath]);
      return;
    }
    const file = resolveFile(urlPath.endsWith("/") ? urlPath + "index.html" : urlPath, overrides);
    try {
      const body = await fs.readFile(file);
      response.writeHead(200, { "Content-Type": CONTENT_TYPES[path.extname(file)] ?? "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  return {
    url: pathAndQuery => `http://127.0.0.1:${server.address().port}/${pathAndQuery}`,
    close: () => new Promise(resolve => server.close(resolve))
  };
}
