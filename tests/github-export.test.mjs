import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import siteMeta from "../content/site-meta.json" with { type: "json" };

test("GitHub Pages export is framework-free static HTML", async () => {
  const [zh, en, notFound, robots, sitemap, assets] = await Promise.all([
    readFile(new URL("../docs/index.html", import.meta.url), "utf8"),
    readFile(new URL("../docs/en/index.html", import.meta.url), "utf8"),
    readFile(new URL("../docs/404.html", import.meta.url), "utf8"),
    readFile(new URL("../docs/robots.txt", import.meta.url), "utf8"),
    readFile(new URL("../docs/sitemap.xml", import.meta.url), "utf8"),
    readdir(new URL("../docs/assets/", import.meta.url)),
  ]);

  for (const html of [zh, en]) {
    assert.doesNotMatch(html, /<script\b(?![^>]*\btype=["']application\/ld\+json["'])/i);
    assert.match(html, /<script type="application\/ld\+json">/i);
    assert.doesNotMatch(html, /modulepreload/i);
    assert.doesNotMatch(html, /__VINEXT|__RSC/i);
    assert.match(html, /href="#profile"/);
    assert.match(html, /href="#publications"/);
    assert.match(html, /href="#background"/);
    assert.match(html, /href="#contact"/);
  }

  assert.match(zh, /微生物生态与微生物组研究者/);
  assert.match(en, /Microbial Ecologist &amp; Microbiome Researcher/);
  assert.match(zh, /<html lang="zh-CN">/);
  assert.match(en, /<html lang="en">/);
  assert.match(en, /<link rel="canonical" href="https:\/\/xiuling-wang\.pages\.dev\/en\/"/);
  assert.match(en, /<meta property="og:title" content="Xiuling Wang \| Microbial Ecologist &amp; Microbiome Researcher"/);
  assert.match(en, /<meta property="og:locale" content="en_US"/);
  assert.doesNotMatch(en, /<meta property="og:title" content="王秀玲/);
  assert.match(notFound, /页面未找到/);
  assert.match(notFound, /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(notFound, /class="publication-list"/);
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/xiuling-wang\.pages\.dev\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/xiuling-wang\.pages\.dev\/en\/<\/loc>/);
  assert.deepEqual(Array.from(sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g), (m) => m[1]),
    [siteMeta.updatedDate, siteMeta.updatedDate]);
  assert.equal(assets.some((name) => /\.(?:m?js|map)$/.test(name)), false);
});
