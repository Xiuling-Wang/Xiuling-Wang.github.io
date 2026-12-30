# Academic site maintenance

## Scope

- The academic website is bilingual: [中文](https://xiuling-wang.pages.dev/) and [English](https://xiuling-wang.pages.dev/en/).
- `app/` is the page source. `content/publications.json` is the shared publication record for both languages and CVs. Maintain author order, DOI and publication status from verified records.
- `content/site-meta.json` sets the canonical site URL, page update date and current dated CV filenames. The export dates the homepages and film pages separately. Change `filmUpdatedDate` only when the film pages or media change.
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

The research film pages live in `public/films/chile-soils/`. Both mirrors use the primary canonical URLs for search and social previews. Keep navigation on the current host. Use the film poster as a JPEG for social cards, and keep both localized descriptions, links and thumbnail details in sync with the video entries in `public/sitemap.xml`. Keep both the downloadable MP4 and its matching native HLS playlist when replacing a film. The static host returns the full MP4 on range requests. Separate segments let compatible players seek before the entire video has loaded. The following remux retains the selected audio and video streams without re-encoding. Run it from a fresh `hls/zh/` or `hls/en/` directory with the matching language code and verify the duration, stream hashes and caption timing before release.

```sh
ffmpeg -nostdin -i ../../chile-soil-zh.mp4 -map 0:v:0 -map 0:a:0 -c copy -map_metadata -1 -map_chapters -1 \
  -f hls -hls_time 6 -hls_list_size 0 -hls_segment_type fmp4 -hls_playlist_type vod -hls_flags independent_segments \
  -hls_fmp4_init_filename init.mp4 -avoid_negative_ts disabled -hls_segment_options movie_timescale=48000:use_editlist=1 \
  -hls_segment_filename 'part-%02d.mp4' stream.m3u8
```

## Publish

- Primary Cloudflare Pages project: `xiuling-wang`, production branch `github`. Publish only the inspected `docs/` artifact.
- The separate [GitHub Pages mirror](https://xiuling-wang.github.io/) is updated only after review of the candidate public diff. A Cloudflare deployment does not update the mirror.
- Review what is already tracked as well as what is ignored. Keep private correspondence, source archives, review notes, and unrelated projects out of staged files and deployment artifacts. Do not stage the whole working tree.

## Release history

- 2026-12-30. Redesigned both 3-page public academic CVs into a restrained academic layout (charcoal text with a single deep-forest accent, crisp rectangular Chinese portrait, photo-free English CV, no botanical illustration, rounded boxes, QR card, or hobbies), simplified role labels by dropping redundant “sole” / “独立” qualifiers inside the CV generator while preserving co-first/co-corresponding distinctions, retained CET-6 on the Chinese CV only, and updated `site-meta.json` to `2026-12-30` while preserving prior dated PDFs. Cloudflare Pages deployment `08f53790`.
- 2026-12-28. Published the approved 90-second EarthShape films from the metagenomics card in [Chinese](https://xiuling-wang.pages.dev/films/chile-soils/) and [English](https://xiuling-wang.pages.dev/films/chile-soils/en). Each page offers a transcript and the original captioned MP4. Cloudflare Pages production deployment `0d5c1eb0` adds native static HLS playback for seeking. The GitHub Pages mirror was synchronized separately on 2026-12-29.
- 2026-12-25. Added the *Ferula* rhizosphere fungi code and CNCB-NGDC raw-data links plus the 2018 *Scientific Reports* companion link, updated doctoral dissertation progress to full draft under supervisor review on both academic pages and public CVs, added static BibTeX disclosures and `/publications.bib`, and emitted `<link rel="me">` plus static Schema.org `Person` JSON-LD while preserving the zero-executable-script export. Synchronized the GitHub Pages mirror with the Cloudflare Pages production release. Cloudflare Pages deployment `b01f02b8`.
- 2026-12-24. Updated both academic pages and both public CVs with the in-press archaeal paper and the metagenomics manuscript in revision. Pinned the figure links to the proof scripts and the analysis inputs cited in the manuscript. Retained all existing illustrations. Verified 27 production files, including both language pages, QR assets, and dated and undated CV downloads. Cloudflare Pages deployment `603e49bf`.
- 2026-12-12. Published research findings, individual project links, anchored language switching, and open code and data links on both academic pages. Verified the two homepages, stylesheet, QR codes, sitemap and unchanged November CVs on the production hostname. Cloudflare Pages deployment `66fcce86`.
- 2026-12-02. Revised both homepages to describe the EarthShape and Ferula rhizosphere studies in plainer language. Verified production Chinese and English pages, QR assets and the 2026-11-22 CV downloads against the static export. Cloudflare Pages deployment `f9ecba79`.
- 2026-11-20: bilingual EarthShape description clarified; only the academic Cloudflare site was updated at that release.
- 2026-11-17: publication data and both academic CVs were synchronized, including the full BMC Microbiology citation.
