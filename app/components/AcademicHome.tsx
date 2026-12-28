import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  Bot,
  Code2,
  Download,
  ExternalLink,
  Link2,
  Microscope,
} from "lucide-react";
import { archiveDoi, chileStudies, selectedWork } from "../../content/selected-work";
import { formatBibtexEntry } from "../../content/bibtex";
import publicationRecords from "../../content/publications.json";
import siteMeta from "../../content/site-meta.json";
import { researcherProfiles } from "../../content/structured-data";
import SoilDnaWorkflow from "./SoilDnaWorkflow";

type Locale = "zh" | "en";

type Publication = {
  yearZh: string;
  yearEn: string;
  roleZh: string;
  roleEn: string;
  statusZh?: string;
  statusEn?: string;
  articleNumber?: string;
  doi?: string;
  title: string;
  authors: string[];
  journal: string;
  metricZh: string;
  metricEn: string;
  xinruiZh: string;
  xinruiEn: string;
  href: string;
};

const publications: Publication[] = publicationRecords;
const publishedPapers = publications.filter((p) => !p.statusZh);
const inPressPapers = publications.filter((p) => p.statusEn === "In press");
const reviewedPapers = [...inPressPapers, ...publishedPapers];
const manuscripts = publications.filter((p) => p.statusEn && p.statusEn !== "In press");
const leadPaperCount = reviewedPapers.filter((p) => /\b(first|corresponding) author\b/i.test(p.roleEn)).length;
const firstAuthorCount = reviewedPapers.filter((p) => /\bfirst author\b/i.test(p.roleEn)).length;
const sharedFirstCount = reviewedPapers.filter((p) => /co-first author/i.test(p.roleEn)).length;
const earthShapePaper = publishedPapers.find((p) => p.href.endsWith("/10.1016/j.scitotenv.2024.173846"));
const metagenomicPaper = publications.find((p) => p.href.endsWith("/journal/40793"));
const ferulaWork = selectedWork.find((work) => work.id === "rhizosphere");
const updatedDate = siteMeta.updatedDate.replaceAll("-", ".");

const scientificNames = /\b(Pseudomonas araucana|Lonicera japonica|Hypsizygus marmoreus|Volvariella volvacea|Ferula)\b/g;
function renderScientificText(text: string) {
  return text.split(scientificNames).map((part, index) => index % 2 ? <em key={index}>{part}</em> : part);
}

