import publicationRecords from "./publications.json" with { type: "json" };

export type BibtexPublication = {
  yearEn: string;
  statusEn?: string;
  articleNumber?: string;
  doi?: string;
  title: string;
  authors: string[];
  journal: string;
  href: string;
};

const compoundFamilyNames: Record<string, string> = {
  "Carolina Merino Guzmán": "Merino Guzmán, Carolina",
  "Maria Fernanda Albornoz": "Albornoz, Maria Fernanda",
};

function formatBibtexAuthor(fullName: string): string {
  if (compoundFamilyNames[fullName]) return compoundFamilyNames[fullName];
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName;
  const family = parts[parts.length - 1];
  const given = parts.slice(0, -1).join(" ");
  return `${family}, ${given}`;
}

function citationKey(publication: BibtexPublication): string {
  if (publication.articleNumber === "107678") return "wang_apsoil_archaea";
  const firstFamily = formatBibtexAuthor(publication.authors[0]).split(",")[0].toLowerCase().replace(/[^a-z]/g, "");
  const year = publication.yearEn;
  if (publication.href.includes("s12866-026-05436-3")) return `${firstFamily}${year}lonicera`;
  if (publication.href.includes("j.rhisph.2026.101421")) return `${firstFamily}${year}ferula`;
  if (publication.href.includes("microorganisms14040762")) return `${firstFamily}${year}hypsizygus`;
  if (publication.href.includes("j.scitotenv.2024.173846")) return `${firstFamily}${year}chile`;
  if (publication.href.includes("microorganisms7100475")) return `${firstFamily}${year}volvariella`;
  if (publication.href.includes("s41598-018-22802-y")) return `${firstFamily}${year}ferula`;
  if (publication.href.includes("pakbs.org")) return `${firstFamily}${year}ili`;
  return `${firstFamily}${year || "inpress"}`;
}

function extractDoi(publication: BibtexPublication): string | undefined {
  if (publication.doi) return publication.doi;
  const doiMatch = publication.href.match(/(?:doi\.org\/|\/article\/)(10\.\d{4,9}\/\S+)$/);
  return doiMatch?.[1];
}

export function isCitablePublication(publication: BibtexPublication): boolean {
  return !publication.statusEn || publication.statusEn === "In press";
}

export function formatBibtexEntry(publication: BibtexPublication): string {
  const key = citationKey(publication);
  const authors = publication.authors.map(formatBibtexAuthor).join(" and ");
  const fields: Array<[string, string]> = [
    ["title", publication.title],
    ["author", authors],
  ];

  if (!publication.statusEn) {
    const [journalName, volumePart, pagesPart] = publication.journal.split(" · ");
    fields.push(["journal", journalName]);
    if (volumePart) {
      const issueMatch = volumePart.match(/^(\d+)\(([^)]+)\)$/);
      if (issueMatch) {
        fields.push(["volume", issueMatch[1]]);
        fields.push(["number", issueMatch[2]]);
      } else {
        fields.push(["volume", volumePart]);
      }
    }
    if (pagesPart) {
      fields.push(["pages", pagesPart.replace(/[–—]/g, "--")]);
    }
    if (publication.yearEn) {
      fields.push(["year", publication.yearEn]);
    }
  } else {
    fields.push(["journal", publication.journal]);
    if (publication.articleNumber) {
      fields.push(["pages", publication.articleNumber]);
    }
    fields.push(["note", "In press"]);
  }

  const doi = extractDoi(publication);
  if (doi) {
    fields.push(["doi", doi]);
  } else if (!publication.statusEn && publication.href) {
    fields.push(["url", publication.href]);
  }

  const body = fields.map(([name, value]) => `  ${name} = {${value}}`).join(",\n");
  return `@article{${key},\n${body}\n}`;
}

export function buildBibtexArchive(): string {
  const entries = publicationRecords
    .filter(isCitablePublication)
    .sort((a, b) => (a.statusEn === "In press" ? -1 : b.statusEn === "In press" ? 1 : 0))
    .map(formatBibtexEntry);
  return `${entries.join("\n\n")}\n`;
}
