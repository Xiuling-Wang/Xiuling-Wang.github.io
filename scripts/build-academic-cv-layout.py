"""Typeset the bilingual academic CV in a restrained 3-page academic layout
using shared publications and resource links.
Run scripts/build-academic-cv.py on macOS with ReportLab and Node.js 24.
"""
import json, re, subprocess
from html import escape
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfdoc import PDFString
from reportlab.lib.colors import HexColor as col
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'content/publications.json').is_file())
OUT = ROOT/'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
META = json.loads((ROOT/'content/site-meta.json').read_text())
DATE = META['cvVersion']
SITE = META['siteUrl']
DATA = json.loads((ROOT/'content/publications.json').read_text())
PUBS = [p for p in DATA if not p.get('statusEn')]
IN_PRESS = [p for p in DATA if p.get('statusEn') == 'In press']
REVIEWED = IN_PRESS + PUBS
MS = [p for p in DATA if p.get('statusEn') and p['statusEn'] != 'In press']
LEAD = sum(bool(re.search(r'\b(first|corresponding) author\b', p['roleEn'], re.I)) for p in REVIEWED)
FIRST = sum(bool(re.search(r'\bfirst author\b', p['roleEn'], re.I)) for p in REVIEWED)
SHARED_FIRST = sum('co-first author' in p['roleEn'].lower() for p in REVIEWED)

def node(expr, *opts):
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', expr, *opts], cwd=ROOT))

LINKS = node("""import {chileStudies,archiveDoi,selectedWork} from './content/selected-work.ts';
console.log(JSON.stringify({...chileStudies,archive:archiveDoi,work:selectedWork}))""")
ORCID = '0000-0002-8006-7162'
EMAIL = 'wang.xiuling@outlook.com'
SCHOLAR = 'https://scholar.google.com/citations?user=aKF3abwAAAAJ&hl=en'
GITHUB = 'https://github.com/Xiuling-Wang'

# Neutral charcoal palette with one restrained deep-forest accent for links/key roles.
W, H = A4
L = 42
R = W - L
A = R - L
INK = '#1A201D'
BODY = '#262C29'
MUTED = '#545E5A'
ACCENT = '#1F4A40'
RULE = '#CCD2CE'
RULE_STRONG = '#1A201D'

for face, fn, index in [
    ('Book', 'Supplemental/Iowan Old Style', 0), ('BookB', 'Supplemental/Iowan Old Style', 1),
    ('BookI', 'Supplemental/Iowan Old Style', 2), ('BookBI', 'Supplemental/Iowan Old Style', 3),
    ('Sans', 'Avenir Next', 7), ('SansB', 'Avenir Next', 2),
    ('SansI', 'Avenir Next', 4), ('SansBI', 'Avenir Next', 3),
    ('Song', 'Supplemental/Songti', 6), ('SongB', 'Supplemental/Songti', 1),
    ('CN', 'STHeiti Light', 1), ('CNB', 'STHeiti Medium', 1)]:
    pdfmetrics.registerFont(TTFont(face, '/System/Library/Fonts/' + fn + '.ttc', subfontIndex=index))
for family in ['Book', 'Sans']:
    pdfmetrics.registerFontFamily(family, normal=family, bold=family+'B', italic=family+'I', boldItalic=family+'BI')
    pdfmetrics.registerFontFamily(family+'B', normal=family+'B', bold=family+'B', italic=family+'BI', boldItalic=family+'BI')

CJK = re.compile(r'[\u2e80-\ua4cf\uf900-\ufaff\ufe10-\ufe6f\uff00-\uffef]+')

def clean(s):
    return re.sub('[\u2010-\u2014]', '-', s)

def article_title(s):
    return re.sub(
        r'\b(Pseudomonas araucana|Lonicera japonica|Hypsizygus marmoreus|Volvariella volvacea|Ferula)\b',
        r'<i>\1</i>',
        escape(clean(s)),
    )

