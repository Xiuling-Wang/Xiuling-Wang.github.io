// Public resources shared by the project cards and the Open Science section.
const amplicons = "PRJEB73502";
export const chileStudies = {
  bacteria: {
    title: { zh: "土壤细菌", en: "Soil bacteria" },
    code: "https://github.com/Xiuling-Wang/chile-soil-bacteria",
    accession: amplicons,
  },
  archaea: {
    title: { zh: "土壤古菌", en: "Soil archaea" },
    figureGuide: "https://github.com/Xiuling-Wang/chile-soil-archaea/tree/ca60dfaa7b28dd70a98e46f73bb709c9e1163619/journal_figures",
    code: "https://github.com/Xiuling-Wang/chile-soil-archaea",
    accession: amplicons,
  },
  metagenomics: {
    title: { zh: "土壤宏基因组", en: "Soil metagenomics" },
    figureGuide: "https://github.com/Xiuling-Wang/chile-soil-metagenomics/tree/39a5c526a52cd5c203a1252af4b3de91fbfffd52/study_inputs",
    code: "https://github.com/Xiuling-Wang/chile-soil-metagenomics",
    accession: "PRJEB123235",
  },
};

export const archiveDoi = "https://doi.org/10.5281/zenodo.23192642";

export const selectedWork = [
  {
    id: "rhizosphere",
    title: { zh: "新疆野生阿魏的根际真菌", en: "Rhizosphere fungi of wild Ferula species" },
    illustration: {
      src: "/ferula.webp",
      alt: {
        zh: "野生阿魏及其根际土壤的局部放大，菌丝分布在根旁土粒之间。",
        en: "Wild Ferula and an enlarged view of fungal hyphae among soil particles next to a root.",
      },
      soil: { zh: "根际土壤", en: "Rhizosphere soil" },
      depths: "3 · 20 · 40 cm",
    },
    summary: {
      zh: "在新疆北部，四种阿魏及其各自原生样地的差异解释了根际真菌群落组成变异的 36.9%，同一植株下的土层差异解释了 6.1%。",
      en: "Across four wild Ferula species in northern Xinjiang, species–site combinations explained 36.9% of the variation in rhizosphere fungal community composition. Soil depth within individual plants explained 6.1%.",
    },
    contribution: {
      zh: "独立一作、共同通讯。参与研究构思，负责数据分析、制图与初稿写作。",
      en: "As sole first author and co-corresponding author, I co-designed the study, analysed the data, prepared the figures and wrote the first draft.",
    },
    methods: { zh: "ITS1 · 群落生态学 · R", en: "ITS1 · Community ecology · R" },
    paper: "https://doi.org/10.1016/j.rhisph.2026.101421",
    journal: "Rhizosphere (2026)",
    companionPaper: "https://doi.org/10.1038/s41598-018-22802-y",
    companionLabel: {
      zh: "根际细菌 · Scientific Reports (2018)",
      en: "Rhizosphere bacteria · Scientific Reports (2018)",
    },
    code: "https://github.com/Xiuling-Wang/Rhizosphere-fungal-communities-of-four-Ferula-species-in-their-native-habitats-in-northern-Xinjiang",
    data: "https://ngdc.cncb.ac.cn/gsa/browse/CRA015212",
    accession: "CRA015212",
  },
  {
    id: "soil-dna-fractions",
    title: { zh: "金银花田不同土层的微生物群落", en: "Soil DNA fractions in a Lonicera japonica field" },
    illustration: {
      src: "/honeysuckle.webp",
      alt: {
        zh: "金银花田的非根际土壤，局部放大显示土粒之间的细菌和真菌菌丝。",
        en: "Bulk soil in a Japanese honeysuckle field, with bacteria and fungal hyphae shown in close-up.",
      },
      soil: { zh: "非根际土壤", en: "Bulk soil" },
      depths: "0–3 · 5–7 · 12–15 cm",
    },
    summary: {
      zh: "在三个土层中，直接提取的总 DNA 与胞内 DNA 富集组分所反映的细菌群落组成均有明显差异。相比之下，两种组分间的真菌群落差异较小，真菌多样性的差异主要见于表层。",
      en: "Bacterial community profiles differed between directly extracted total DNA and an intracellular-DNA-enriched fraction at all three depths. Fungal profiles differed less, with differences in fungal diversity concentrated in topsoil.",
    },
    contribution: {
      zh: "独立通讯作者。提出研究构想，指导研究实施，参与结果解读和论文修订。",
      en: "As sole corresponding author, I conceived and supervised the study, helped interpret the results and revised the manuscript.",
    },
    methods: { zh: "非根际土壤 · 16S · ITS", en: "Bulk soil · 16S · ITS" },
    paper: "https://link.springer.com/article/10.1186/s12866-026-05436-3",
    journal: "BMC Microbiology (2026)",
    data: "https://www.ncbi.nlm.nih.gov/bioproject/PRJNA1404232/",
    accession: "PRJNA1404232",
  },
  {
    id: "metagenomics",
    title: { zh: "智利土壤微生物的资源利用潜力", en: "Microbial resource-use potential in Chilean soils" },
    illustration: {
      src: "/chile-metagenomics.webp",
      alt: {
        zh: "林地土粒、放大的微生物细胞和相邻基因示意图。",
        en: "Forest soil, a magnified microbial cell and a schematic gene neighbourhood.",
      },
      legend: { zh: ["目标基因", "相邻基因"], en: ["Gene of interest", "Neighbouring genes"] },
    },
    summary: {
      zh: "我分析了智利四个样地的 15 份土壤宏基因组。其中三个样地各有 3 份表土样品。在这 9 份样品中，样地差异解释了功能基因组成（KEGG Orthology，KO）变异的 50.6%。我还比较了重建基因组中固碳和摄磷基因的排列。",
      en: "I analysed 15 soil metagenomes from four sites in Chile. Three sites each contributed three topsoil samples. Across these nine samples, site explained 50.6% of the variation in KEGG Orthology (KO) profiles. I also examined how genes for carbon fixation and phosphate uptake were arranged in reconstructed genomes.",
    },
    contribution: {
      zh: "独立一作、独立通讯。负责下游数据分析、统计、生态解释与论文写作；上游生物信息分析由合作者完成。",
      en: "As sole first and sole corresponding author, I led the downstream analysis, statistics, ecological interpretation and writing. Collaborators conducted the upstream bioinformatics.",
    },
    methods: { zh: "宏基因组 · 功能基因 · R", en: "Metagenomics · Functional genes · R" },
  },
] as const;
