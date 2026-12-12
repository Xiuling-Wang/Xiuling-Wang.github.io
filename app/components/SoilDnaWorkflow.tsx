import { ArrowUpRight, Link2 } from "lucide-react";

// The two colours travel with the material, not with a taxonomic group.
const cell = "#176858";
const strand = "#ad5020";

function SoilSample({ zh }: { zh: boolean }) {
  return (
    <svg viewBox="0 0 150 160" fill="none" role="img"
      aria-label={zh ? "50 mL Falcon 锥形离心管中的土样，微生物位于土粒之间" : "Soil in a 50 mL Falcon conical tube, with microbes among the soil particles"}>
      <defs>
        <linearGradient id="tube-wall">
          <stop stopColor="#d5dee4" /><stop offset=".2" stopColor="#fff" />
          <stop offset=".72" stopColor="#f4f6f6" /><stop offset="1" stopColor="#c3cfd7" />
        </linearGradient>
        <linearGradient id="tube-cap">
          <stop stopColor="#194783" /><stop offset=".32" stopColor="#367dcc" />
          <stop offset="1" stopColor="#123e76" />
        </linearGradient>
        <pattern id="soil-grains" width="17" height="15" patternUnits="userSpaceOnUse">
          <rect width="17" height="15" fill="#bc8050" />
          <path d="M1 3l4-2 3 3-2 3-5-1zm7 8 3-3 5 1-2 5-5-1z" fill="#76422c" />
          <path d="M10 4l2-3 4 2-2 3zM1 12l3-3 3 3-3 2z" fill="#e8b478" />
          <circle cx="8" cy="8" r="1" fill="#f9d7a6" />
        </pattern>
      </defs>
      <ellipse cx="75" cy="153" rx="29" ry="3" fill="#84613a" opacity=".13" />
      <path d="M55 21h40v97q0 4-2 7l-15 25q-3 5-6 0l-15-25q-2-3-2-7Z"
        fill="url(#tube-wall)" stroke="#415c71" strokeWidth="2" />
      <path d="M58 85l4-4 5 1 5-4 8 2 4 4 5-1 3 3v32q0 3-2 6l-15 24-15-24q-2-3-2-6Z"
        fill="url(#soil-grains)" stroke="#925b38" strokeWidth="1" />
      <g fill={cell} stroke="#ffe4b2" strokeWidth="1">
        <rect x="61" y="89" width="11" height="5" rx="2.5" transform="rotate(-28 66 92)" />
        <rect x="76" y="102" width="10" height="5" rx="2.5" transform="rotate(28 81 104)" />
        <circle cx="81" cy="90" r="2.8" /><circle cx="66" cy="111" r="2.7" />
        <rect x="69" y="119" width="10" height="5" rx="2.5" transform="rotate(-25 74 121)" />
      </g>
      <path d="M59 30v87l4 9" stroke="white" strokeWidth="2.8" strokeLinecap="round" opacity=".55" />
      <text x="75" y="40" fontSize="11" fontWeight="700" fill="#254a79" textAnchor="middle">50 mL</text>
      <path d="M92 47H81m11 8h-6m6 8H81m11 8h-6m6 8H81m11 8h-5m5 8h-9m9 8h-5m5 8h-9"
        stroke="#254a79" strokeWidth="1.6" />
      <rect x="51" y="5" width="48" height="19" rx="3" fill="url(#tube-cap)" stroke="#143d72" strokeWidth="2" />
      <path d="M55 8h40M56 11v10m5-10v10m5-10v10m5-10v10m5-10v10m5-10v10m5-10v10m5-10v10m5-10v10"
        stroke="#98c8f4" opacity=".65" strokeWidth="1.5" />
    </svg>
  );
}

function Membrane() {
  return (
    <svg viewBox="0 0 150 160" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="filter-water">
          <stop stopColor="#afced4" /><stop offset=".3" stopColor="#ecf7f5" />
          <stop offset=".7" stopColor="#d0e8e9" /><stop offset="1" stopColor="#94bfc4" />
        </linearGradient>
        <pattern id="membrane-pores" width="11" height="7" patternUnits="userSpaceOnUse">
          <ellipse cx="4" cy="4" rx="2.1" ry="1.15" fill="#426766" />
        </pattern>
      </defs>
      <ellipse cx="75" cy="147" rx="50" ry="4" fill="#84613a" opacity=".12" />
      <g stroke="#345953" strokeWidth="2">
        <path d="M20 39h110v55a55 13 0 0 1-110 0Z" fill="url(#filter-water)" />
        <ellipse cx="75" cy="39" rx="55" ry="13" fill="#e7f6f4" />
        <path d="M14 94h122v9a61 14 0 0 1-122 0Z" fill="#a4bfc1" />
        <ellipse cx="75" cy="94" rx="61" ry="14" fill="#fffaf1" />
      </g>
      <ellipse cx="75" cy="94" rx="54" ry="11" fill="url(#membrane-pores)" />
      <path d="M30 45v37" stroke="#fff" opacity=".7" strokeWidth="5" />
      <g fill={cell} stroke="#094b42" strokeWidth="1">
        <rect x="37" y="72" width="20" height="9" rx="4.5" transform="rotate(-23 47 76)" />
        <rect x="59" y="77" width="18" height="9" rx="4.5" transform="rotate(17 68 81)" />
        <rect x="91" y="68" width="21" height="10" rx="5" transform="rotate(-19 101 73)" />
        <circle cx="82" cy="66" r="5.2" /><circle cx="114" cy="83" r="4" />
      </g>
      <g stroke={strand} strokeWidth="2.5" strokeLinecap="round">
        <path d="M45 60q5-6 9-2t9-2m23-1q3 6 9 3t10 2" />
        <path d="M47 119c12 7-10 9 1 17m23-14c-11 5 9 8 0 17m25-20c11 6-10 9 1 16" />
      </g>
    </svg>
  );
}

