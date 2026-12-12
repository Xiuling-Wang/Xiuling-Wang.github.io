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
    code: "https://github.com/Xiuling-Wang/chile-soil-archaea",
    accession: amplicons,
  },
  metagenomics: {
    title: { zh: "土壤宏基因组", en: "Soil metagenomics" },
    code: "https://github.com/Xiuling-Wang/chile-soil-metagenomics",
    accession: "PRJEB123235",
  },
};

export const archiveDoi = "https://doi.org/10.5281/zenodo.23192642";

export const selectedWork = [
  {
    id: "rhizosphere",
    title: { zh: "新疆野生阿魏的根际真菌", en: "Rhizosphere fungi of wild Ferula species" },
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
  },
  {
    id: "soil-dna-fractions",
    title: { zh: "金银花田不同土层的微生物群落", en: "Soil DNA fractions in a Lonicera japonica field" },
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
  },
  {
    id: "metagenomics",
    title: { zh: "智利土壤微生物的资源利用潜力", en: "Microbial resource-use potential in Chilean soils" },
    summary: {
      zh: "沿智利海岸山脉的气候梯度，微生物的资源利用潜力如何随地点和土层变化？我比较了不同土样的功能基因组成，并分析了部分基因在基因组中的邻近区域。",
      en: "How does the genetic potential for microbial resource use vary across sites and soil depths along the Chilean Coastal Cordillera? I compared functional gene profiles and examined the genomic context of selected genes.",
    },
    contribution: {
      zh: "独立一作、独立通讯。负责下游数据分析、统计、生态解释与论文写作；上游生物信息分析由合作者完成。",
      en: "As sole first and sole corresponding author, I led the downstream analysis, statistics, ecological interpretation and writing. Collaborators conducted the upstream bioinformatics.",
    },
    methods: { zh: "宏基因组 · 功能基因 · R", en: "Metagenomics · Functional genes · R" },
  },
] as const;
