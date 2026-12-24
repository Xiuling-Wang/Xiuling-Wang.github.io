import type { Metadata } from "next";
import siteMeta from "../../content/site-meta.json";
import { buildPersonJsonLd, researcherProfiles } from "../../content/structured-data";
import "../globals.css";

const siteUrl = new URL(siteMeta.siteUrl);
const title = "Xiuling Wang | Microbial Ecologist & Microbiome Researcher";
const description = "Xiuling Wang studies deep-soil microbiomes in Chile and wild plant rhizospheres in Xinjiang. Explore selected research, papers, analysis code and data.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  authors: [{ name: "Xiuling Wang", url: "https://orcid.org/0000-0002-8006-7162" }],
  creator: "Xiuling Wang",
  icons: { icon: "/favicon.svg" },
  alternates: {
    canonical: new URL("/en/", siteUrl),
    languages: {
      "zh-CN": new URL("/", siteUrl),
      en: new URL("/en/", siteUrl),
    },
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: new URL("/en/", siteUrl),
    locale: "en_US",
    alternateLocale: ["zh_CN"],
    images: [{ url: new URL("/og-xiuling-v3.png", siteUrl).toString(), width: 1200, height: 630, alt: "Xiuling Wang · Microbes · Ecology · Data" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [new URL("/og-xiuling-v3.png", siteUrl).toString()],
  },
};

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {researcherProfiles.map((profile) => (
          <link key={profile.href} rel="me" href={profile.href} />
        ))}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPersonJsonLd("en")) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