const copy = {
  zh: {
    nav: { profile: "简介", publications: "论文", background: "履历", contact: "联系" },
    top: "返回顶部",
    qr: "扫描二维码打开网站",
    role: "微生物生态 · 微生物组数据 · 可复现研究",
    hello: "王秀玲",
    focus: "微生物生态与微生物组研究者",
    intro: "从智利海岸山脉深达两米的土壤剖面，到新疆北部野生植物的根际，我研究微生物群落如何随气候、土层和生境而变化。",
    jobIntent: "欢迎围绕微生物生态与微生物组研究交流合作。",
    explore: "查看代表研究",
    profile: "研究简介",
    profileText: [
      "在波茨坦大学和德国亥姆霍兹地学研究中心（GFZ）开展博士研究期间，我参与了德国与智利合作的 EarthShape 项目。我分别分析胞内和胞外 DNA，比较从干旱到湿润的气候梯度上，不同土层中细菌与古菌的群落格局。",
      "我的根际研究以新疆北部四种野生阿魏为对象。两篇第一作者论文分别比较了原生生境中的根际细菌与真菌群落，并分析了它们与土壤条件的关系。",
      "我也关注微生物及其残体如何与土壤矿物相互作用，以及这些作用如何影响土壤碳循环。",
    ],
    requestCv: "下载科研简历（PDF）",
    facts: [
      ["专业背景", "微生物学博士研究 · 生态学理学硕士 · 地理科学理学学士"],
      ["国际项目", "DFG EarthShape · 德国—智利"],
      ["工作语言", "中文（母语）· 英语"],
      ["发表记录", `已发表 ${publishedPapers.length} 篇，待刊 ${inPressPapers.length} 篇。第一或通讯作者共 ${leadPaperCount} 篇，其中第一作者 ${firstAuthorCount} 篇（含共同一作 ${sharedFirstCount} 篇）。`],
    ],
    project: "代表研究",
    projectTitle: "智利土壤细菌群落如何随深度变化？",
    participation: "个人参与：2019 年 10 月至 2024 年 12 月",
    projectText: "在智利从干旱到湿润的土壤剖面中，相比胞外 DNA，胞内 DNA 揭示了更明显的细菌群落垂直分异。",
    projectContribution: "独立一作。负责分子实验与群落分析，针对低生物量土样小幅调整了既有 DNA 提取流程，获得了足够用于后续分析的 DNA。",
    projectLink: "GFZ 项目介绍",
    openScience: "开放科研",
    openIntro: "代表研究的公开分析代码、原始测序数据和补充材料。智利土壤细菌与古菌分析共用一套扩增子数据。",
    archive: "附表、数据与实验方案 · Zenodo",
    archiveDescription: "智利土壤研究补充材料",
    code: "分析代码",
    data: "原始数据",
    publications: "学术成果",
    bibtexFile: "下载 BibTeX（.bib）",
    background: "教育与研究经历",
    education: "教育经历",
    experience: "研究经历",
    skills: "研究技能",
    skillsIntro: "微生物组分析、生态统计、分子实验与可复现研究流程。",
    contact: "联系",
    contactText: "科研合作与交流",
    contactIntro: "欢迎交流深层土壤、根际微生物及土壤碳循环相关的研究。可共同开展低生物量样品分析、微生物群落比较和宏基因组数据的生态解读。",
    updated: `网站更新：${updatedDate}`,
    rights: "© 2026–2027 Xiuling Wang",
  },
  en: {
    nav: { profile: "About", publications: "Publications", background: "Experience", contact: "Contact" },
    top: "Back to top",
    qr: "Scan to open this website",
    role: "MICROBIAL ECOLOGY · DATA · REPRODUCIBILITY",
    hello: "Xiuling Wang",
    focus: "Microbial Ecologist & Microbiome Researcher",
    intro: "I study how microbial communities vary with climate, soil depth and habitat. My work spans soil profiles up to two metres deep in coastal Chile and the rhizospheres of wild plants in northern Xinjiang.",
    jobIntent: "I welcome collaborations in microbial ecology and microbiome research.",
    explore: "View selected research",
    profile: "About",
    profileText: [
      "As part of my doctoral research at the University of Potsdam and GFZ, I worked on the German–Chilean EarthShape project. I analysed intracellular and extracellular DNA separately to compare bacterial and archaeal communities across soil depths along Chile’s arid-to-humid climate gradient.",
      "In two first-author studies, I compared rhizosphere bacterial and fungal communities of four wild Ferula species in their native habitats in northern Xinjiang and examined how those communities varied with soil conditions.",
      "I am also interested in how interactions between microbes, their residues and soil minerals influence soil carbon cycling.",
    ],
    requestCv: "Download academic CV (PDF)",
    facts: [
      ["Background", "Doctoral studies in Microbiology · MSc in Ecology · BSc in Geographical Sciences"],
      ["International project", "DFG EarthShape · Germany–Chile"],
      ["Languages", "Chinese (native) · English"],
      ["Publications", `${publishedPapers.length} published, ${inPressPapers.length} in press. First or corresponding author on ${leadPaperCount} papers, including ${firstAuthorCount} first-author papers (${sharedFirstCount} shared).`],
    ],
    project: "Selected Research",
    projectTitle: "How do bacterial communities change with soil depth in Chile?",
    participation: "My involvement: October 2019–December 2024",
    projectText: "Across Chile’s arid-to-humid gradient, bacterial communities profiled using intracellular DNA varied more with depth than those profiled using extracellular DNA.",
    projectContribution: "As sole first author, I carried out the molecular work and community analyses. Small adjustments to an existing extraction protocol yielded enough DNA from low-biomass soils for further analysis.",
    projectLink: "Project at GFZ",
    openScience: "Open Science",
    openIntro: "Public analysis code, raw sequence data and supplementary materials. The Chilean bacterial and archaeal analyses share one amplicon dataset.",
    archive: "Tables, data and protocol · Zenodo",
    archiveDescription: "Supplementary materials",
    code: "Analysis code",
    data: "Raw data",
    publications: "Publications",
    bibtexFile: "Download BibTeX (.bib)",
    background: "Background",
    education: "Education",
    experience: "Research Experience",
    skills: "Research Skills",
    skillsIntro: "Microbiome analysis, ecological statistics, molecular methods and reproducible research workflows.",
    contact: "Contact",
    contactText: "Collaboration & research exchanges",
    contactIntro: "I welcome projects on deep soils, rhizosphere microbiomes and soil carbon cycling. I can contribute to low-biomass sample analysis, microbial community comparisons and the ecological interpretation of metagenomic data.",
    updated: `Website updated: ${updatedDate}`,
    rights: "© 2026–2027 Xiuling Wang",
  },
} as const;

