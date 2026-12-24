import { writeFile } from "node:fs/promises";
import { buildBibtexArchive } from "../content/bibtex.ts";

const outputUrl = new URL("../public/publications.bib", import.meta.url);
await writeFile(outputUrl, buildBibtexArchive(), "utf8");
console.log("Wrote public/publications.bib.");
