"""Dated bilingual CV sharing publication facts with the academic website."""
from pathlib import Path
from html import escape
import re
import json
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfdoc import PDFString
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.pagesizes import A4

SITE = Path(__file__).resolve().parents[1]
BASE = SITE
META = json.loads((BASE/'content/site-meta.json').read_text())
VERSION = META['cvVersion']
(SITE/'qa').mkdir(exist_ok=True)
OUT = BASE / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
W, H = A4
INK = '#193F46'
TEXT = '#24363B'
MUTED = '#51666B'
ACCENT = '#B65D3E'
LIGHT = '#ECF2F0'
fonts = Path('/System/Library/Fonts')
pdfmetrics.registerFont(TTFont('Body', str(fonts/'Supplemental/Arial.ttf')))
pdfmetrics.registerFont(TTFont('Strong', str(fonts/'Supplemental/Arial Bold.ttf')))
pdfmetrics.registerFont(TTFont('BodyItalic', str(fonts/'Supplemental/Arial Italic.ttf')))
pdfmetrics.registerFont(TTFont('StrongItalic', str(fonts/'Supplemental/Arial Bold Italic.ttf')))
pdfmetrics.registerFont(TTFont('Chinese', str(fonts/'Supplemental/Arial Unicode.ttf')))
pdfmetrics.registerFont(TTFont('ChineseBold', str(fonts/'STHeiti Medium.ttc'), subfontIndex=1))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Strong', italic='BodyItalic', boldItalic='StrongItalic')
pdfmetrics.registerFontFamily('Strong', normal='Strong', bold='Strong', italic='StrongItalic', boldItalic='StrongItalic')
pdfmetrics.registerFontFamily('Chinese', normal='Chinese', bold='ChineseBold', italic='Chinese', boldItalic='ChineseBold')
pubs = [dict(p, year=p['yearEn'], metric=p['metricEn'])
        for p in json.loads((BASE/'content/publications.json').read_text())]
published = [p for p in pubs if not p.get('statusZh')]
manuscripts = [p for p in pubs if p.get('statusZh')]
lead_count = sum(bool(re.search(r'\b(first|corresponding) author\b', p['roleEn'], re.I)) for p in published)
archaeal = next(p for p in manuscripts if p['journal'] == 'Applied Soil Ecology')
CJK = re.compile(r'([\u2e80-\ua4cf\uf900-\ufaff\ufe10-\ufe6f\uff00-\uffef]+)')
LAYOUT = []

def mixed_fonts(text, strong=False):
    """Keep Latin type identical in both languages; use SC glyphs for bold Chinese."""
    parts = re.split(r'(<[^>]+>)', text)
    bold_depth = 0
    for i, part in enumerate(parts):
        if part == '<b>':
            bold_depth += 1
        elif part == '</b>':
            bold_depth -= 1
        elif not part.startswith('<'):
            name = 'ChineseBold' if strong or bold_depth else 'Chinese'
            parts[i] = CJK.sub(lambda m: f'<font name="{name}">{m.group(0)}</font>', part)
    return ''.join(parts)

def typeset_title(title):
    text = escape(title).replace('–', '-').replace('—', '-')
    for taxon in ['Pseudomonas araucana', 'Lonicera japonica', 'Hypsizygus marmoreus', 'Volvariella volvacea', 'Ferula']:
        text = re.sub(r'\b'+re.escape(taxon)+r'\b', '<i>'+taxon+'</i>', text)
    return text

def author_line(authors):
    return ', '.join('<b>'+escape(name)+'</b>' if name in {'Xiuling Wang', 'Xiu-Ling Wang'}
                     else escape(name) for name in authors)