def author_line(lst):
    def name(a):
        full = escape(a).replace(' ', '&#160;')
        return '<b>' + full + '</b>' if a in ['Xiuling Wang', 'Xiu-Ling Wang'] else full
    return ', '.join(name(a) for a in lst)

def cv_role(p, zh):
    # Drop redundant "sole" / "独立" qualifiers while keeping co-first / co-corresponding distinct.
    if zh:
        mapping = {
            '独立一作 · 共同通讯': '第一作者 · 共同通讯',
            '独立一作 · 独立通讯': '第一作者 · 通讯作者',
            '独立通讯': '通讯作者',
            '共同通讯': '共同通讯',
            '独立一作': '第一作者',
            '共同一作': '共同第一作者',
            '二作': '第二作者',
        }
        return mapping.get(p['roleZh'], p['roleZh'])
    role = re.sub(r'\b[Ss]ole\s+', '', p['roleEn'])
    return role[0].upper() + role[1:]

def make(zh):
    def t(a, b):
        return a if zh else b

    lang = t('ZH', 'EN')
    site = SITE + t('', 'en/')
    fn = OUT / f'Xiuling_Wang_CV_{lang}_{DATE}.pdf'
    c = canvas.Canvas(str(fn), pagesize=A4, pageCompression=1)
    c.setTitle(t('王秀玲 | 微生物生态与微生物组研究 | 学术简历', 'Xiuling Wang | Microbial Ecology | Curriculum Vitae'))
    c.setAuthor('Xiuling Wang')
    c.setSubject('Academic CV | ' + DATE)
    c._doc.Catalog.Lang = PDFString(t('zh-CN', 'en-GB'))

    def rule(y, x=L, right=R, color=RULE, wt=0.5):
        c.setStrokeColor(col(color))
        c.setLineWidth(wt)
        c.line(x, H - y, right, H - y)

    def runs(s, f):
        return [
            (frag, ('SongB' if f in ['BookB', 'BookBI'] else 'Song' if f.startswith('Book') else 'CNB' if f == 'SansB' else 'CN') if CJK.search(frag) else f)
            for frag in re.split('(' + CJK.pattern + ')', clean(s)) if frag
        ]

    def tw(s, f, z):
        return sum(pdfmetrics.stringWidth(txt, face, z) for txt, face in runs(s, f))

    def line(s, x, y, z=10, f='Sans', color=BODY, right=False, link=None):
        w = tw(s, f, z)
        if right:
            x -= w
        assert x >= L - 1 and x + w <= R + 1, (lang, s, x, x + w)
        if link:
            c.linkURL(link, (x, H - y - z * 0.32, x + w, H - y + z * 0.92), relative=0, thickness=0)
        c.setFillColor(col(color))
        for piece, face in runs(s, f):
            c.setFont(face, z)
            c.drawString(x, H - y, piece)
            x += pdfmetrics.stringWidth(piece, face, z)
        return x

    def para(s, x, y, w=A, z=10.0, ld=13.8, f='Sans', color=BODY, draw=True, link=None):
        s = clean(s)
        markup = CJK.sub(lambda m: '<font name="CN">' + m[0] + '</font>', s)
        st = ParagraphStyle(
            'body', fontName=f, fontSize=z, leading=ld, textColor=col(color),
            wordWrap='CJK' if CJK.search(s) else None,
            splitLongWords=False, allowWidows=0, allowOrphans=0,
        )
        p = Paragraph(markup, st)
        _, h = p.wrap(w, 1000)
        if draw:
            for item in p.blPara.lines:
                slack = item[0] if isinstance(item, tuple) else item.extraSpace
                assert slack >= -0.15, ('OVERFLOW', lang, c.getPageNumber(), round(slack, 1), s[:60])
            p.drawOn(c, x, H - y - h)
            if link:
                c.linkURL(link, (x, H - y - h, x + w, H - y), relative=0, thickness=0)
        return y + h

    def section(label, y, z=12.6):
        line(label, L, y, z, 'BookB', INK)
        rule(y + 5.5, L, R, RULE_STRONG, 0.7)

    def startpage(i, title):
        c.bookmarkPage('page' + str(i))
        c.addOutlineEntry(title, 'page' + str(i))

    def header(i, title):
        startpage(i, title)
        line(t('王秀玲  ·  学术简历', 'Xiuling Wang  ·  Curriculum Vitae'), L, 40, 8.6, 'Sans', MUTED, link=site)
        line(DATE.replace('-', '.'), R, 40, 8.4, 'Sans', MUTED, right=True)
        rule(48, L, R, RULE, 0.45)
        line(title, L, 80, t(20, 21), 'BookB', INK)
        rule(88, L, R, RULE_STRONG, 0.85)

    def endpage(i):
        rule(798, L, R, RULE, 0.45)
        line(t('王秀玲  /  Xiuling Wang', 'Xiuling Wang'), L, 814, 8.5, 'Sans', MUTED, link=site)
        line(t('学术简历', 'Curriculum Vitae') + '  ·  ' + DATE.replace('-', '.'), W / 2 - tw(t('学术简历', 'Curriculum Vitae') + '  ·  ' + DATE.replace('-', '.'), 'Sans', 8.2) / 2, 814, 8.2, 'Sans', MUTED)
        line(f'{i} / 3', R, 814, 8.5, 'Sans', MUTED, right=True)
        c.showPage()

    def linkrow(items, x, y, z=9.0, sep='   ·   ', sep_color='#9AA39E', link_color=ACCENT):
        for idx, (label, url) in enumerate(items):
            if idx:
                x = line(sep, x, y, z, 'Sans', sep_color)
            x = line(label, x, y, z, 'Sans', link_color, link=url)
        return x

    # ---------------- Page 1 ----------------
    startpage(1, t('研究与经历', 'Research profile'))
    if zh:
        pw, ph = 78, 89
        px, py = R - pw, 36
        c.setStrokeColor(col(RULE))
        c.setLineWidth(0.55)
        c.saveState()
        clip = c.beginPath()
        clip.rect(px, H - py - ph, pw, ph)
        c.clipPath(clip, stroke=0, fill=0)
        scale = pw / 620
        c.drawImage(str(ROOT / 'assets/source/xiuling-mountains.jpg'), px - 508 * scale, H - py - (1800 - 858) * scale, 1350 * scale, 1800 * scale)
        c.restoreState()
        c.rect(px, H - py - ph, pw, ph, stroke=1, fill=0)

    end = line(t('王秀玲', 'Xiuling Wang'), L, 68, t(29, 31), 'BookB', INK)
    if zh:
        line('Xiuling Wang', end + 12, 68, 15.5, 'Book', MUTED)
    line(t('微生物生态与微生物组研究', 'Microbial Ecology & Microbiome Research'), L, 91, 11.2, 'Sans', MUTED)
    if zh:
        linkrow([
            (EMAIL, 'mailto:' + EMAIL),
            ('ORCID ' + ORCID, 'https://orcid.org/' + ORCID),
            ('Google Scholar', SCHOLAR),
            ('个人主页', site),
        ], L, 114, z=8.9, sep='  ·  ')
    else:
        linkrow([
            (EMAIL, 'mailto:' + EMAIL),
            ('ORCID ' + ORCID, 'https://orcid.org/' + ORCID),
            ('Google Scholar', SCHOLAR),
            ('GitHub', GITHUB),
            ('Website', site),
        ], L, 114, z=8.9, sep='  ·  ')
    rule(138, L, R, RULE_STRONG, 0.9)

    summary = t(
        f'已发表 {len(PUBS)} 篇，待刊 {len(IN_PRESS)} 篇；第一或通讯作者 {LEAD} 篇，其中第一作者 {FIRST} 篇（含共同第一作者 {SHARED_FIRST} 篇）。',
        f'{len(PUBS)} published, {len(IN_PRESS)} in press  ·  First or corresponding author on {LEAD} ({FIRST} first-author, {SHARED_FIRST} co-first).',
    )
    line(summary, L, 160, 9.8, 'Sans', BODY)
    rule(172, L, R, RULE, 0.45)

    section(t('代表研究与贡献', 'Selected Research Contributions'), 207)
    chile = next(p for p in PUBS if 'scitotenv' in p['href'])
    meta = next(p for p in MS if p['journal'] == 'Environmental Microbiome')
    highlights = [
        (t('智利干旱至湿润梯度上的土壤微生物', 'Soil microbes along Chile’s aridity gradient'),
         'Sci. Total Environ. 2024  /  Appl. Soil Ecol. ' + t('待刊', 'in press'), chile['href'],
         t('与胞外 DNA 相比，胞内 DNA 更清楚地反映了细菌群落随深度的变化。<br/>森林样地 40–60 cm 土层中，古菌占原核生物序列的比例在胞内为 1.4%，在胞外为 13.1%。<br/>两篇均为第一作者，负责分子实验和群落分析。',
           'Bacterial depth patterns were stronger in intracellular than extracellular DNA. In forest soil at 40–60 cm,<br/>archaea made up 1.4% of prokaryotic sequences in intracellular DNA and 13.1% in extracellular DNA.<br/>As first author on both papers, I conducted the molecular work and community analyses.')),
        (t('土壤微生物的资源利用潜力', 'Resource-use potential in Chilean soils'),
         'Environmental Microbiome  ·  ' + t(meta['statusZh'], meta['statusEn'].lower()), site + '#metagenomics',
         t('三个样地的 9 份表土样品中，样地差异解释了功能基因组成（KO）变异的 50.6%。<br/>我用 R 分析了 15 份宏基因组，比较功能基因及其携带者，主导生态解释和写作。<br/>合作者处理原始序列并重建基因组。',
           'Across nine topsoil samples from three sites, site explained 50.6% of the variation in KEGG Orthology profiles. I analysed 15 metagenomes in R, interpreted the results and led the writing. Collaborators processed the reads and reconstructed the genomes.')),
        (t('新疆野生阿魏根际真菌', 'Rhizosphere fungi in northern Xinjiang'),
         'Rhizosphere  ·  2026', LINKS['work'][0]['paper'],
         t('四种阿魏及其原生样地的组合解释了根际真菌群落组成变异的 36.9%，同一植株下的土层差异解释了 6.1%。<br/>作为第一作者、共同通讯作者，参与研究设计，负责数据分析、制图和初稿写作。',
           'Across four wild <i>Ferula</i> species, species and site together explained 36.9% of the variation in fungal community composition, compared with 6.1% for soil depth within plants. I co-designed the study, analysed the data, prepared the figures and wrote the first draft.')),
        (t('金银花田土壤中的细菌与真菌', 'Soil DNA fractions in a honeysuckle field'),
         'BMC Microbiology  ·  2026', LINKS['work'][1]['paper'],
         t('三个土层中，总 DNA 与胞内 DNA 富集组分反映的细菌群落组成均有差异，真菌群落差异较小。<br/>作为通讯作者，提出研究构想、指导研究实施，参与结果解读和论文修订。',
           'Bacterial profiles differed between total DNA and the intracellular-DNA-enriched fraction at all three depths. Fungal profiles differed less. As corresponding author, I conceived and supervised the study, helped interpret the results and revised the manuscript.')),
    ]
    hy = 236
    for i, (title, cite, url, body) in enumerate(highlights):
        line(f'0{i+1}', L, hy, 9.2, 'Sans', MUTED)
        x_end = line(title, L + 22, hy, 11.1, 'BookB', INK, link=url)
        assert x_end + 8 + tw(cite, 'Sans', 8.7) < R, (title, x_end)
        if i == 0:
            paper, second = cite.split('  /  ')
            edge = R - tw(second, 'Sans', 8.7)
            line(paper + '  /  ', edge, hy, 8.7, 'Sans', MUTED, True, url)
            line(second, R, hy, 8.7, 'Sans', ACCENT, True, site + '#archaea')
        else:
            line(cite, R, hy, 8.7, 'Sans', MUTED, True, url)
        end_y = para(body, L + 22, hy + 7, A - 22, 9.65, 13.6)
        hy = end_y + (20 if i < len(highlights) - 1 else 0)
    assert hy <= 515, ('highlights overflow', lang, hy)

    cw = (A - 36) / 2
    x2 = R - cw

    def pair(x, heading, items):
        line(heading, x, 540, 12.6, 'BookB', INK)
        rule(545.5, x, x + cw, RULE_STRONG, 0.7)
        for y_pos, (date, title, des) in zip([570, 666, 728], items):
            line(date, x, y_pos, 8.6, 'Sans', MUTED)
            yy = para(title, x, y_pos + 4.5, cw, 9.75, 13.0, 'SansB', INK)
            if des:
                yy = para(des, x, yy + 2, cw, 9.25, 12.5, 'Sans', MUTED)
            assert yy < {570: 658, 666: 720, 728: 788}[y_pos], (title, yy)

    pair(L, t('教育背景', 'Education'), [
        (t('注册时间：2019 年至 2025 年 3 月', 'Enrolment: 2019 to March 2025'),
         t('微生物学博士研究 · 波茨坦大学', 'Doctoral research in Microbiology'),
         t('理学院生物化学与生物学研究所<br/>拟获学位：Dr. rer. nat.，博士论文全稿已交导师审阅。',
           'University of Potsdam, Faculty of Science<br/>Institute of Biochemistry and Biology<br/>Degree sought: Dr. rer. nat.<br/>Full draft under supervisor review.')),
        ('2016 - 2019', t('生态学硕士', 'MSc in Ecology'), t('石河子大学', 'Shihezi University')),
        ('2011 - 2015', t('地理科学理学学士', 'BSc in Geographical Sciences'), t('郑州师范学院', 'Zhengzhou Normal University')),
    ])
    pair(x2, t('研究经历', 'Research Experience'), [
        (t('2025 年 1 月至今', 'January 2025 to present'), t('博士论文与合作研究 · 中国', 'Dissertation and collaborative research'),
         t('整合学位论文，开展合作项目的数据分析与论文修订。', 'China · Integrating thesis chapters, analysing data and revising collaborative manuscripts.')),
        (t('2019 年至 2024 年 12 月', '2019 to December 2024'),
         t('博士研究与科研驻留 · 德国波茨坦', 'Doctoral research stay in Potsdam'),
         t('德国亥姆霍兹地学研究中心（GFZ）', 'GFZ German Research Centre for Geosciences')),
        ('2018 - 2019', t('科研实习', 'Research intern'), t('上海市农业科学院食用菌研究所', 'Institute of Edible Fungi, Shanghai Academy of Agricultural Sciences')),
    ])
    endpage(1)

    # ---------------- Page 2 ----------------
    header(2, t('已发表及待刊论文', 'Published and In-Press Articles'))

    def reference(p, y, draw):
        x = L + 54
        w = R - x
        title = (
            article_title(p['title'])
            .replace('rhizosphere of four <i>Ferula</i> species', 'rhizosphere of<br/>four <i>Ferula</i> species')
            .replace('habitats in northern Xinjiang', 'habitats<br/>in northern Xinjiang')
        )
        in_press = p.get('statusEn') == 'In press'
        end_y = para(title, x, y, w, 11.2, 14.2, 'BookB', INK, draw, None if in_press else p['href'])
        end_y = para(author_line(p['authors']), x, end_y + 3.5, w, 9.1, 12.1, 'Sans', MUTED, draw)
        if in_press:
            citation = '<i>' + escape(p['journal']) + '</i> ' + p['articleNumber'] + ' · DOI ' + p['doi']
        else:
            journal, vol, article = p['journal'].split(' · ')
            citation = '<i>' + escape(journal) + '</i> ' + vol + ', ' + article
        role = cv_role(p, zh)
        label = citation + '  ·  <font color="' + ACCENT + '"><b>' + escape(role) + '</b></font>'
        end_y = para(label, x, end_y + 2.5, w, 9.0, 12.0, 'Sans', BODY, draw, site + '#archaea' if in_press else None)
        if draw:
            line(p['status' + t('Zh', 'En')] if in_press else p['yearEn'], L, y + 11, 10.2 if in_press else 13.0, 'SansB' if in_press else 'Book', ACCENT if in_press else INK)
            jcr = re.search(r'JCR (\d+)', p['metricEn'])[1]
            q = re.search(r'\bQ[1-4]\b', p['metricEn'])[0]
            line('JCR ' + jcr, L, y + 26, 7.9, 'Sans', MUTED)
            line(q + ('*' if 'PUBLICATION YEAR' in p['metricEn'] else ''), L, y + 38, 8.9, 'SansB', MUTED)
        return end_y

    heights = [reference(p, 0, False) for p in REVIEWED]
    gap = (758 - 110 - sum(heights)) / (len(REVIEWED) - 1)
    assert gap > 12, (gap, heights)
    y = 110
    for i, p in enumerate(REVIEWED):
        if i:
            rule(y - gap / 2, L, R, RULE, 0.45)
        y = reference(p, y, True) + gap
    line(
        t('* Science of the Total Environment 使用发表年度的 JCR 分区。', '* The quartile for Science of the Total Environment is from the publication year.'),
        L, 779, 8.5, 'Sans', MUTED,
    )
    endpage(2)

    # ---------------- Page 3 ----------------
    header(3, t('进行中的稿件', 'Manuscripts in Progress'))
    y = 109
    for i, p in enumerate(MS):
        line(f'0{i+1}', L, y + 10, 9.5, 'Sans', MUTED)
        x = L + 22
        w = R - x
        y = para(article_title(p['title']), x, y, w, 10.9, 13.5, 'BookB', INK)
        y = para(author_line(p['authors']), x, y + 3, w, 9.0, 12.0, 'Sans', MUTED)
        status = p['status' + t('Zh', 'En')]
        if p['statusEn'] == 'In preparation':
            status += t(' · 拟投', ' · Target journal')
        role = cv_role(p, zh)
        label = '<font color="' + ACCENT + '"><b>' + escape(status) + '</b></font>  ·  <i>' + escape(p['journal']) + '</i>  ·  ' + escape(role)
        y = para(label, x, y + 3, w, 9.0, 12.0, 'Sans', BODY) + 14
    assert y <= 345, ('manuscripts', y)

    y += 12
    section(t('研究技能', 'Research Skills'), y)
    y += 16

    def table(data, split, y_start, z=9.65, ld=13.4, gap_y=8):
        cur = y_start
        for label, detail in data:
            assert tw(label, 'SansB', z) < split - 6, label
            line(label, L, cur + z, z, 'SansB', INK)
            cur = para(detail, L + split, cur, A - split, z, ld) + gap_y
        return cur

    y = table([
        (t('统计与编程', 'Statistics & R'),
         t('自 2021 年起使用 R，以 tidyverse 和 ggplot2 整理数据与制图，<br/>开展多变量统计、群落与网络分析。',
           'R since 2021: data management and plotting with tidyverse and ggplot2; multivariate statistics, community and network analysis.')),
        (t('分子实验', 'Molecular methods'),
         t('针对低生物量土样调整 DNA 提取流程，分离胞内与胞外 DNA，<br/>开展 PCR、qPCR 和文库制备。',
           'Adapted DNA extraction for low-biomass soils. Separated intracellular and extracellular DNA and performed PCR, qPCR and library preparation.')),
        (t('测序数据', 'Sequence analysis'),
         t('用 DADA2 处理 ITS1 原始读段，分析 16S 和 ITS 扩增子数据，<br/>开展宏基因组分类与功能的下游分析。',
           'DADA2 for raw ITS1 reads, 16S and ITS metabarcoding, and downstream taxonomic and functional analysis of metagenomes.')),
        (t('可复现研究', 'Reproducibility'),
         t('维护可复现的数据分析与绘图流程，使用 AI 辅助编程和调试。',
           'Reproducible R workflows and AI-assisted coding and debugging.')),
        (t('语言', 'Languages'),
         t('中文（母语）、英语（CET-6，科研交流）。',
           'Chinese (native), English (research communication).')),
    ], t(96, 120), y)

    y += 18
    section(t('开放科研', 'Open Science'), y)
    y += 18
    line(
        t('公开代码、原始数据与补充材料  ·  EarthShape 个人参与：2019 年 10 月至 2024 年 12 月',
          'Public code, sequence data and supplements  ·  EarthShape involvement: October 2019 to December 2024'),
        L, y, 9.2, 'Sans', MUTED,
    )
    y += 22

    def urlrow(label, links, row_y):
        line(label, L, row_y, 9.4, 'SansB', INK)
        linkrow(links, L + t(96, 120), row_y, z=9.3, sep='   ·   ', sep_color='#9AA39E', link_color=ACCENT)

    urlrow(t('分析代码', 'GitHub code'), [(label, LINKS[key]['code']) for label, key in zip(
        t(['土壤细菌', '土壤古菌', '土壤宏基因组'], ['Soil bacteria', 'Soil archaea', 'Soil metagenomics']),
        ['bacteria', 'archaea', 'metagenomics'],
    )], y)
    urlrow(t('原始数据', 'ENA data'), [(prefix + LINKS[key]['accession'], 'https://www.ebi.ac.uk/ena/browser/view/' + LINKS[key]['accession']) for prefix, key in [
        (t('细菌与古菌 · ', 'Amplicons · '), 'bacteria'),
        (t('宏基因组 · ', 'Metagenomes · '), 'metagenomics'),
    ]], y + 21)
    urlrow(t('附表与数据', 'Tables & data'), [('Zenodo  ·  ' + LINKS['archive'].split('doi.org/')[-1], LINKS['archive'])], y + 42)
    urlrow(t('论文图源', 'Figure sources'), [
        (t('古菌绘图代码', 'Archaeal figure scripts'), LINKS['archaea']['figureGuide']),
        (t('宏基因组绘图数据与代码', 'Metagenomic data and code'), LINKS['metagenomics']['figureGuide']),
    ], y + 63)
    urlrow(t('阿魏根际真菌', 'Ferula rhizosphere'), [
        (t('分析与绘图代码', 'GitHub R scripts'), LINKS['work'][0]['code']),
        (t('原始数据 · CRA015212', 'GSA · CRA015212'), LINKS['work'][0]['data']),
    ], y + 84)

    y += 112
    section(t('博士研究指导', 'Doctoral Advisers'), y)
    y = table([
        (t('导师', 'Supervisor'), 'Dirk Wagner · GFZ / University of Potsdam'),
        (t('第二导师', 'Second supervisor'), 'Thomas Friedl · University of Göttingen'),
        (t('研究指导', 'Research mentor'), t('Lars Ganzert · 莱布尼茨淡水生态与内陆渔业研究所（IGB）', 'Lars Ganzert · Leibniz Institute of Freshwater Ecology and Inland Fisheries (IGB)')),
    ], t(96, 120), y + 16, 9.4, 12.6, 6)

    y += 28
    rule(y, L, R, RULE, 0.55)
    line(t('联系方式与学术主页', 'Contact & Profiles'), L, y + 20, 9.4, 'SansB', INK)
    linkrow([
        (site.removeprefix('https://'), site),
        (EMAIL, 'mailto:' + EMAIL),
        ('ORCID', 'https://orcid.org/' + ORCID),
        ('Google Scholar', SCHOLAR),
        ('GitHub', GITHUB),
    ], L, y + 38, z=9.2, sep='   ·   ', sep_color='#9AA39E', link_color=ACCENT)

    print(lang, 'page 3 bottom', round(y + 42, 1), 'publication spacing', round(gap, 2))
    assert y + 48 <= 785, (lang, 'page 3 overflow', y + 48)
    endpage(3)
    c.save()
    print(fn)

if __name__ == '__main__':
    make(False)
    make(True)