const skills = [
  {
    icon: BarChart3,
    zhTitle: "统计与微生物组数据分析",
    enTitle: "Statistics & microbiome data",
    zhText: "用多变量统计和网络分析比较微生物群落，研究群落结构与环境条件的关系。研究对象也包括冷藏期间食用菌表面的微生物群落。",
    enText: "I use multivariate statistics and network analysis to relate microbial communities to their environment. My work also includes changes in mushroom-surface microbiomes during cold storage.",
    tags: ["Ecological statistics", "Community analysis", "Networks", "Visualisation"],
  },
  {
    icon: Code2,
    zhTitle: "R 语言与可复现计算分析",
    enTitle: "R & reproducible computation",
    zhText: "在 R 中整理数据、拟合模型和制作科研图表，常用 tidyverse 和 ggplot2。",
    enText: "Data wrangling, statistical modelling and figure preparation in R, using packages such as tidyverse and ggplot2.",
    tags: ["R", "tidyverse", "ggplot2", "Reproducible analysis"],
  },
  {
    icon: Microscope,
    zhTitle: "分子实验与测序分析",
    enTitle: "Molecular methods & sequencing analysis",
    zhText: "低生物量土壤 DNA 提取、胞内／胞外 DNA 分离、PCR、qPCR、文库制备和微生物分离培养。测序分析包括用 DADA2 处理 ITS1 原始数据、16S／ITS 群落分析及宏基因组下游分析。",
    enText: "Low-biomass soil DNA extraction, iDNA/eDNA separation, PCR, qPCR, library preparation and microbial cultivation. Sequencing work includes DADA2 processing of raw ITS1 reads, 16S and ITS community analysis, and downstream metagenomic analysis.",
    tags: ["16S", "ITS", "Metagenomics", "qPCR"],
  },
  {
    icon: Bot,
    zhTitle: "可复现工作流与科研写作",
    enTitle: "Reproducible workflows & scientific writing",
    zhText: "维护可复现的分析和出图流程，撰写中英文科研论文，并用 AI 辅助编写和调试代码。",
    enText: "Reproducible analysis and plotting workflows, scientific writing in Chinese and English, and AI-assisted coding and debugging.",
    tags: ["Reproducible workflows", "Bilingual writing", "AI-assisted scripting"],
  },
];

const profiles = researcherProfiles;

function ResearchLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children} <ExternalLink size={15} aria-hidden="true" /></a>;
}

function ResourceLinks({ study, locale }: { study: keyof typeof chileStudies; locale: Locale }) {
  const resources = chileStudies[study];
  const { code, accession } = resources;
  const t = copy[locale];
  return <>
    <ResearchLink href={code}>{t.code}</ResearchLink>
    {"figureGuide" in resources && <ResearchLink href={resources.figureGuide}>
      {study === "archaea" ? (locale === "zh" ? "论文绘图代码" : "Figure scripts") : (locale === "zh" ? "绘图数据与代码" : "Figure data and code")}
    </ResearchLink>}
    <ResearchLink href={`https://www.ebi.ac.uk/ena/browser/view/${accession}`}>{t.data} · {accession}</ResearchLink>
  </>;
}

function ProjectTitle({ id, title }: { id: string; title: string }) {
  return <h3><a className="project-link" href={`#${id}`}>{renderScientificText(title)} <Link2 aria-hidden="true" size={19} /></a></h3>;
}

function ResearchIllustration({ illustration, locale }: {
  illustration: (typeof selectedWork)[number]["illustration"];
  locale: Locale;
}) {
  return (
    <figure>
      <img src={illustration.src} width={1536} height={1024} loading="lazy" decoding="async" alt={illustration.alt[locale]} />
      {"depths" in illustration ? (
        <figcaption className="sample-depths">
          <strong>{illustration.soil[locale]}</strong>
          <span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 2v16m0-16h5M3 10h5M3 18h5M14 3v14m-3-3 3 3 3-3" />
            </svg>
            {illustration.depths}
          </span>
        </figcaption>
      ) : (
        <figcaption className="gene-legend">
          {illustration.legend[locale].map(label => <span key={label}>{label}</span>)}
        </figcaption>
      )}
    </figure>
  );
}

