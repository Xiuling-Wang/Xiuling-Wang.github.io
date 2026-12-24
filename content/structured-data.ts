import siteMeta from "./site-meta.json" with { type: "json" };

export const researcherProfiles = [
  { label: "ORCID", href: "https://orcid.org/0000-0002-8006-7162" },
  { label: "Google Scholar", href: "https://scholar.google.com/citations?user=aKF3abwAAAAJ&hl=en" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/xiuling-wang-001ab718b/" },
  { label: "ResearchGate", href: "https://www.researchgate.net/profile/Xiuling-Wang" },
  { label: "GitHub", href: "https://github.com/Xiuling-Wang" },
] as const;

export function buildPersonJsonLd(locale: "zh" | "en") {
  const isZh = locale === "zh";
  const siteUrl = new URL(siteMeta.siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${new URL("/", siteUrl).toString()}#person`,
    name: "Xiuling Wang",
    alternateName: "王秀玲",
    givenName: "Xiuling",
    familyName: "Wang",
    jobTitle: isZh ? "微生物生态与微生物组研究者" : "Microbial Ecologist & Microbiome Researcher",
    description: isZh
      ? "研究微生物群落如何随气候、土壤深度与植物根际生境变化，结合低生物量分子实验与 R 可复现统计分析。"
      : "Microbial ecologist studying how bacterial, archaeal and fungal communities vary across climate gradients, soil depths and plant rhizospheres.",
    url: new URL(isZh ? "/" : "/en/", siteUrl).toString(),
    image: new URL("/xiuling-mountains.webp", siteUrl).toString(),
    email: "mailto:wang.xiuling@outlook.com",
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Shihezi University" },
      { "@type": "CollegeOrUniversity", name: "Zhengzhou Normal University" },
    ],
    knowsAbout: [
      "Microbial ecology",
      "Soil microbiome",
      "Rhizosphere microbiome",
      "Intracellular and extracellular DNA (iDNA/eDNA)",
      "Metagenomics",
      "Ecological statistics in R",
    ],
    sameAs: researcherProfiles.map((profile) => profile.href),
  };
}
