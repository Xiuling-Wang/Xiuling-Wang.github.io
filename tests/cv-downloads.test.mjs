import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import siteMeta from "../content/site-meta.json" with { type: "json" };

for (const [language, page] of [["ZH", "index.html"], ["EN", "en/index.html"]]) {
  test(`${language}: current CV is exported and linked from the matching language`, async () => {
    const filename = `Xiuling_Wang_CV_${language}_${siteMeta.cvVersion}.pdf`;
    const [source, exported, html] = await Promise.all([
      readFile(new URL(`../public/cv/${filename}`, import.meta.url)),
      readFile(new URL(`../docs/cv/${filename}`, import.meta.url)),
      readFile(new URL(`../docs/${page}`, import.meta.url), "utf8"),
    ]);
    assert.equal(source.subarray(0, 5).toString(), "%PDF-");
    assert.ok(source.length > 50_000);
    assert.deepEqual(exported, source);
    assert.deepEqual(await readFile(new URL(`../docs/cv/Xiuling_Wang_CV_${language}.pdf`, import.meta.url)), source);
    assert.ok(html.includes(`href="/cv/${filename}"`));
    assert.deepEqual(await readFile(new URL(`../public/cv/Xiuling_Wang_CV_${language}.pdf`, import.meta.url)), source);
    const otherLanguage = language === "ZH" ? "EN" : "ZH";
    assert.ok(!html.includes(`href="/cv/Xiuling_Wang_CV_${otherLanguage}`));
  });
}
