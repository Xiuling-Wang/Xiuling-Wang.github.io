import assert from "node:assert/strict";
import test from "node:test";
import siteMeta from "../content/site-meta.json" with { type: "json" };

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

for (const locale of ["zh", "en"]) {
  test(`${locale}: career positioning, complete authors and honest publication groups`, async () => {
    const response = await render(locale === "zh" ? "/" : "/en");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    const html = await response.text();
    const zh = locale === "zh";
    assert.match(html, zh ? /<html lang="zh-CN">/ : /<html lang="en">/);
    assert.match(html, zh ? /微生物生态与微生物组研究者/ : /Microbial Ecologist &amp; Microbiome Researcher/);
    assert.match(html, zh ? /博士论文全稿已交导师审阅/ : /full dissertation draft under supervisor review/);
    assert.match(html, zh ? /拟获学位：自然科学博士（Dr\. rer\. nat\.）；导师：Dirk Wagner 教授/ : /Degree sought: Dr\. rer\. nat\. · Supervisor: Prof\. Dirk Wagner/);
    assert.doesNotMatch(html, /学位尚未授予|不代表博士毕业|degree not yet awarded/);
    assert.match(html, zh ? /欢迎围绕微生物生态与微生物组研究交流合作/ : /I welcome collaborations in microbial ecology and microbiome research/);
    assert.doesNotMatch(html, /Seeking postdoctoral|Based in China|正在寻找.*博后/);
    assert.doesNotMatch(html, /PhD in Biochemistry|生物化学博士|dental plaque|牙菌斑|future student opportunities/);
    assert.match(html, /class="capability-strip"/);
    assert.match(html, /class="work-list"/);
    assert.match(html, zh ? /上游生物信息分析由合作者完成/ : /Collaborators conducted the upstream bioinformatics/);
    assert.doesNotMatch(html, /class="platform-strip"/);
    assert.ok(html.includes(siteMeta.updatedDate.replaceAll("-", ".")));
    assert.match(html, zh ? /已发表 7 篇，待刊 1 篇。第一或通讯作者共 7 篇，其中第一作者 5 篇（含共同一作 1 篇）/ : /7 published, 1 in press. First or corresponding author on 7 papers, including 5 first-author papers \(1 shared\)/);
    assert.doesNotMatch(html, /class="skill-tags"><\/div>/);
    assert.match(html, zh ? /可复现工作流与科研写作/ : /Reproducible workflows &amp; scientific writing/);

    const lists = [...html.matchAll(/<ol class="publication-list"[^>]*>(.*?)<\/ol>/gs)].map((m) => m[1]);
    assert.equal(lists.length, 2);
    const [published, manuscripts] = lists;
    assert.equal((published.match(/class="publication-authors"/g) ?? []).length, 8);
    assert.equal((manuscripts.match(/class="publication-authors"/g) ?? []).length, 2);
    assert.equal((html.match(/<strong>(?:Xiuling Wang|Xiu-Ling Wang)<\/strong>/g) ?? []).length, 10);
    assert.doesNotMatch(published, /In preparation|准备投稿/);
    assert.doesNotMatch(manuscripts, /Geoderma|JCR|IF |新锐|XinRui/);
    assert.doesNotMatch(manuscripts, /Applied Soil Ecology|Soil archaeal communities/);
    assert.match(manuscripts, /Environmental Microbiome/);
    assert.match(manuscripts, /href="https:\/\/link.springer.com\/journal\/40793"/);
    assert.equal((manuscripts.match(zh ? /<em>(?:准备投稿|准备中)<\/em>/g : /<em>In preparation<\/em>/g) ?? []).length, 1);
    assert.equal((manuscripts.match(zh ? /<em>修改中，准备重投<\/em>/g : /<em>Preparing for resubmission<\/em>/g) ?? []).length, 1);
    assert.match(html, zh ? /注册：2019–2025年3月/ : /Enrollment: 2019–March 2025/);
    assert.match(html, zh ? /2019–2024年12月/ : /2019–December 2024/);
    assert.doesNotMatch(html, /修订稿已提交|Revision submitted|小修|minor revision/i);
    const first = published.split("</li>")[0];
    assert.match(first, zh ? /<em>待刊<\/em>/ : /<em>In press<\/em>/);
    assert.match(first, /Soil archaeal communities.*?Lars Ganzert.*?Rómulo Oses.*?Dirk Wagner.*?Applied Soil Ecology/s);
    assert.match(first, zh ? /独立一作 · 共同通讯/ : /Sole first author · co-corresponding author/);
    assert.match(first, /107678.*?DOI 10\.1016\/j\.apsoil\.2026\.107678/s);
    assert.doesNotMatch(first, /href="https:\/\/doi\.org\/10\.1016\/j\.apsoil\.2026\.107678"|<span>2026<\/span>/);
    assert.match(first, /1\.4%.*13\.1%/s);
    assert.doesNotMatch(manuscripts, /<span>2026<\/span>/);
    const metagenomic = manuscripts.slice(manuscripts.indexOf("Regional differentiation"));
    assert.match(metagenomic, /Sizhong Yang.*?Thomas Friedl.*?Rómulo Oses.*?Dirk Wagner/);
    assert.doesNotMatch(metagenomic, /Lars Ganzert/);
    assert.match(manuscripts, /<em>Pseudomonas araucana<\/em> sp\. nov\./);
    for (const taxon of ["Lonicera japonica", "Hypsizygus marmoreus", "Volvariella volvacea", "Ferula"]) {
      assert.ok(published.includes(`<em>${taxon}</em>`), `italics for ${taxon}`);
    }
    assert.match(manuscripts.replace(/<[^>]*>/g, ""), /Sophia Guhr, Xiuling Wang, Julia Mitzscherling/);
    assert.match(manuscripts, /International Journal of Systematic and Evolutionary Microbiology/);
    assert.doesNotMatch(html, /IN REVIEW|审稿中|LAST AUTHOR|JIF/);

    const order = ["Depth-dependent differences", "Rhizosphere fungal communities", "Mechanical Damage Modulates", "The effects of climate", "Low Temperature", "Bacterial diversity", "A unique mountainous"];
    const positions = order.map((title) => published.indexOf(title));
    assert.ok(positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1])));
    assert.match(published, /Gaodu Liang.*?Li Zhuang/);
    assert.match(published, /Chenyi Mao.*?<strong>Xiuling Wang<\/strong>/);
    assert.match(published, /Zhong-Ping Tian.*?<strong>Xiu-Ling Wang<\/strong>.*?Xiao-Yi Zhao.*?Li Zhuang/);
    assert.match(published, zh ? /独立一作 · 共同通讯/ : /Sole first author · co-corresponding author/);
    assert.match(published, zh ? /<b>共同一作<\/b>/ : /<b>Co-first author<\/b>/);
    assert.match(published, zh ? /<b>二作<\/b>/ : /Second author/);
    assert.match(published, /href="https:\/\/link.springer.com\/article\/10.1186\/s12866-026-05436-3"/);
    assert.match(published, /BMC Microbiology · 26 · 888/);
    assert.match(published, /Lei Zhai/);
    assert.match(published, /href="https:\/\/doi.org\/10.1016\/j.rhisph.2026.101421"/);
    assert.match(published, /Rhizosphere · 39 · 101421/);
    assert.doesNotMatch(html, /authors\.elsevier\.com/);
    assert.equal((published.match(/<details class="journal-metrics">/g) ?? []).length, 8);
    assert.equal((published.match(/<details class="publication-bibtex">/g) ?? []).length, 8);
    assert.doesNotMatch(manuscripts, /publication-bibtex/);
    assert.doesNotMatch(published, /<details[^>]*\bopen(?:[ =>])/);
    assert.match(published, /JCR 2025 · IF 3\.9 · Q1/);
    assert.match(published, /IF 8\.0 · Q1/);
    assert.equal((published.match(/class="publication-ranking-xinrui"/g) ?? []).length, 8);

    assert.match(html, /popovertarget="site-qr-popover"/i);
    assert.match(html, /id="site-qr-popover"[^>]*popover="auto"/);
    assert.match(html, /src="\/xiuling-mountains\.webp"/);
    assert.doesNotMatch(html, /class="photo-note"/);
    assert.match(html, /href="#main-content"/);
    assert.match(html, /ORCID.*Google Scholar.*LinkedIn.*ResearchGate.*GitHub/s);
    assert.match(html, /© 2026–2027 Xiuling Wang/);
    assert.match(html, /href="\/publications\.bib"/);
    assert.match(html, /href="\/en\/"/);
    assert.match(html, /href="\/"[^>]*lang="zh-CN"/);
  });
}
