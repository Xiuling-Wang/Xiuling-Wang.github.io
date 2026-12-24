# Academic site maintenance

## Scope

- The academic website is bilingual: [中文](https://xiuling-wang.pages.dev/) and [English](https://xiuling-wang.pages.dev/en/).
- `app/` is the page source. `content/publications.json` is the shared publication record for both languages and CVs. Maintain author order, DOI and publication status from verified records.
- `content/site-meta.json` sets the canonical site URL, page update date and current dated CV filenames. The export adds the two sitemap update dates from that file.
- Keep doctoral enrollment, dissertation progress and degree status distinct. List the degree as sought until awarded. The academic site welcomes collaboration and exchange without a specific job requirement.
- The EarthShape dates describe personal participation only (October 2019–December 2024). Keep published findings separate from ongoing manuscripts. Public research links are maintained in `content/selected-work.ts`.
- The English CV has no portrait; the Chinese CV retains its portrait. Keep dated downloads and the undated compatibility links functional.

## Build

From the academic website root, using the installed project dependencies:

```sh
npm run lint
npm test
```

The test command builds and checks the static artifact under `docs/`. Do not hand-edit generated pages. If a CV entry changes, update the CV date and regenerate both PDFs with `scripts/build-academic-cv.py` (Python with ReportLab) before testing. Use `npm run qr` to regenerate the separate Chinese and English QR assets.

The static export contains no client scripts. Check the two language pages, the QR destinations and the actual PDF downloads before and after any production release. If section IDs change, update the matching language links in `AcademicHome.tsx` and the `:target` selectors in `app/globals.css`.

## Publish

- Primary Cloudflare Pages project: `xiuling-wang`, production branch `github`. Publish only the inspected `docs/` artifact.
- The separate [GitHub Pages mirror](https://xiuling-wang.github.io/) is updated only after review of the candidate public diff. A Cloudflare deployment does not update the mirror.
- Review what is already tracked as well as what is ignored. Keep private correspondence, source archives, review notes, and unrelated projects out of staged files and deployment artifacts. Do not stage the whole working tree.

## Release history

- 2026-12-25. Added the *Ferula* rhizosphere fungi code and CNCB-NGDC raw-data links plus the 2018 *Scientific Reports* companion link, updated doctoral dissertation progress to full draft under supervisor review on both academic pages and public CVs, added static BibTeX disclosures and `/publications.bib`, and emitted `<link rel="me">` plus static Schema.org `Person` JSON-LD while preserving the zero-executable-script export. Synchronized the GitHub Pages mirror with the Cloudflare Pages production release. Cloudflare Pages deployment `b01f02b8`.
- 2026-12-24. Updated both academic pages and both public CVs with the in-press archaeal paper and the metagenomics manuscript in revision. Pinned the figure links to the proof scripts and the analysis inputs cited in the manuscript. Retained all existing illustrations. Verified 27 production files, including both language pages, QR assets, and dated and undated CV downloads. Cloudflare Pages deployment `603e49bf`.
- 2026-12-12. Published research findings, individual project links, anchored language switching, and open code and data links on both academic pages. Verified the two homepages, stylesheet, QR codes, sitemap and unchanged November CVs on the production hostname. Cloudflare Pages deployment `66fcce86`.
- 2026-12-02. Revised both homepages to describe the EarthShape and Ferula rhizosphere studies in plainer language. Verified production Chinese and English pages, QR assets and the 2026-11-22 CV downloads against the static export. Cloudflare Pages deployment `f9ecba79`.
- 2026-11-20: bilingual EarthShape description clarified; only the academic Cloudflare site was updated at that release.
- 2026-11-17: publication data and both academic CVs were synchronized, including the full BMC Microbiology citation.