function DnaPool({ inside }: { inside: boolean }) {
  if (inside) return (
    <svg viewBox="0 0 112 100" fill="none" aria-hidden="true" strokeLinecap="round">
      <g transform="rotate(-30 56 50)">
        <rect x="8" y="22" width="96" height="56" rx="28" fill="#a5d7bd" stroke={cell} strokeWidth="2" />
        <rect x="13" y="27" width="86" height="46" rx="23" fill="#def3dc" stroke="#519f87" strokeWidth="1.6" />
        <path d="M25 48c-1-12 12-16 21-8s2 24-5 17 13-20 19-12-6 18 3 19 17-9 12-18-10-1-3 4 17-4 9-10"
          stroke="#155848" strokeWidth="3.2" />
        <path d="M25 56h.1M30 61h.1M54 36h.1M33 48h.1M64 39h.1M51 64h.1M81 58h.1M88 52h.1"
          stroke="#6ba483" strokeWidth="4.5" />
      </g>
    </svg>
  );
  return (
    <svg viewBox="0 0 112 100" fill="none" aria-hidden="true" strokeLinecap="round">
      <g transform="rotate(-32 56 50)">
        <path d="M9 39v22m6-18v14m12-14v14m6-18v22m6-22v22m6-18v14m12-14v14m6-18v22m6-22v22m6-18v14m12-14v14m6-18v22m6-22v22"
          stroke="#cc8950" strokeWidth="2.5" />
        <path d="M6 38c15 0 15 24 30 24s15-24 30-24 15 24 30 24l9-3" stroke={strand} strokeWidth="4.5" />
        <path d="M6 62c15 0 15-24 30-24s15 24 30 24 15-24 30-24l9 3" stroke="#de8834" strokeWidth="4.5" />
      </g>
      <path d="M10 42q10 1 11-8t10-9m47 51q0-9 10-9t11-9" stroke={strand} strokeWidth="3.2" />
    </svg>
  );
}

function SequencingPaths() {
  return (
    <div className="dna-paths" aria-hidden="true">
      <i className="intra-shotgun" />
      <i className="intra-amplicon" />
      <i className="extra-amplicon" />
    </div>
  );
}

export default function SoilDnaWorkflow({ locale }: { locale: "zh" | "en" }) {
  const zh = locale === "zh";
  return (
    <figure className="dna-method" id="dna-pools">
      <figcaption>
        <a href="#dna-pools">
          {zh ? "同一份土样，两类 DNA" : "One soil sample, two DNA pools"}
          <Link2 size={19} aria-hidden="true" />
        </a>
      </figcaption>
      <div className="dna-flow">
        <div className="dna-start">
          <div><SoilSample zh={zh} /><span>{zh ? "土壤样品" : "Soil sample"}</span></div>
          <div className="dna-wash">{zh ? "洗脱" : "Elution"}</div>
          <div><Membrane /><span>{zh ? "0.22 μm 过滤" : "0.22 μm filter"}</span></div>
        </div>
        <div className="dna-lines dna-split" aria-hidden="true"><i /><i /></div>
        <div className="dna-pools">
          <div className="dna-pool">
            <DnaPool inside />
            <div>
              <strong>iDNA</strong>
              <b>{zh ? "胞内 DNA" : "Intracellular DNA"}</b>
              <span>{zh ? "来自滤膜截留的细胞" : "From cells retained on the filter"}</span>
            </div>
          </div>
          <div className="dna-pool">
            <DnaPool inside={false} />
            <div>
              <strong>eDNA</strong>
              <b>{zh ? "胞外 DNA" : "Extracellular DNA"}</b>
              <span>{zh ? "来自滤液" : "From the filtrate"}</span>
            </div>
          </div>
        </div>
        <SequencingPaths />
        <div className="dna-outputs">
          <div className="dna-reads dna-shotgun">
            <svg viewBox="0 0 100 32" aria-hidden="true" fill="none" strokeLinecap="round" strokeWidth="4">
              <path d="M7 5h22m10 0h13m7 0h28M15 16h25m7 0h22m7 0h18M6 27h15m7 0h28m8 0h14" stroke={cell} />
            </svg>
            <strong>{zh ? "宏基因组测序" : "Shotgun metagenomic sequencing"}</strong>
            <span>{zh ? "部分 iDNA 样品" : "A subset of iDNA samples"}</span>
            <a href="#metagenomics">{zh ? "资源利用潜力" : "Resource-use potential"}<ArrowUpRight aria-hidden="true" /></a>
          </div>
          <div className="dna-reads dna-amplicon">
            <svg viewBox="0 0 100 32" aria-hidden="true" fill="none" strokeLinecap="round" strokeWidth="4">
              <path d="M10 4h80M10 12h80" stroke={cell} />
              <path d="M10 20h80M10 28h80" stroke={strand} />
            </svg>
            <strong>{zh ? <>16S rRNA 基因<wbr />扩增子测序</> : "16S rRNA gene amplicon sequencing"}</strong>
            <span>{zh ? "iDNA 与 eDNA 分别分析" : "iDNA and eDNA analysed separately"}</span>
            <div>
              <a href="#earthshape">{zh ? "细菌" : "Bacteria"}<ArrowUpRight aria-hidden="true" /></a>
              <a href="#archaea">{zh ? "古菌" : "Archaea"}<ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
