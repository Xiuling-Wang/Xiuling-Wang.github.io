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
    [siteMeta.updatedDate, siteMeta.updatedDate, siteMeta.filmUpdatedDate, siteMeta.filmUpdatedDate]);
  assert.equal(assets.some((name) => /\.(?:m?js|map)$/.test(name)), false);
});

for (const locale of ["zh", "en"]) {
  test(`${locale}: film links stay on the mirror and the share card matches the video sitemap`, async () => {
    const zh = locale === "zh";
    const home = zh ? "/" : "/en/";
    const folder = new URL("../docs/films/chile-soils/", import.meta.url);
    const film = await readFile(new URL(zh ? "index.html" : "en.html", folder), "utf8");
    assert.ok(film.includes(`class="brand" href="${home}"`));
    assert.ok(film.includes(`href="${home}#metagenomics"`));

    const base = new URL("/films/chile-soils/", siteMeta.siteUrl).href;
    const url = zh ? base : base + "en";
    const sitemap = await readFile(new URL("../docs/sitemap.xml", import.meta.url), "utf8");
    const entry = sitemap.split("<url>").find((part) => part.includes(`<loc>${url}</loc>`));
    assert.ok(entry);
    assert.ok(film.includes(`rel="canonical" href="${url}"`));
    for (const [language, target] of [["zh-CN", base], ["en", base + "en"], ["x-default", base]]) {
      const link = `rel="alternate" hreflang="${language}" href="${target}"`;
      assert.ok(film.includes(link) && entry.includes(link));
    }

    const meta = Object.fromEntries(film.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)"/g)
      .map(([, name, content]) => [name, content]));
    assert.equal(meta["og:url"], url);
    assert.equal(meta["og:locale"], zh ? "zh_CN" : "en_US");
    assert.equal(meta["og:title"], film.match(/<title>([^<]+)<\/title>/)?.[1]);
    assert.equal(meta["og:image"], base + "chile-soil.jpg");
    assert.equal(meta["twitter:card"], "summary_large_image");
    for (const field of ["title", "description", "image", "image:alt"]) {
      assert.ok(meta[`og:${field}`]);
      assert.equal(meta[`twitter:${field}`], meta[`og:${field}`]);
    }
    const cover = await readFile(new URL("chile-soil.jpg", folder));
    assert.equal(cover.readUInt16BE(0), 0xffd8);
    assert.ok(entry.includes(`<video:thumbnail_loc>${meta["og:image"]}</video:thumbnail_loc>`));
    assert.ok(entry.includes(`<video:title>${meta["og:title"]}</video:title>`));
    assert.ok(entry.includes(`<video:description>${meta["og:description"]}</video:description>`));
    assert.ok(entry.includes(`<video:content_loc>${base}chile-soil-${locale}.mp4</video:content_loc>`));
    assert.ok(entry.includes("<video:duration>90</video:duration>"));
  });
}
