import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import siteMeta from "../content/site-meta.json" with { type: "json" };

const outputRoot = new URL("../docs/", import.meta.url);
const clientRoot = new URL("../dist/client/", import.meta.url);
const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("static-export", `${Date.now()}`);

const { default: worker } = await import(workerUrl.href);

async function render(pathname) {
  const response = await worker.fetch(
    new Request(new URL(pathname, siteMeta.siteUrl), {
      headers: { accept: "text/html" },
    }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );

  if (!response.ok) {
    throw new Error(`Static render failed for ${pathname}: ${response.status}`);
  }

  const html = await response.text();

  // GitHub Pages serves static HTML only. Remove the vinext hydration/RSC
  // scripts so they cannot intercept anchor navigation or alter scroll state,
  // while keeping static Schema.org JSON-LD blocks intact.
  return html
    .replace(/<script\b(?![^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<link\b[^>]*\brel=["']modulepreload["'][^>]*>/gi, "");
}

function setDocumentLanguage(html, language) {
  return html.replace(/<html\b[^>]*\blang=["'][^"']*["']/, `<html lang="${language}"`);
}

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });
await cp(clientRoot, outputRoot, { recursive: true });

// The exported pages contain no client-side framework scripts. Remove the
// copied JavaScript bundles and Vite bookkeeping so the public artifact stays
// small and contains only files that a browser can actually request.
const assetsRoot = new URL("assets/", outputRoot);
for (const entry of await readdir(assetsRoot, { withFileTypes: true })) {
  if (entry.isFile() && /\.(?:m?js|map)$/.test(entry.name)) {
    await rm(new URL(entry.name, assetsRoot));
  }
}
await rm(new URL(".vite/", outputRoot), { recursive: true, force: true });
await rm(new URL(".assetsignore", outputRoot), { force: true });

const [rawChineseHtml, rawEnglishHtml, rawNotFoundHtml] = await Promise.all([render("/"), render("/en"), render("/404")]);
const chineseHtml = setDocumentLanguage(rawChineseHtml, "zh-CN");
const englishHtml = setDocumentLanguage(rawEnglishHtml, "en");
const notFoundHtml = setDocumentLanguage(rawNotFoundHtml, "zh-CN");
await writeFile(new URL("index.html", outputRoot), chineseHtml);
await mkdir(new URL("en/", outputRoot), { recursive: true });
await writeFile(new URL("en/index.html", outputRoot), englishHtml);
await writeFile(new URL("404.html", outputRoot), notFoundHtml);
await writeFile(new URL(".nojekyll", outputRoot), "");
const sitemapUrl = new URL("sitemap.xml", outputRoot);
const sitemap = await readFile(sitemapUrl, "utf8");
const datedSitemap = sitemap.replace(/<loc>([^<]+)<\/loc>/g, (loc, url) => {
  const date = new URL(url).pathname.startsWith("/films/") ? siteMeta.filmUpdatedDate : siteMeta.updatedDate;
  return `${loc}\n    <lastmod>${date}</lastmod>`;
});
await writeFile(sitemapUrl, datedSitemap);

console.log("GitHub Pages export created in docs/ for / and /en/.");
