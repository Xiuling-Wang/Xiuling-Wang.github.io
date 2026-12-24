import type { Metadata } from "next";
import siteMeta from "../../content/site-meta.json";
import { buildPersonJsonLd, researcherProfiles } from "../../content/structured-data";
import "../globals.css";

const siteUrl = new URL(siteMeta.siteUrl);
const title = "王秀玲 Xiuling Wang｜微生物生态与微生物组研究";
const description = "王秀玲的微生物生态研究：智利气候梯度下的深层土壤微生物、新疆野生阿魏根际的细菌与真菌。浏览代表研究、论文、分析代码和公开数据。";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  authors: [{ name: "Xiuling Wang", url: "https://orcid.org/0000-0002-8006-7162" }],
  creator: "Xiuling Wang",
  icons: { icon: "/favicon.svg" },
  alternates: {
    canonical: new URL("/", siteUrl),
    languages: {
      "zh-CN": new URL("/", siteUrl),
      en: new URL("/en/", siteUrl),
    },
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: new URL("/", siteUrl),
    locale: "zh_CN",
    alternateLocale: ["en_US"],
    images: [{ url: new URL("/og-xiuling-v3.png", siteUrl).toString(), width: 1200, height: 630, alt: "Xiuling Wang · Microbes · Ecology · Data" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [new URL("/og-xiuling-v3.png", siteUrl).toString()],
  },
};

export default function ChineseLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        {researcherProfiles.map((profile) => (
          <link key={profile.href} rel="me" href={profile.href} />
        ))}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPersonJsonLd("zh")) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