def build(zh):
    lang = 'ZH' if zh else 'EN'
    target = OUT/f'Xiuling_Wang_CV_{lang}_{VERSION}.pdf'
    c = canvas.Canvas(str(target), pagesize=A4)
    c.setTitle('Xiuling Wang | Microbial ecology and microbiome research')
    c.setAuthor('Xiuling Wang')
    c.setSubject(f'Academic CV | Updated {VERSION}')
    c._doc.Catalog.Lang = PDFString('zh-CN' if zh else 'en-GB')
    font, bold = 'Body', 'Strong'
    website_url = META['siteUrl'] + ('' if zh else 'en/')
    def t(cn,en): return cn if zh else en
    def rect(x,top,w,h,color):
        c.setFillColor(HexColor(color)); c.rect(x,H-top-h,w,h,stroke=0,fill=1)
    def p(text,x,top,w,size=9.3,leading=None,color=TEXT,strong=False):
        text = text.replace('–', '-').replace('—', '-')
        has_cjk = bool(CJK.search(re.sub(r'<[^>]+>', '', text)))
        st=ParagraphStyle('p',fontName=bold if strong else font,fontSize=size,leading=leading or size*1.42,
                          textColor=HexColor(color),wordWrap='CJK' if has_cjk else None)
        paragraph=Paragraph(mixed_fonts(text,strong),st)
        _,height=paragraph.wrap(w,1000)
        assert top+height < H-20, (lang,text[:60],top,height)
        paragraph.drawOn(c,x,H-top-height)
        LAYOUT.append(dict(language=lang,page=c.getPageNumber(),text=text,x=x,top=top,width=w,
                           bottom=top+height,size=size,leading=st.leading,strong=strong,color=color))
        return top+height
    def section(cn,en,x,top,w):
        rect(x,top+2,3,12,ACCENT)
        return p(t(cn,en),x+11,top,w-11,10.5,14,INK,True)+13
    def footer(page):
        rect(40,800,W-80,.5,'#CBD8D4')
        p('Xiuling Wang  /  '+VERSION.replace('-', '.'),40,810,300,7.4,10,MUTED)
        p(f'{page} / 3',W-67,810,30,7.4,10,MUTED)
    # Identity and genuine user photograph, framed inside the PDF without altering the source.
    rect(0,0,8,H,INK)
    p('MICROBES / ECOLOGY / DATA',40,33,365,8.2,11,ACCENT,True)
    p(t('王秀玲','XIULING WANG'),40,54,375,31,37,INK,True)
    p(t('Xiuling Wang  |  微生物生态与微生物组研究','Microbial ecology & microbiome research'),40,98,375,11,15,INK)
    p(t('连接低生物量实验、群落数据与生态解释。','Connecting low-biomass experiments, community data<br/>and ecological interpretation.'),40,124,372,10.4,15,TEXT)
    # Standing preference: photograph in Chinese CV only, never in English CV.
    if zh:
        photo=SITE/'assets/source/xiuling-mountains.jpg'
        px,pt,pw,ph=445,34,108,130
        scale=pw/500
        c.saveState()
        clip=c.beginPath(); clip.roundRect(px,H-pt-ph,pw,ph,5)
        c.clipPath(clip,stroke=0,fill=0)
        c.drawImage(str(photo),px-600*scale,H-pt-ph-(1800-1550)*scale,
                    width=1350*scale,height=1800*scale)
        c.restoreState()
    p('<a href="mailto:wang.xiuling@outlook.com">wang.xiuling@outlook.com</a>  |  '
      f'<a href="{website_url}">xiuling-wang.pages.dev</a>',40,162,393,8.2,11,MUTED)
    # Count each published paper once, even when it has multiple author roles.
    rect(40,182,W-80,53,LIGHT)
    metrics=[(str(len(published)),t('篇同行评议论文','peer-reviewed papers')),
             (str(lead_count),t('篇第一 / 共同第一或通讯作者','first / co-first or corresponding-author papers'))]
    for i,(value,label) in enumerate(metrics):
        x=52+i*240
        p(value,x,191,30,25,29,INK,True)
        p(label,x+35,200,210,8.1,11,INK)
    p(t('按论文去重计数；不含进行中的稿件。','Unique papers counted; manuscripts in progress excluded.'),40,240,510,7.4,10,MUTED)
    # Two reading levels: contributions on left; essential facts on right.
    left,lw,right,rw=40,285,351,204
    y=section('代表研究与贡献','SELECTED RESEARCH CONTRIBUTIONS',left,262,lw)
    projects=[
      ('01','沿气候梯度理解土壤微生物','Soil microbiomes across climate gradients',
       '依托德国-智利 EarthShape BIOSOILS，研究干旱至湿润梯度及土壤深度对细菌和古菌群落的影响；结合低生物量 DNA 提取与胞内 / 胞外 DNA 分离分析。',
       'Studied bacterial and archaeal communities across Chilean climate and depth gradients in EarthShape BIOSOILS, using low-biomass DNA extraction and intracellular/extracellular DNA separation.',
       '成果：Science of the Total Environment（2024）独立一作；古菌论文：'+escape(archaeal['statusZh'])+'。',
       'Science of the Total Environment (2024): sole first author. Archaeal paper: '+escape(archaeal['statusEn'])+'.'),
      ('02','把宏基因组数据转化为生态解释','From metagenomic profiles to ecological interpretation',
       '整合分类与功能基因数据，使用 R 分析气候-土壤条件、土壤深度与功能潜力的关联；负责下游分析、可视化、生态解释和论文写作，上游处理由合作者完成。',
       'Integrated taxonomic and functional-gene profiles in R to examine climate-soil and depth associations. Led downstream analysis, visualisation, ecological interpretation and writing; collaborators supplied upstream bioinformatics.',
       '成果：独立一作、独立通讯；已投稿 Environmental Microbiome。',
       'Environmental Microbiome: submitted; sole first and sole corresponding author.'),
      ('03','拓展至根际与食品微生物组','Rhizosphere and food-associated microbiomes',
       '将群落分析方法用于阿魏属植物根际、金银花田土壤 DNA 分级和食用菌表面微生物组研究，承担研究设计、统计分析、科研指导与论文修订。',
       'Applied community analyses to <i>Ferula</i> rhizospheres, soil DNA fractions and mushroom-surface microbiomes, contributing study design, statistics, scientific mentoring and manuscript revision.',
       '成果：2026 年发表 3 篇通讯作者论文，其中 1 篇为独立一作。',
       'Output: three corresponding-author papers in 2026, including one as sole first author.')]
    for num,cn,en,bcn,ben,ocn,oen in projects:
        p(num,left,y,24,9.6,13,ACCENT,True)
        y=p(t(cn,en),left+29,y,lw-29,10,13.5,INK,True)+5
        y=p(t(bcn,ben),left+29,y,lw-29,9,12.5)+5
        y=p(t(ocn,oen),left+29,y,lw-29,8.2,11.4,ACCENT)+7
    y=section('研究经历与活动','RESEARCH EXPERIENCE & ACTIVITIES',left,y+1,lw)
    for date,cn,en in [
        ('2025.01-至今' if zh else 'Jan 2025-present','<b>博士论文与合作研究</b> · 中国<br/>学位论文整合、合作稿件分析与修订','<b>Doctoral dissertation & collaborative research</b> · China<br/>Thesis synthesis, analyses and manuscript revisions'),
        ('2019-2024.12' if zh else '2019-Dec 2024','<b>博士研究与科研驻留</b> · 德国亥姆霍兹地学研究中心（GFZ），波茨坦','<b>Doctoral research & research stay</b> · GFZ, German Research Centre for Geosciences, Potsdam'),
        ('2018-2019','<b>科研实习</b> · 上海市农业科学院食用菌研究所','<b>Research intern</b> · Institute of Edible Fungi,<br/>Shanghai Academy of Agricultural Sciences')]:
        row_top=y
        date_end=p(date,left,row_top,65,8.1,11.5,MUTED)
        # Same row top as dates.
        end=p(t(cn,en),left+72,row_top,lw-72,8.5,11.5)
        y=max(date_end,end)+7
    y=p(t('博士导师：Dirk Wagner · GFZ / 波茨坦大学<br/>第二导师：Thomas Friedl · 哥廷根大学<br/>研究指导：Lars Ganzert · 莱布尼茨淡水生态与内陆渔业研究所（IGB）',
          'Supervisor: Dirk Wagner · GFZ / University of Potsdam<br/>Second supervisor: Thomas Friedl · University of Göttingen<br/>Research mentor: Lars Ganzert · Leibniz Institute of Freshwater Ecology and Inland Fisheries (IGB)'),left,y+2,lw,7.6,10.8,MUTED)
    assert y<790, ('left column overflow',lang,y)
    sy=section('教育背景','EDUCATION',right,262,rw)
    for dates,cn,en,detailcn,detailen in [
        (t('注册：2019-2025年3月','Enrollment: 2019-March 2025'),'<b>微生物学博士研究</b> · 波茨坦大学','<b>Doctoral research in Microbiology</b><br/>University of Potsdam','拟获学位：自然科学博士（Dr. rer. nat.）<br/>理学院 · 生物化学与生物学研究所<br/>研究方向：地球微生物学与土壤微生物生态<br/>博士论文进行中。','Degree sought: Dr. rer. nat. (Doctor of Natural Sciences)<br/>Faculty of Science · Institute of Biochemistry and Biology<br/>Focus: geomicrobiology and soil microbial ecology<br/>Doctoral dissertation in progress.'),
        ('2016-2019','<b>理学硕士 · 生态学</b> · 石河子大学','<b>MSc in Ecology</b> · Shihezi University','',''),
        ('2011-2015','<b>理学学士 · 地理科学</b><br/>郑州师范学院','<b>BSc in Geographical Sciences</b><br/>Zhengzhou Normal University','','')]:
        sy=p(t(dates.replace('present','至今'),dates),right,sy,rw,8,11,MUTED)+3
        sy=p(t(cn,en),right,sy,rw,9,12.5,INK)+3
        if detailen: sy=p(t(detailcn,detailen),right,sy,rw,8.1,11.5,MUTED)+3
        sy+=6
    sy=section('专业技能','RESEARCH SKILLS',right,sy+2,rw)
    skills=[('R 与数据分析','R & data analysis','熟练使用 R（2021-至今），运用 tidyverse、ggplot2 等包完成数据整理与可视化。<br/>多变量统计、群落及网络分析。','Proficient in R (2021-present): data wrangling and visualisation with tidyverse/ggplot2 packages; multivariate statistics, community and network analysis.'),
            ('分子实验','Molecular methods','低生物量 DNA 提取、胞内 / 胞外 DNA（iDNA/eDNA）分离与提取、PCR、qPCR、文库制备。','Low-biomass DNA extraction; intracellular/extracellular DNA (iDNA/eDNA) separation and extraction; PCR, qPCR, library preparation.'),
            ('测序数据分析','Sequencing data analysis','16S/ITS 扩增子上游处理与下游分析；<br/>宏基因组下游分类、功能与统计分析。','16S/ITS amplicon upstream processing and downstream analysis; downstream taxonomic, functional and statistical analyses of metagenomic data.'),
            ('AI 辅助工作流','AI-assisted workflows','AI 辅助编程与可复现工作流。','AI-assisted coding and reproducible workflows.')]
    for cn,en,bcn,ben in skills:
        sy=p(t(cn,en),right,sy,rw,9,12,INK,True)+3
        sy=p(t(bcn,ben),right,sy,rw,8.1,11.5)+8
    sy=p(t('<b>语言：</b>中文（母语）<br/>英语：大学英语六级（CET-6），科研交流','<b>Languages:</b> Chinese (native)<br/>English (research communication)'),right,sy,rw,8.1,11.5,MUTED)
    sy=p(t('<b>兴趣爱好：</b>徒步、羽毛球','<b>Interests:</b> Hiking, badminton'),right,sy+8,rw,8.1,11.5,MUTED)
    assert sy<785, ('sidebar overflow',lang,sy)
    footer(1); c.showPage()
    # Publications: full author lists, exact titles, explicit roles and status.
    rect(0,0,8,H,INK)
    p(t('研究成果','RESEARCH OUTPUT'),40,33,420,23,29,INK,True)
    p('Xiuling Wang',432,40,125,10,14,MUTED)
    y=section(f'已发表论文 · {len(published)} 篇',f'PEER-REVIEWED PUBLICATIONS · {len(published)}',40,80,515)
    for i,pub in enumerate(published):
        p(f'{i+1:02d}',40,y,22,8.5,11,ACCENT,True)
        title=f'<a href="{pub["href"]}" color="{INK}">{typeset_title(pub["title"])}</a>'
        y=p(title,68,y,487,9,12,INK,True)+3
        y=p(author_line(pub['authors']),68,y,487,7.7,10.5,MUTED)+2
        journal,*details=pub['journal'].split(' · ')
        journal_text='<i>'+escape(journal)+'</i>'
        if details: journal_text+=' · '+escape(' · '.join(details))
        y=p(f'{journal_text} ({pub["year"]}) · {escape(pub["roleZh"] if zh else pub["roleEn"])}',68,y,487,7.8,10.5,ACCENT)+3
        jcr_year=re.search(r'JCR (\d{4})',pub['metric']).group(1)
        quartile=re.search(r'\bQ[1-4]\b',pub['metric']).group(0)
        jcr=f'JCR {jcr_year} {quartile}'
        if 'PUBLICATION YEAR' in pub['metric']:
            jcr+=t('（发表年度）',' (publication year)')
        y=p(jcr,68,y,487,7.7,10.5,MUTED)+8
    footer(2); c.showPage()
    rect(0,0,8,H,INK)
    p(t('进行中的稿件','MANUSCRIPTS IN PROGRESS'),40,33,515,23,29,INK,True)
    y=90
    for pub in manuscripts:
        status=escape(pub['statusZh'] if zh else pub['statusEn'])+' · <i>'+escape(pub['journal'])+'</i>'
        y=p(typeset_title(pub['title']),40,y,515,9,12,INK,True)+3
        y=p(author_line(pub['authors']),40,y,515,7.7,10.5,MUTED)+2
        y=p(escape(pub['roleZh'] if zh else pub['roleEn']),40,y,515,7.8,10.5,ACCENT,strong=True)+2
        y=p(status,40,y,515,7.8,10.5,ACCENT)+11
    # Contact panel kept on both-page document but in a predictable location.
    assert y<745, ('publications overflow',lang,y)
    rect(40,738,515,50,LIGHT)
    p('<a href="mailto:wang.xiuling@outlook.com">wang.xiuling@outlook.com</a>  |  '
      f'<a href="{website_url}">xiuling-wang.pages.dev</a>',50,744,490,8.5,11,INK)
    p('<a href="https://orcid.org/0000-0002-8006-7162">ORCID 0000-0002-8006-7162</a>',50,758,490,7.5,10,MUTED)
    p(t('欢迎微生物生态、微生物组科学与土壤微生物研究领域的合作与交流。','I welcome collaborations and research exchanges in microbial ecology, microbiome science and soil microbiology.'),50,771,490,7.5,10,MUTED)
    footer(3); c.save()
    print(target)

build(False)
build(True)
(BASE/'qa'/f'layout_{VERSION}.json').write_text(json.dumps(LAYOUT,ensure_ascii=False,indent=2)+'\n')
