import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import QRCode from "qrcode";
import { buildBibtexArchive } from "../content/bibtex.ts";
import siteMeta from "../content/site-meta.json" with { type: "json" };

for (const [locale, page, cv] of [["zh", "index.html", "ZH"], ["en", "en/index.html", "EN"]]) {
  test(`${locale}: first screen exposes CV and contact without client JavaScript`, async () => {
    const html = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const hero = html.match(/<section class="hero".*?<\/section>/s)?.[0];
    assert.ok(hero);
    assert.ok(hero.includes(`href="/cv/Xiuling_Wang_CV_${cv}_${siteMeta.cvVersion}.pdf"`));
    assert.match(hero, /href="mailto:wang\.xiuling@outlook\.com"/);
    assert.match(hero, /class="hero-work-link" href="#project"/);
    assert.doesNotMatch(html, /<script\b(?![^>]*\btype=["']application\/ld\+json["'])/i);
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(jsonLdMatch);
    const person = JSON.parse(jsonLdMatch[1]);
    assert.equal(person["@type"], "Person");
    assert.equal(person.name, "Xiuling Wang");
    assert.ok(Array.isArray(person.sameAs) && person.sameAs.includes("https://orcid.org/0000-0002-8006-7162"));
    assert.ok(!JSON.stringify(person.alumniOf).includes("Potsdam"));
    assert.equal((html.match(/<link rel="me" href="https:\/\//g) ?? []).length, 5);
    assert.match(html, /class="qr-toolbar"/);
    assert.match(html, /class="qr-modal"[^>]*popover="auto"/);
    assert.doesNotMatch(html, /qr-popover-backdrop|aria-modal="true"/);
    const education = html.match(/<section class="background section".*?<\/section>/s)?.[0];
    assert.ok(education);
    assert.match(education, locale === "zh" ? /<h3>地理科学理学学士<\/h3>/ : /<h3>BSc in Geographical Sciences<\/h3>/);
    assert.doesNotMatch(education, /地理学学士|BSc in Geography/);
  });

  test(`${locale}: the metagenomics card opens the matching 90-second research film`, async () => {
    const zh = locale === "zh";
    const player = zh ? "index.html" : "en.html";
    const href = zh ? "/films/chile-soils/" : "/films/chile-soils/en.html";
    const folder = new URL("../docs/films/chile-soils/", import.meta.url);
    const home = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const card = home.match(/<article[^>]*id="metagenomics".*?<\/article>/s)?.[0];
    assert.equal(home.match(/class="short-film"/g)?.length, 1);
    assert.ok(card?.includes(`class="short-film" href="${href}"`));
    assert.ok(card.includes(zh ? "观看 90 秒研究短片" : "Watch the 90-second film"));
    assert.doesNotMatch(home, /<video\b|\.mp4\b/i);

    const film = await readFile(new URL(player, folder), "utf8");
    const media = `chile-soil-${locale}.mp4`;
    const video = film.match(/<video\b[^>]*>/)?.[0];
    assert.ok(video);
    assert.match(video, /preload="none"/);
    assert.match(video, /\bcontrols\b/);
    assert.doesNotMatch(video, /\bautoplay\b/);
    const playerBody = film.match(/<video\b.*?<\/video>/s)?.[0];
    const playlist = `hls/${locale}/stream.m3u8`;
    assert.deepEqual([...playerBody.matchAll(/<source src="([^"]+)"/g)].map(m => m[1]), [playlist, media]);
    const list = await readFile(new URL(playlist, folder), "utf8");
    assert.match(list, /#EXT-X-PLAYLIST-TYPE:VOD/);
    assert.match(list, /#EXT-X-ENDLIST/);
    assert.match(list, /#EXT-X-MAP:URI="init.mp4"/);
    const times = [...list.matchAll(/#EXTINF:([\d.]+),/g)].map(m => Number(m[1]));
    const parts = list.split("\n").filter(line => line && !line.startsWith("#"));
    assert.equal(parts.length, times.length);
    assert.ok(Math.abs(times.reduce((a, b) => a + b, 0) - 90) < 0.001);
    for (const part of ["init.mp4", ...parts]) {
      assert.match(part, /^(init|part-\d+)\.mp4$/);
      const bytes = await readFile(new URL(`hls/${locale}/${part}`, folder));
      assert.ok(bytes.length > 0);
    }
    assert.ok(film.includes(`href="${media}" download`));
    assert.ok(film.includes(`href="${zh ? "en.html" : "index.html"}"`));
    assert.ok(film.includes(zh ? "旁白全文" : "Transcript"));
    assert.doesNotMatch(film, /<script\b|file:\/\//i);
    for (const file of [media, "film.css", "chile-soil.webp"]) {
      const deployed = await readFile(new URL(file, folder));
      const original = await readFile(new URL(`../public/films/chile-soils/${file}`, import.meta.url));
      assert.ok(deployed.length > 0 && deployed.equals(original), file);
    }
  });

  test(`${locale}: localized QR and featured project links survive export`, async () => {
    const html = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const zh = locale === "zh";
    const qr = zh ? "site-qr.svg" : "site-qr-en.svg";
    const url = new URL(zh ? "/" : "/en/", siteMeta.siteUrl).href;
    const modal = html.match(/<div class="qr-modal"[^>]*>[\s\S]*?(?=<main\b)/)?.[0];
    assert.ok(modal?.includes(`class="qr-direct-link" href="${url}"`));
    assert.ok(modal?.includes(`src="/${qr}"`));
    assert.ok(html.includes(`class="qr-link qr-fallback-trigger" href="/${qr}"`));
    const expectedQr = await QRCode.toString(url, {
      type: "svg", margin: 1, width: 256, errorCorrectionLevel: "M",
      color: { dark: "#1f2923", light: "#fffdf8" },
    });
    const actualQr = await readFile(new URL(`../docs/${qr}`, import.meta.url), "utf8");
    assert.equal(actualQr.slice(actualQr.indexOf("<svg ")), expectedQr);
    if (zh) assert.doesNotMatch(html, /class="nav-short"/);
    const projects = html.match(/<section class="selected-project section"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(projects);
    assert.match(projects, /01 · EARTHSHAPE BIOSOILS · DFG/);
    assert.match(projects, /href="https:\/\/doi\.org\/10\.1016\/j\.scitotenv\.2024\.173846"/);
    assert.match(projects, /href="https:\/\/link\.springer\.com\/article\/10\.1186\/s12866-026-05436-3"/);
    assert.doesNotMatch(projects, /实验室采用|adopted by the GFZ laboratory/i);
    assert.match(projects, zh ? /低生物量土样小幅调整了既有 DNA 提取流程/ : /Small adjustments to an existing extraction protocol/);
    assert.match(projects, zh ? /个人参与：2019 年 10 月至 2024 年 12 月/ : /My involvement: October 2019–December 2024/);
    assert.doesNotMatch(html, /2018[–-]2025|项目周期|Project period|核心能力|Core Expertise/);
    assert.match(projects, /50\.6%/);
    assert.match(projects, /36\.9%.*6\.1%/s);
    assert.match(projects, zh ? /提出研究构想，指导研究实施/ : /conceived and supervised the study/);
    assert.match(projects, zh ? /Environmental Microbiome · 修改中，准备重投/ : /Environmental Microbiome · Preparing for resubmission/);
    if (!zh) assert.match(projects, /<em>Ferula<\/em> species/);
  });

  test(`${locale}: Chile soil profile has a local illustration and translated comparison`, async () => {
    const html = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const plate = html.match(/<figure class="chile-profile">[\s\S]*?<\/figure>/)?.[0];
    assert.ok(plate);
    assert.match(plate, /src="\/chile-soil-profile\.webp"[^>]*alt="[^"]+"/);
    const asset = await readFile(new URL("../docs/chile-soil-profile.webp", import.meta.url));
    assert.equal(asset.toString("ascii", 8, 12), "WEBP");
    assert.match(plate, /0 cm.*100 cm.*200 cm/s);
    assert.match(plate, locale === "zh" ? /干旱.*4 个样地.*湿润/s : /Arid.*4 sites.*Humid/s);
    assert.match(plate, locale === "zh"
      ? /iDNA.*层间差异较大.*eDNA.*层间差异较小/s
      : /iDNA.*More variable.*eDNA.*Less variable/s);
  });

  test(`${locale}: research illustrations match their project, sampling depths and language`, async () => {
    const html = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const zh = locale === "zh";
    const cards = [
      ["rhizosphere", "ferula.webp", zh ? "根际土壤" : "Rhizosphere soil", "3 · 20 · 40 cm"],
      ["soil-dna-fractions", "honeysuckle.webp", zh ? "非根际土壤" : "Bulk soil", "0–3 · 5–7 · 12–15 cm"],
      ["metagenomics", "chile-metagenomics.webp", zh ? "目标基因" : "Gene of interest", zh ? "相邻基因" : "Neighbouring genes"],
    ];
    for (const [id, file, label, detail] of cards) {
      const card = html.match(new RegExp(`<article\\b[^>]*\\sid="${id}"[^>]*>.*?</article>`, "s"))?.[0];
      const figures = card?.match(/<figure\b[^>]*>.*?<\/figure>/gs) ?? [];
      assert.equal(figures.length, 1, id);
      const img = figures[0].match(/<img\b[^>]*>/)?.[0] ?? "";
      for (const attr of [`src="/${file}"`, 'loading="lazy"', 'width="1536"', 'height="1024"']) {
        assert.ok(img.includes(attr), `${id}: ${attr}`);
      }
      assert.match(img, zh ? /alt="[^"]*\p{Script=Han}/u : /alt="[A-Za-z][^"]+"/, id);
      const caption = figures[0].match(/<figcaption\b[^>]*>(.*?)<\/figcaption>/s)?.[1] ?? "";
      assert.equal(caption.replace(/<[^>]*>|\s/g, ""), (label + detail).replace(/\s/g, ""), id);
      const asset = await readFile(new URL(`../docs/${file}`, import.meta.url));
      assert.equal(asset.toString("ascii", 8, 12), "WEBP", file);
    }
  });

  test(`${locale}: DNA pools stay distinct and link to the right research`, async () => {
    const html = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const diagram = html.match(/<figure class="dna-method" id="dna-pools">[\s\S]*?<\/figure>/)?.[0];
    assert.ok(diagram);
    const zh = locale === "zh";
    const labels = diagram.replace(/<[^>]*>/g, " ");
    assert.match(diagram, /aria-label="[^"]*50 mL Falcon/);
    assert.match(labels, zh ? /50 mL.*洗脱.*0\.22 μm 过滤/s : /50 mL.*Elution.*0\.22 μm filter/s);
    assert.match(labels, zh ? /iDNA.*胞内 DNA.*截留的细胞.*eDNA.*胞外 DNA.*滤液/s
      : /iDNA.*Intracellular DNA.*cells retained.*eDNA.*Extracellular DNA.*filtrate/s);
    const paths = [...diagram.matchAll(/<i class="((?:intra|extra)-(?:shotgun|amplicon))"/g)].map(match => match[1]);
    assert.deepEqual(paths.sort(), ["extra-amplicon", "intra-amplicon", "intra-shotgun"]);
    const shotgun = diagram.match(/<div class="dna-reads dna-shotgun">.*?<\/div>/s)?.[0];
    assert.ok(shotgun && !shotgun.includes("eDNA"));
    assert.match(shotgun, zh ? /宏基因组测序.*部分 iDNA 样品/s : /Shotgun metagenomic sequencing.*subset of iDNA samples/s);
    assert.match(shotgun, /href="#metagenomics"/);
    assert.match(diagram, /dna-amplicon.*16S rRNA.*iDNA.*eDNA.*href="#earthshape".*href="#archaea"/s);
    assert.ok(html.indexOf('id="earthshape"') < html.indexOf(diagram));
    assert.ok(html.indexOf(diagram) < html.indexOf('id="rhizosphere"'));
  });

  test(`${locale}: open resources, project permalinks and translated fragments`, async () => {
    const html = await readFile(new URL(`../docs/${page}`, import.meta.url), "utf8");
    const other = locale === "zh" ? "/en/" : "/";
    const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    const sections = Array.from(html.matchAll(/<section [^>]*id="([^"]+)"/g), m => m[1]);
    assert.deepEqual(sections, ["top", "profile", "project", "publications", "open-science", "background", "skills", "contact"]);
    for (const id of [...sections.slice(1), "earthshape", "dna-pools", "rhizosphere", "soil-dna-fractions", "metagenomics", "archaea", "ongoing-work"]) {
      assert.ok(ids.includes(id) && html.includes(`href="${other}#${id}"`), id);
    }
    for (const [, fragment] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(fragment), fragment);
    const resources = html.match(/<section class="open-science section".*?<\/section>/s)?.[0];
    assert.ok(resources);
    for (const name of ["bacteria", "archaea", "metagenomics"]) {
      assert.ok(resources.includes(`https://github.com/Xiuling-Wang/chile-soil-${name}"`));
    }
    assert.equal((resources.match(/ena\/browser\/view\/PRJEB73502"/g) ?? []).length, 2);
    assert.match(resources, /ena\/browser\/view\/PRJEB123235"/);
    assert.match(resources, /chile-soil-archaea\/tree\/ca60dfaa7b28dd70a98e46f73bb709c9e1163619\/journal_figures/);
    assert.match(resources, /chile-soil-metagenomics\/tree\/39a5c526a52cd5c203a1252af4b3de91fbfffd52\/study_inputs/);
    assert.match(resources, /Rhizosphere-fungal-communities-of-four-Ferula-species-in-their-native-habitats-in-northern-Xinjiang"/);
    assert.match(resources, /ngdc\.cncb\.ac\.cn\/gsa\/browse\/CRA015212"/);
    assert.match(resources, /doi\.org\/10\.5281\/zenodo\.23192642"/);
    assert.match(html, /doi\.org\/10\.1038\/s41598-018-22802-y"/);
    assert.match(html, /bioproject\/PRJNA1404232\//);
    const [sourceBib, exportedBib] = await Promise.all([
      readFile(new URL("../public/publications.bib", import.meta.url), "utf8"),
      readFile(new URL("../docs/publications.bib", import.meta.url), "utf8"),
    ]);
    assert.equal(sourceBib, buildBibtexArchive());
    assert.equal(exportedBib, sourceBib);
    assert.equal((exportedBib.match(/^@article\{/gm) ?? []).length, 8);
  });
}