function ChileSoilProfile({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return (
    <figure className="chile-profile">
      <div className="profile-plate">
        <img src="/chile-soil-profile.webp" width={1122} height={1402} loading="lazy" decoding="async"
          alt={zh
            ? "智利海岸山脉土壤剖面示意图：从少植被的荒漠、灌丛到森林，地下可见根系和土层。"
            : "Schematic soil profile across the Chilean Coastal Cordillera, from sparse desert and scrub to forest, with roots and soil layers below."} />
        <div className="profile-gradient">
          <span>{zh ? "干旱" : "Arid"}</span>
          <span>{zh ? "4 个样地" : "4 sites"}</span>
          <span>{zh ? "湿润" : "Humid"}</span>
        </div>
        <div className="profile-ruler" aria-hidden="true">
          <span>0 cm</span><span>100 cm</span><span>200 cm</span>
        </div>
      </div>
      <figcaption>
        <p>{zh ? "不同土层的细菌群落组成" : "Bacterial composition across depths"}</p>
        <div className="profile-pool">
          <svg viewBox="0 0 48 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <g transform="rotate(-24 24 20)">
              <rect x="4" y="9" width="40" height="22" rx="11" fill="currentColor" fillOpacity=".14" />
              <path d="M12 20c3-11 8 10 12 0s11-5 11 0-6 8-10 1-8-8-10-3 6 10 7 3" />
              <path d="M12 15h.5M36 24h.5M29 25h.5" strokeWidth="2.6" />
            </g>
          </svg>
          <div><b>iDNA</b><span>{zh ? "层间差异较大" : "More variable"}</span></div>
        </div>
        <div className="profile-pool">
          <svg viewBox="0 0 48 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <g transform="rotate(-32 24 20)">
              <path d="M3 13C14 13 14 27 24 27S34 13 45 13M3 27C14 27 14 13 24 13S34 27 45 27" />
              <path d="M6 14v12m4-9v6m9-7v8m5-11v14m5-11v8m9-7v6m4-9v12" strokeWidth="1.4" />
            </g>
          </svg>
          <div><b>eDNA</b><span>{zh ? "层间差异较小" : "Less variable"}</span></div>
        </div>
      </figcaption>
    </figure>
  );
}

// Keep deep links usable in the script-free export. CSS shows the matching
// translation when the reader follows a section or project anchor.
const readingTargets = [
  "profile", "research", "project", "earthshape", "dna-pools", ...selectedWork.map(({ id }) => id),
  "publications", "ongoing-work", "archaea", "open-science", "background", "skills", "contact",
];

function LanguageLink({ locale, current }: { locale: Locale; current: Locale }) {
  const zh = locale === "zh";
  const href = zh ? "/" : "/en/";
  const label = zh ? "中文" : "EN";
  const lang = zh ? "zh-CN" : "en";
  if (current === locale) return <a className="active" href={href} lang={lang} aria-current="page">{label}</a>;
  return <>
    <a href={href} lang={lang} className="language-home">{label}</a>
    {readingTargets.map(id => <a key={id} href={`${href}#${id}`} lang={lang} className="language-target">{label}</a>)}
  </>;
}

// Small ornamental umbel for the closing page, not a labelled research figure.
function BotanicalSprig() {
  return (
    <svg className="contact-sprig" aria-hidden="true" viewBox="0 0 300 240" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <defs>
        <g id="umbel-ray">
          <path d="M0 0 Q1 -13 0 -31 M0 -31 l-7 -6 M0 -31 l-3 -9 M0 -31 l2 -10 M0 -31 l7 -7" />
          <g fill="#f4cf97" stroke="none">
            <circle cx="-7" cy="-37" r="2.6" /><circle cx="-3" cy="-40" r="2.3" />
            <circle cx="2" cy="-41" r="2.5" /><circle cx="7" cy="-38" r="2.1" />
          </g>
        </g>
        <g id="umbel-head">
          {[-69, -45, -23, 0, 22, 46, 70].map(angle => (
            <use key={angle} href="#umbel-ray" transform={`rotate(${angle}) scale(${1.4 - Math.abs(angle) / 150})`} />
          ))}
        </g>
        <path id="sprig-leaf" d="M0 0 Q-13 -21 -50 -21 Q-25 -4 0 0 Z" fill="currentColor" fillOpacity=".18" />
      </defs>
      <g opacity=".8">
        <path d="M135 233 Q181 157 168 79 M155 192 Q157 157 87 119 M164 159 Q169 143 232 117" strokeWidth="2.2" />
        <path d="M142 220 Q120 193 60 186 M150 203 Q193 206 234 164 M159 177 Q175 164 210 172" />
        <use href="#sprig-leaf" transform="translate(116 200) rotate(19)" />
        <use href="#sprig-leaf" transform="translate(100 194) rotate(-23) scale(.85)" />
        <use href="#sprig-leaf" transform="translate(83 190) scale(.88)" />
        <use href="#sprig-leaf" transform="translate(182 197) scale(-1 1) rotate(-21)" />
        <use href="#sprig-leaf" transform="translate(197 192) scale(-.9 .9) rotate(25)" />
        <use href="#sprig-leaf" transform="translate(213 181) scale(-1 1) rotate(-12)" />
        <use href="#sprig-leaf" transform="translate(146 164) rotate(-11) scale(.75)" />
        <use href="#umbel-head" transform="translate(168 79) rotate(10)" />
        <use href="#umbel-head" transform="translate(87 119) rotate(-26) scale(.77)" />
        <use href="#umbel-head" transform="translate(232 117) rotate(34) scale(.68)" />
      </g>
    </svg>
  );
}

function SkillCard({ skill, locale }: { skill: (typeof skills)[number]; locale: Locale }) {
  const Icon = skill.icon;
  return (
    <article className="skill-card">
      <div className="skill-icon" aria-hidden="true"><Icon size={25} strokeWidth={1.8} /></div>
      <h3>{locale === "zh" ? skill.zhTitle : skill.enTitle}</h3>
      <p>{locale === "zh" ? skill.zhText : skill.enText}</p>
      {skill.tags.length > 0 && <div className="skill-tags">{skill.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
    </article>
  );
}

function PublicationCard({ publication: p, index, locale }: { publication: Publication; index: number; locale: Locale }) {
  const isZh = locale === "zh";
  const isPublished = !p.statusEn;
  const isManuscript = !isPublished && p.statusEn !== "In press";
  const isArchaealStudy = p.journal === "Applied Soil Ecology";
  return (
    <li id={isArchaealStudy ? "archaea" : undefined} className={isManuscript ? "publication-manuscript" : undefined}>
      <article className="publication-card">
        <span className="publication-count">{String(index + 1).padStart(2, "0")}</span>
        <div className="publication-main">
          <div className="publication-topline">
            {isPublished && <span>{isZh ? p.yearZh : p.yearEn}</span>}
            <b>{isZh ? p.roleZh : p.roleEn}</b>
            {!isPublished && <em>{isZh ? p.statusZh : p.statusEn}</em>}
          </div>
          <h3>{!isPublished ? renderScientificText(p.title) : <a href={p.href} target="_blank" rel="noopener noreferrer">{renderScientificText(p.title)} <ArrowUpRight size={16} aria-hidden="true" /></a>}</h3>
          <p className="publication-authors" aria-label={isZh ? "作者" : "Authors"}>
            {p.authors.map((author, authorIndex) => <span key={author}>{authorIndex > 0 && ", "}{author === "Xiuling Wang" || author === "Xiu-Ling Wang" ? <strong>{author}</strong> : author}</span>)}
          </p>
          <p className="publication-journal">{isPublished ? p.journal : <>
            {p.statusEn === "In preparation" ? (isZh ? "拟投稿期刊：" : "Target journal: ") : (isZh ? "期刊：" : "Journal: ")}
            <a href={p.href} target="_blank" rel="noopener noreferrer">{p.journal}</a>
            {p.articleNumber && ` · ${p.articleNumber}`}
          </>}</p>
          {p.doi && !isPublished && <p className="publication-doi">{"DOI " + p.doi}</p>}
          {isArchaealStudy && <p className="publication-finding">{isZh
            ? "两类 DNA 反映的古菌群落在四个样地间呈现相似的分布格局。在森林样地 40–60 cm 的土层中，古菌占原核生物序列的平均比例在胞内 DNA 中为 1.4%，在胞外 DNA 中为 13.1%。"
            : "The two DNA pools showed similar patterns in archaeal community composition across four sites. In forest soil at 40–60 cm, archaea accounted for an average of 1.4% of prokaryotic sequences in intracellular DNA and 13.1% in extracellular DNA."}</p>}
          {isArchaealStudy && <div className="resource-links"><ResourceLinks study="archaea" locale={locale} /></div>}
          {!isManuscript && (
            <>
              <details className="journal-metrics">
                <summary>{isZh ? "期刊指标与分区" : "Journal metrics & rankings"}</summary>
                <div className="publication-details">
                  <strong>{isZh ? p.metricZh : p.metricEn}</strong>
                  <strong className="publication-ranking-xinrui">{isZh ? p.xinruiZh : p.xinruiEn}</strong>
                </div>
              </details>
              <details className="publication-bibtex">
                <summary>BibTeX</summary>
                <pre className="bibtex-code"><code>{formatBibtexEntry(p)}</code></pre>
              </details>
            </>
          )}
        </div>
      </article>
    </li>
  );
}

export default function AcademicHome({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const isZh = locale === "zh";
  const cvHref = `/cv/Xiuling_Wang_CV_${locale.toUpperCase()}_${siteMeta.cvVersion}.pdf`;
  const qrAsset = isZh ? "/site-qr.svg" : "/site-qr-en.svg";
  const qrDestination = new URL(isZh ? "/" : "/en/", siteMeta.siteUrl).href;

  return (
    <div lang={isZh ? "zh-CN" : "en"} className={isZh ? "locale-zh" : "locale-en"}>
      <a className="skip-link" href="#main-content">{isZh ? "跳到主要内容" : "Skip to main content"}</a>
      <header className="site-header">
        <div className="brand-zone">
          <button className="qr-link qr-popover-trigger" type="button" popoverTarget="site-qr-popover" popoverTargetAction="show" aria-controls="site-qr-popover" aria-haspopup="dialog" aria-label={t.qr} title={t.qr}>
            <img src={qrAsset} alt="" width={62} height={62} />
          </button>
          <a className="qr-link qr-fallback-trigger" href={qrAsset} aria-label={t.qr} title={t.qr}>
            <img src={qrAsset} alt="" width={62} height={62} />
          </a>
          <a className="wordmark" href="#top" aria-label={`Xiuling Wang — ${t.top}`}>
            <span>Xiuling Wang</span>
            <small>microbes · ecology · data</small>
          </a>
        </div>
        <nav aria-label={isZh ? "主导航" : "Main navigation"}>
          <a href="#profile">{t.nav.profile}</a>
          <a href="#publications">{isZh ? t.nav.publications : <><span className="nav-full">{t.nav.publications}</span><span className="nav-short">Papers</span></>}</a>
          <a href="#background">{isZh ? t.nav.background : <><span className="nav-full">{t.nav.background}</span><span className="nav-short">Career</span></>}</a>
          <a href="#contact">{t.nav.contact}</a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={isZh ? "选择语言" : "Language"}>
            <LanguageLink locale="zh" current={locale} />
            <span>/</span>
            <LanguageLink locale="en" current={locale} />
          </div>
          <a className="nav-cta" href={cvHref} aria-label={t.requestCv}>{isZh ? "简历 PDF" : "CV (PDF)"} <Download size={15} aria-hidden="true" /></a>
        </div>
      </header>

      <div className="qr-modal" id="site-qr-popover" popover="auto" role="dialog" aria-label={t.qr}>
        <div className="qr-modal-card">
          <div className="qr-toolbar">
            <button className="qr-modal-close" type="button" popoverTarget="site-qr-popover" popoverTargetAction="hide" aria-label={isZh ? "关闭二维码" : "Close QR code"} autoFocus>×</button>
          </div>
          <img src={qrAsset} alt={t.qr} width={310} height={310} />
          <p>{isZh ? "手机扫描，打开个人主页" : "Scan with your phone to open the website"}</p>
          <a className="qr-direct-link" href={qrDestination}>{qrDestination.replace("https://", "")} <ArrowUpRight size={14} /></a>
        </div>
      </div>

      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="top">
          <figure className="hero-photo">
            <img src="/xiuling-mountains.webp" alt={isZh ? "王秀玲在山间的照片" : "Xiuling Wang in the mountains"} width={1350} height={1800} fetchPriority="high" decoding="async" />
          </figure>
          <div className="hero-copy">
            <p className="hero-kicker"><span /> <span className="kicker-text">{t.role}</span></p>
            <h1>{t.hello} <span className="hero-sprout" aria-hidden="true">🌱</span></h1>
            <p className="hero-focus">{t.focus}</p>
            <p className="hero-lead">{t.intro}</p>
            <p className="job-intent">{t.jobIntent}</p>
            <div className="hero-actions">
              <a className="button primary" href={cvHref} aria-label={t.requestCv}>{isZh ? "简历 PDF" : "CV (PDF)"} <Download size={17} aria-hidden="true" /></a>
              <a className="button secondary" href="mailto:wang.xiuling@outlook.com">{isZh ? "联系我" : "Email me"} <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
            <div className="hero-explore">
              <a className="hero-work-link" href="#project">{t.explore} <ArrowDown size={16} aria-hidden="true" /></a>
              <a className="hero-work-link" href="#open-science">{t.openScience} <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <ul className="capability-strip" aria-label={isZh ? "研究专长速览" : "Research expertise at a glance"}>
          {(isZh ? ["土壤与根际微生物组", "16S · ITS · 宏基因组", "R · 统计 · 可视化", "低生物量分子实验"] : ["Soil & rhizosphere microbiomes", "16S · ITS · Metagenomics", "R · Statistics · Visualisation", "Low-biomass molecular methods"]).map((item) => <li key={item}>{item}</li>)}
        </ul>

      <section className="profile section" id="profile">
        <div className="section-title"><span>01</span><h2>{t.profile}</h2></div>
        <div className="profile-grid">
          <div className="profile-copy">
            {t.profileText.map((paragraph) => <p key={paragraph}>{renderScientificText(paragraph)}</p>)}
            <a className="text-link" href={cvHref}>{t.requestCv} <ArrowUpRight size={15} /></a>
          </div>
          <div className="fact-list">
            {t.facts.map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}
          </div>
        </div>
      </section>

      <section className="selected-project section" id="project">
        <div className="section-title" id="research"><span>02</span><h2>{t.project}</h2></div>
        <article className="earthshape-card" id="earthshape">
          <div className="earthshape-copy">
            <p>01 · EARTHSHAPE BIOSOILS · DFG</p>
            <ProjectTitle id="earthshape" title={t.projectTitle} />
            <span>{t.projectText}</span>
            <span className="project-role"><strong>{isZh ? "我的贡献：" : "My contribution: "}</strong>{t.projectContribution}</span>
            <span className="project-period">{t.participation}</span>
            <div className="project-tags">
              <a href="#dna-pools" aria-label={isZh ? "查看 iDNA / eDNA 分离示意图" : "View the iDNA / eDNA diagram"}>
                iDNA / eDNA <ArrowDown size={16} aria-hidden="true" />
              </a>
              <b>16S rRNA</b><b>0–200 cm</b><b>{isZh ? "德国—智利" : "Germany–Chile"}</b>
            </div>
            <div className="resource-links">
              {earthShapePaper && <ResearchLink href={earthShapePaper.href}>{isZh ? "论文" : "Paper"} · 2024</ResearchLink>}
              <ResourceLinks study="bacteria" locale={locale} />
              <ResearchLink href="https://www.gfz.de/en/section/geomicrobiology/projects/earthshape-microbiological-stabilization-of-the-earths-surface-across-a-climate-gradient">{t.projectLink}</ResearchLink>
            </div>
          </div>
          <ChileSoilProfile locale={locale} />
        </article>
        <SoilDnaWorkflow locale={locale} />
        <div className="work-list">
          {selectedWork.map((work, index) => <article className="work-row" id={work.id} key={work.id}>
            <div className="work-summary">
              <span className="work-number">{String(index + 2).padStart(2, "0")} · {work.methods[locale]}</span>
              <ProjectTitle id={work.id} title={work.title[locale]} />
              <p>{renderScientificText(work.summary[locale])}</p>
              {work.id === "metagenomics" && (
                <a className="short-film" href={isZh ? "/films/chile-soils/" : "/films/chile-soils/en.html"}>
                  <svg width="20" height="20" aria-hidden="true" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7.6 5.7 14 10l-6.4 4.3z" fill="currentColor" />
                  </svg>
                  <span>{isZh ? "观看 90 秒研究短片" : "Watch the 90-second film"}</span>
                </a>
              )}
            </div>
            <ResearchIllustration illustration={work.illustration} locale={locale} />
            <div className="work-contribution">
              <p><strong>{isZh ? "我的贡献：" : "My contribution: "}</strong>{renderScientificText(work.contribution[locale])}</p>
              {work.id === "metagenomics" && metagenomicPaper && <p className="work-outcome">
                {`${metagenomicPaper.journal} · ${isZh ? metagenomicPaper.statusZh : metagenomicPaper.statusEn}`}
              </p>}
              <div className="resource-links">
                {"paper" in work && <ResearchLink href={work.paper}>{work.journal}</ResearchLink>}
                {"companionPaper" in work && <ResearchLink href={work.companionPaper}>{work.companionLabel[locale]}</ResearchLink>}
                {"code" in work && <ResearchLink href={work.code}>{t.code}</ResearchLink>}
                {"data" in work && <ResearchLink href={work.data}>{t.data} · {work.accession}</ResearchLink>}
                {work.id === "metagenomics" && <ResourceLinks study="metagenomics" locale={locale} />}
              </div>
            </div>
          </article>)}
        </div>
      </section>

      <section className="publications section" id="publications">
        <div className="section-heading publication-heading">
          <div className="section-title"><span>03</span><h2>{t.publications}</h2></div>
          <a className="text-link bibtex-download" href="/publications.bib" download="Xiuling_Wang_Publications.bib">{t.bibtexFile} <Download size={15} aria-hidden="true" /></a>
        </div>
        <ol className="publication-list" aria-label={isZh ? "已发表及待刊论文" : "Published and in-press articles"}>
          {reviewedPapers.map((publication, index) => <PublicationCard key={publication.title} publication={publication} index={index} locale={locale} />)}
        </ol>
        <h3 className="ongoing-heading" id="ongoing-work">{isZh ? "进行中的稿件" : "Manuscripts in Progress"}</h3>
        <ol className="publication-list" aria-label={isZh ? "进行中的稿件" : "Manuscripts in progress"}>
          {manuscripts.map((publication, index) => <PublicationCard key={publication.title} publication={publication} index={index} locale={locale} />)}
        </ol>
      </section>

      <section className="open-science section" id="open-science">
        <div className="section-heading">
          <div className="section-title"><span>04</span><h2>{t.openScience}</h2></div>
          <p>{t.openIntro}</p>
        </div>
        <div className="resource-list">
          {(["bacteria", "archaea", "metagenomics"] as const).map((study) => (
            <article key={study}>
              <h3><a href={study === "bacteria" ? "#earthshape" : `#${study}`}>{chileStudies[study].title[locale]}</a></h3>
              <div className="resource-links"><ResourceLinks study={study} locale={locale} /></div>
            </article>
          ))}
          {ferulaWork && "code" in ferulaWork && "data" in ferulaWork && (
            <article>
              <h3><a href="#rhizosphere">{isZh ? "新疆阿魏根际真菌" : "Wild Ferula rhizosphere fungi"}</a></h3>
              <div className="resource-links">
                <ResearchLink href={ferulaWork.code}>{t.code}</ResearchLink>
                <ResearchLink href={ferulaWork.data}>{t.data} · {ferulaWork.accession}</ResearchLink>
              </div>
            </article>
          )}
          <article>
            <h3>{t.archiveDescription}</h3>
            <div className="resource-links"><ResearchLink href={archiveDoi}>{t.archive}</ResearchLink></div>
          </article>
        </div>
      </section>

      <section className="background section" id="background">
        <div className="section-title"><span>05</span><h2>{t.background}</h2></div>
        <div className="timeline-grid">
          <div>
            <p className="timeline-label">{t.education}</p>
            <article><time>{isZh ? "注册：2019–2025年3月" : "Enrollment: 2019–March 2025"}</time><div><h3>{isZh ? "微生物学博士研究" : "Doctoral research in Microbiology"}</h3><p>{isZh ? "波茨坦大学 · 博士论文全稿已交导师审阅。" : "University of Potsdam · full dissertation draft under supervisor review."}</p><p>{isZh ? "拟获学位：自然科学博士（Dr. rer. nat.）；导师：Dirk Wagner 教授。" : "Degree sought: Dr. rer. nat. · Supervisor: Prof. Dirk Wagner."}</p></div></article>
            <article><time>2016–2019</time><div><h3>{isZh ? "生态学硕士" : "MSc in Ecology"}</h3><p>{isZh ? "石河子大学 · 微生物生态" : "Shihezi University · microbial ecology"}</p></div></article>
            <article><time>2011–2015</time><div><h3>{isZh ? "地理科学理学学士" : "BSc in Geographical Sciences"}</h3><p>{isZh ? "郑州师范学院" : "Zhengzhou Normal University"}</p></div></article>
          </div>
          <div>
            <p className="timeline-label">{t.experience}</p>
            <article><time>{isZh ? "2025年1月–至今" : "January 2025–present"}</time><div><h3>{isZh ? "博士论文与合作研究 · 中国" : "Doctoral dissertation & collaborative research · China"}</h3><p>{isZh ? "学位论文整合、合作稿件分析与修订。" : "Thesis synthesis, collaborative analyses and manuscript revisions."}</p></div></article>
            <article><time>{isZh ? "2019–2024年12月" : "2019–December 2024"}</time><div><h3>{isZh ? "博士研究与科研驻留" : "Doctoral research & research stay"}</h3><p>{isZh ? "德国亥姆霍兹地学研究中心（GFZ）· 地球微生物学 · 波茨坦" : "GFZ German Research Centre for Geosciences · Geomicrobiology · Potsdam"}</p></div></article>
            <article><time>2018–2019</time><div><h3>{isZh ? "科研实习" : "Research Intern"}</h3><p>{isZh ? "上海市农业科学院食用菌研究所" : "Institute of Edible Fungi, Shanghai Academy of Agricultural Sciences"}</p></div></article>
          </div>
        </div>
      </section>

      <section className="skills section" id="skills">
        <div className="section-heading">
          <div className="section-title"><span>06</span><h2>{t.skills}</h2></div>
          <p>{t.skillsIntro}</p>
        </div>
        <div className="skills-grid">{skills.map((skill) => <SkillCard key={skill.enTitle} skill={skill} locale={locale} />)}</div>
      </section>

      <section className="contact section" id="contact">
        <div className="contact-inner">
        <BotanicalSprig />
        <p className="contact-label"><span /> <span className="contact-label-text">{t.contact} <span className="contact-wave" aria-hidden="true">👋</span></span></p>
        <h2>{t.contactText}</h2>
        <p className="contact-intent">{t.contactIntro}</p>
        <div className="contact-row">
          <a className="contact-email" href="mailto:wang.xiuling@outlook.com"><span>wang.xiuling@outlook.com</span> <ArrowUpRight size={22} aria-hidden="true" /></a>
          <div className="profile-links">
            {profiles.map((profile) => <a href={profile.href} target="_blank" rel="noopener noreferrer" key={profile.label}>{profile.label} <ArrowUpRight size={13} /></a>)}
          </div>
        </div>
        </div>
      </section>
      </main>

      <footer>
        <p>{t.rights}</p>
        <p>{t.updated}</p>
        <a href="#top">{t.top} ↑</a>
      </footer>
    </div>
  );
}
