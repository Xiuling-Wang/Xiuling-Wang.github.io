"""Typeset the bilingual academic CV using shared publications and resource links.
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
LEAD = sum(bool(re.search(r'\b(first|corresponding) author\b',p['roleEn'],re.I)) for p in REVIEWED)
FIRST = sum(bool(re.search(r'\bfirst author\b',p['roleEn'],re.I)) for p in REVIEWED)
SHARED_FIRST = sum('co-first author' in p['roleEn'].lower() for p in REVIEWED)
def node(expr,*opts):
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',expr,*opts], cwd=ROOT))
LINKS = node("""import {chileStudies,archiveDoi,selectedWork} from './content/selected-work.ts';
console.log(JSON.stringify({...chileStudies,archive:archiveDoi,work:selectedWork}))""")
ORCID = '0000-0002-8006-7162'
EMAIL = 'wang.xiuling@outlook.com'
SCHOLAR = 'https://scholar.google.com/citations?user=aKF3abwAAAAJ&hl=en'
W,H=A4
L=38; R=W-L; A=R-L
INK='#203E36'; FOREST='#28594E'; CLAY='#865134'; TERRA='#A76943'
BODY='#293D38'; MUTED='#485E56'; RULE='#CED8CF'; WASH='#EDF2EC'; PAPER='#F8F4EB'
for face,fn,index in [
    ('Book','Supplemental/Iowan Old Style',0),('BookB','Supplemental/Iowan Old Style',1),
    ('BookI','Supplemental/Iowan Old Style',2),('BookBI','Supplemental/Iowan Old Style',3),
    ('Sans','Avenir Next',7),('SansB','Avenir Next',2),
    ('SansI','Avenir Next',4),('SansBI','Avenir Next',3),
    ('Song','Supplemental/Songti',6),('SongB','Supplemental/Songti',1),
    ('CN','STHeiti Light',1),('CNB','STHeiti Medium',1)]:
    pdfmetrics.registerFont(TTFont(face,'/System/Library/Fonts/'+fn+'.ttc',subfontIndex=index))
for family in ['Book','Sans']:
    pdfmetrics.registerFontFamily(family,normal=family,bold=family+'B',italic=family+'I',boldItalic=family+'BI')
    pdfmetrics.registerFontFamily(family+'B',normal=family+'B',bold=family+'B',italic=family+'BI',boldItalic=family+'BI')
CJK=re.compile(r'[\u2e80-\ua4cf\uf900-\ufaff\ufe10-\ufe6f\uff00-\uffef]+')
def clean(s):
    return re.sub('[\u2010-\u2014]','-',s)
def article_title(s):
    return re.sub(r'\b(Pseudomonas araucana|Lonicera japonica|Hypsizygus marmoreus|Volvariella volvacea|Ferula)\b',r'<i>\1</i>',escape(clean(s)))
def author_line(lst):
    def name(a):
        full=escape(a).replace(' ','&#160;')
        return '<b>'+full+'</b>' if a in ['Xiuling Wang','Xiu-Ling Wang'] else full
    return ', '.join(name(a) for a in lst)
def round_cut(c,x,y,w,h,r,corner,fill=None,stroke=None):
    # Top-origin rectangle; the sky-side corner follows the website portrait.
    a=H-y; b=a-h; q=x+w; k=.552285
    p=c.beginPath();p.moveTo(x+r,a);p.lineTo(q-corner,a)
    p.curveTo(q-(1-k)*corner,a,q,a-(1-k)*corner,q,a-corner)
    p.lineTo(q,b+r);p.curveTo(q,b+(1-k)*r,q-(1-k)*r,b,q-r,b)
    p.lineTo(x+r,b);p.curveTo(x+(1-k)*r,b,x,b+(1-k)*r,x,b+r)
    p.lineTo(x,a-r);p.curveTo(x,a-(1-k)*r,x+(1-k)*r,a,x+r,a);p.close()
    if fill: c.setFillColor(col(fill))
    if stroke: c.setStrokeColor(col(stroke));c.setLineWidth(.55)
    if fill or stroke:c.drawPath(p,fill=int(bool(fill)),stroke=int(bool(stroke)))
    return p

def umbel(c,x,y,s):
    # Decorative vector, adapted from the site's existing BotanicalSprig.
    c.saveState();c.translate(x,H-y);c.scale(s,-s);c.setLineCap(1)
    c.setStrokeColor(col('#638777'));c.setLineWidth(2.4)
    for pts in [(135,233,165,180,181,130,168,79),(155,192,157,157,105,127,87,119),
                (164,159,174,141,209,130,232,117),(142,220,129,203,102,192,60,186),
                (150,203,170,206,215,187,234,164)]: c.bezier(*pts)
    for xx,yy,ang,size in [(116,200,19,1),(100,194,-23,.85),(83,190,0,.88),
             (182,197,201,1),(197,192,155,.9),(213,181,192,1),(146,164,-11,.75)]:
        c.saveState();c.translate(xx,yy);c.rotate(ang);c.scale(size,size)
        p=c.beginPath();p.moveTo(0,0);p.curveTo(-9,-15,-25,-20,-50,-21);p.curveTo(-25,-4,-12,-2,0,0);p.close()
        c.setFillColor(col('#DCE6D0'));c.setLineWidth(1.6);c.drawPath(p,fill=1,stroke=1);c.restoreState()
    for xx,yy,ang,size in [(168,79,10,1),(87,119,-26,.77),(232,117,34,.68)]:
        c.saveState();c.translate(xx,yy);c.rotate(ang);c.scale(size,size);c.setLineWidth(1.6)
        for angle in [-69,-45,-23,0,22,46,70]:
            c.saveState();c.rotate(angle);factor=1.4-abs(angle)/150;c.scale(factor,factor)
            c.line(0,0,0,-31)
            for ex,ey in [(-7,-37),(-3,-40),(2,-41),(7,-38)]:
                c.line(0,-31,ex,ey);c.setFillColor(col('#BA783B'));c.circle(ex,ey,2.8,stroke=0,fill=1)
            c.restoreState()
        c.restoreState()
    c.restoreState()

def make(zh):
    def t(a,b):return a if zh else b
    lang=t('ZH','EN')
    site=SITE+t('','en/')
    fn=OUT/f'Xiuling_Wang_CV_{lang}_{DATE}.pdf'
    c=canvas.Canvas(str(fn),pagesize=A4,pageCompression=1)
    c.setTitle(t('王秀玲 | 微生物生态与微生物组研究 | 学术简历','Xiuling Wang | Microbial ecology | Academic CV'))
    c.setAuthor('Xiuling Wang');c.setSubject('Academic CV | '+DATE)
    c._doc.Catalog.Lang=PDFString(t('zh-CN','en-GB'))
    def rule(y,x=L,right=R,color=RULE,wt=.52):
        c.setStrokeColor(col(color));c.setLineWidth(wt);c.line(x,H-y,right,H-y)
    def runs(s,f):
        return [(frag,('SongB' if f in ['BookB','BookBI'] else 'Song' if f.startswith('Book') else 'CNB' if f=='SansB' else 'CN') if CJK.search(frag) else f)
                for frag in re.split('('+CJK.pattern+')',clean(s)) if frag]
    def tw(s,f,z):return sum(pdfmetrics.stringWidth(t,face,z) for t,face in runs(s,f))
    def line(s,x,y,z=10,f='Sans',color=BODY,right=False,link=None):
        w=tw(s,f,z)
        if right:x-=w
        assert x>=L-1 and x+w<=R+1, (lang,s,x,x+w)
        if link:c.linkURL(link,(x,H-y-z*.32,x+w,H-y+z*.92),relative=0,thickness=0)
        c.setFillColor(col(color))
        for piece,face in runs(s,f):
            c.setFont(face,z);c.drawString(x,H-y,piece);x+=pdfmetrics.stringWidth(piece,face,z)
        return x
    def para(s,x,y,w=A,z=10.5,ld=14.5,f='Sans',color=BODY,draw=True,link=None):
        s=clean(s)
        markup=CJK.sub(lambda m:'<font name="CN">'+m[0]+'</font>',s)
        st=ParagraphStyle('body',fontName=f,fontSize=z,leading=ld,textColor=col(color),
                          splitLongWords=False,allowWidows=0,allowOrphans=0)
        p=Paragraph(markup,st)
        _,h=p.wrap(w,1000)
        if draw:
            for item in p.blPara.lines:
                slack=item[0] if isinstance(item,tuple) else item.extraSpace
                assert slack>=-.15,('OVERFLOW',lang,c.getPageNumber(),round(slack,1),s[:60])
            p.drawOn(c,x,H-y-h)
            if link:c.linkURL(link,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
        return y+h
    def mark(y,label):
        rule(y-3,L,L+22,TERRA,.95)
        line(label,L+30,y,9.1,'SansB',CLAY)
    def section(label,y):
        end=line(label,L,y,16.6,'BookB',INK)
        rule(y-4,end+13,R)
    def startpage(i,title):
        c.bookmarkPage('page'+str(i));c.addOutlineEntry(title,'page'+str(i))
    def header(i,label,title):
        startpage(i,title)
        mark(41,label);line(t('王秀玲    /    Xiuling Wang','Xiuling Wang'),R,41,11,'BookI',FOREST,True,site)
        line(title,L,78,t(25,28),'BookB',INK)
    def endpage(i):
        rule(797)
        line(t('王秀玲   /   Xiuling Wang','Xiuling Wang'),L,816,9.6,'BookI',FOREST,link=site)
        stamp=t('学术简历','Academic CV')+'    /    '+DATE.replace('-','.')
        line(stamp,(W-tw(stamp,'Sans',8.5))/2,816,8.5,'Sans',MUTED)
        line('0'+str(i)+'   /   03',R,816,9,'SansB',CLAY,True)
        c.showPage()
    def contacts(y):
        x=L
        for label,url in [(EMAIL,'mailto:'+EMAIL),('ORCID '+ORCID,'https://orcid.org/'+ORCID),
                          ('Google Scholar',SCHOLAR),(t('个人主页','Website'),site)]:
            e=line(label,x,y,9.25,'SansB',FOREST,link=url)
            rule(y+3,x,e,'#9AB1A2',.46);x=e+13
    startpage(1,t('研究与经历','Research profile'))
    mark(41,t('学术简历     /     微生物生态','ACADEMIC CV     /     MICROBIAL ECOLOGY'))
    end=line(t('王秀玲','Xiuling Wang'),L,84,t(35,39),'BookB',INK)
    if zh: line('Xiuling Wang',end+15,83,19,'BookI',FOREST)
    line(t('微生物生态与微生物组研究','Microbial Ecologist & Microbiome Researcher'),L,108,15,'BookI',FOREST)
    contacts(132)
    if zh:
        x,y,w,h=R-105,26,105,119
        round_cut(c,x-3,y-3,w+6,h+6,13,38,'#FFFEFA',RULE)
        c.saveState();c.clipPath(round_cut(c,x,y,w,h,10,35),stroke=0,fill=0)
        scale=w/620
        c.drawImage(str(ROOT/'assets/source/xiuling-mountains.jpg'),x-508*scale,H-y-(1800-858)*scale,1350*scale,1800*scale)
        c.restoreState()
    else:umbel(c,R-131,22,.45)
    round_cut(c,L,158,A,31,6,19,WASH)
    line(t(f'已发表 {len(PUBS)} 篇，待刊 {len(IN_PRESS)} 篇。第一或通讯作者共 {LEAD} 篇，其中第一作者 {FIRST} 篇（含共同一作 {SHARED_FIRST} 篇）。',
           f'{len(PUBS)} published, {len(IN_PRESS)} in press. First or corresponding author on {LEAD}, including {FIRST} first-author papers ({SHARED_FIRST} shared).'),L+13,178,10.7,'SansB',FOREST)
    section(t('代表研究与贡献','Selected research contributions'),221)
    chile=next(p for p in PUBS if 'scitotenv' in p['href'])
    meta=next(p for p in MS if p['journal']=='Environmental Microbiome')
    highlights=[
        (t('智利干旱至湿润梯度上的土壤微生物','Soil microbes along Chile’s aridity gradient'),
         'Sci. Total Environ. 2024  /  Appl. Soil Ecol. '+t('待刊','in press'),chile['href'],
         t('与胞外 DNA 相比，胞内 DNA 更清楚地反映了细菌群落随深度的变化。森林样地 40–60 cm 土层中，古菌占原核生物序列的比例在胞内 DNA 中为 1.4%，在胞外 DNA 中为 13.1%。两篇均为独立一作，负责分子实验和群落分析。',
           'Bacterial depth patterns were stronger in intracellular than extracellular DNA. In forest soil at 40–60 cm,<br/>archaea made up 1.4% of prokaryotic sequences in intracellular DNA and 13.1% in extracellular DNA.<br/>As first author on both papers, I conducted the molecular work and community analyses.')),
        (t('土壤微生物的资源利用潜力','Resource-use potential in Chilean soils'),
         'Environmental Microbiome  ·  '+t(meta['statusZh'],meta['statusEn'].lower()),site+'#metagenomics',
         t('三个样地的 9 份表土样品中，样地差异解释了功能基因组成（KO）变异的 50.6%。我用 R 分析了 15 份宏基因组，比较功能基因及其携带者，主导生态解释和写作。合作者处理原始序列并重建基因组。',
           'Across nine topsoil samples from three sites, site explained 50.6% of the variation in KEGG Orthology profiles. I analysed 15 metagenomes in R, interpreted the results and led the writing. Collaborators processed the reads and reconstructed the genomes.')),
        (t('新疆野生阿魏根际真菌','Rhizosphere fungi in northern Xinjiang'),
         'Rhizosphere  ·  2026',LINKS['work'][0]['paper'],
         t('四种阿魏及其原生样地的组合解释了根际真菌群落组成变异的 36.9%，同一植株下的土层差异<br/>解释了 6.1%。作为独立一作、共同通讯作者，参与研究设计，负责数据分析、制图和初稿写作。',
           'Across four wild <i>Ferula</i> species, species and site together explained 36.9% of the variation in fungal community composition, compared with 6.1% for soil depth within plants. I co-designed the study, analysed the data, prepared the figures and wrote the first draft.')),
        (t('金银花田土壤中的细菌与真菌','Soil DNA fractions in a honeysuckle field'),
         'BMC Microbiology  ·  2026',LINKS['work'][1]['paper'],
         t('三个土层中，总 DNA 与胞内 DNA 富集组分反映的细菌群落组成均有差异，真菌群落差异较小。<br/>作为独立通讯作者，提出研究构想、指导研究实施，参与结果解读和论文修订。',
           'Bacterial profiles differed between total DNA and the intracellular-DNA-enriched fraction at all three depths. Fungal profiles differed less. As sole corresponding author, I conceived and supervised the study, helped interpret the results and revised the manuscript.'))]
    for i,(title,cite,url,body) in enumerate(highlights):
        y=247+73*i
        line(f'0{i+1}',L,y,11,'BookI',CLAY)
        x=line(title,L+26,y,12.3,'BookB',INK,link=url)
        assert x+5+tw(cite,'Sans',9.1)<R,(title,x)
        if i==0:
            paper,second=cite.split('  /  ')
            edge=R-tw(second,'Sans',9.1)
            line(paper+'  /  ',edge,y,9.1,'Sans',CLAY,True,url)
            line(second,R,y,9.1,'Sans',CLAY,True,site+'#archaea')
        else:
            line(cite,R,y,9.1,'Sans',CLAY,True,url)
        end=para(body,L+26,y+6,A-26,10.55,14.15)
        assert end<=y+62,(title,end-y)
    rule(526)
    cw=(A-32)/2; x2=R-cw
    def pair(x,heading,items):
        line(heading,x,555,16.3,'BookB',INK)
        for y,(date,title,des) in zip([577,662,721],items):
            line(date,x,y,9.1,'SansB',CLAY)
            yy=para(title,x,y+4,cw,10.15,13.3,'SansB',INK)
            if des: yy=para(des,x,yy+2,cw,9.7,12.8,'Sans',MUTED)
            assert yy<{577:655,662:715,721:788}[y], (title,yy)
    pair(L,t('教育背景','Education'),[
      (t('注册时间：2019 年至 2025 年 3 月','Enrolment: 2019 to March 2025'),
       t('微生物学博士研究 · 波茨坦大学','Doctoral research in Microbiology'),
       t('理学院生物化学与生物学研究所<br/>拟获学位：Dr. rer. nat.，博士论文全稿已交导师审阅。',
         'University of Potsdam, Faculty of Science<br/>Institute of Biochemistry and Biology<br/>Degree sought: Dr. rer. nat.<br/>Full draft under supervisor review.')),
      ('2016 - 2019',t('生态学硕士','MSc in Ecology'),t('石河子大学','Shihezi University')),
      ('2011 - 2015',t('地理科学理学学士','BSc in Geographical Sciences'),t('郑州师范学院','Zhengzhou Normal University'))])
    pair(x2,t('研究经历','Research experience'),[
      (t('2025 年 1 月至今','January 2025 to present'),t('博士论文与合作研究 · 中国','Dissertation and collaborative research'),
       t('整合学位论文，开展合作项目的数据分析与论文修订。','China · Integrating thesis chapters, analysing data and revising collaborative manuscripts.')),
      (t('2019 年至 2024 年 12 月','2019 to December 2024'),
       t('博士研究与科研驻留 · 德国波茨坦','Doctoral research stay in Potsdam'),
       t('德国亥姆霍兹地学研究中心（GFZ）','GFZ German Research Centre for Geosciences')),
      ('2018 - 2019',t('科研实习','Research intern'),t('上海市农业科学院食用菌研究所','Institute of Edible Fungi, Shanghai Academy of Agricultural Sciences'))])
    endpage(1)

    header(2,t('学术成果     /     同行评议','RESEARCH OUTPUT     /     PEER REVIEWED'),t('已发表及待刊论文','Published and in-press articles'))
    def reference(p,y,draw):
        x=L+55; w=R-x
        title=article_title(p['title']).replace("rhizosphere of four <i>Ferula</i> species", "rhizosphere of<br/>four <i>Ferula</i> species").replace("habitats in northern Xinjiang", "habitats<br/>in northern Xinjiang")
        in_press=p.get('statusEn')=='In press'
        end=para(title,x,y,w,11.9,14.8,'BookB',INK,draw,None if in_press else p['href'])
        end=para(author_line(p['authors']),x,end+4,w,9.4,12.4,'Sans',MUTED,draw)
        if in_press:
            citation='<i>'+escape(p['journal'])+'</i> '+p['articleNumber']+' · DOI '+p['doi']
        else:
            journal,vol,article=p['journal'].split(' · ')
            citation='<i>'+escape(journal)+'</i> '+vol+', '+article
        label=citation+'   /   <b>'+p['role'+t('Zh','En')]+'</b>'
        end=para(label,x,end+3,w,9.6,12.6,'Sans',FOREST,draw,site+'#archaea' if in_press else None)
        if draw:
            line(p['status'+t('Zh','En')] if in_press else p['yearEn'],L,y+12,11 if in_press else 14.5,'Book',CLAY)
            jcr=re.search(r'JCR (\d+)',p['metricEn'])[1]
            q=re.search(r'\bQ[1-4]\b',p['metricEn'])[0]
            line('JCR '+jcr,L,y+29,8.35,'Sans',MUTED)
            line(q+('*' if 'PUBLICATION YEAR' in p['metricEn'] else ''),L,y+42,9.7,'SansB',FOREST)
        return end
    heights=[reference(p,0,False) for p in REVIEWED]
    gap=(753-112-sum(heights))/(len(REVIEWED)-1)
    assert gap>12,(gap,heights)
    y=112
    for i,p in enumerate(REVIEWED):
        rule(y-(gap/2 if i else 15))
        y=reference(p,y,True)+gap
    line(t('* Science of the Total Environment 使用发表年度的 JCR 分区。','* The quartile for Science of the Total Environment is from the publication year.'),L,779,8.9,'Sans',MUTED)
    endpage(2)

    header(3,t('研究进展     /     技能与资源','CURRENT RESEARCH     /     METHODS & RESOURCES'),t('进行中的稿件','Manuscripts in progress'))
    rule(95)
    y=107
    for i,p in enumerate(MS):
        line('0'+str(i+1),L,y+10,11.8,'BookI',CLAY)
        x=L+26;w=R-x
        y=para(article_title(p['title']),x,y,w,11.35,13.7,'BookB',INK)
        y=para(author_line(p['authors']),x,y+3,w,9.25,12.1,'Sans',MUTED)
        status=p['status'+t('Zh','En')]
        if p['statusEn']=='In preparation':status+=t(' · 拟投',' · Target journal')
        role=p['role'+t('Zh','En')]
        label=f'<b>{status}</b>   /   <i>'+escape(p['journal'])+'</i>   /   '+role
        y=para(label,x,y+3,w,9.3,12.3,'Sans',CLAY)+14
    assert y<=362, ('manuscripts',y)
    section(t('研究技能','Research skills'),y+14)
    y+=27
    def table(data,split,y,z=10.1,ld=13.45,gap=6):
        for label,detail in data:
            assert tw(label,'SansB',z)<split-4,label
            line(label,L,y+z,z,'SansB',FOREST)
            y=para(detail,L+split,y,A-split,z,ld)+gap
        return y
    y=table([
        (t('统计与编程','Statistics & R'),t('自 2021 年起使用 R，以 tidyverse 和 ggplot2 整理数据与制图，<br/>开展多变量统计、群落与网络分析。','R since 2021: data management and plotting with tidyverse and ggplot2; multivariate statistics, community and network analysis.')),
        (t('分子实验','Molecular methods'),t('针对低生物量土样调整 DNA 提取流程，分离胞内与胞外 DNA，<br/>开展 PCR、qPCR 和文库制备。','Adapted DNA extraction for low-biomass soils. Separated intracellular and extracellular DNA and performed PCR, qPCR and library preparation.')),
        (t('测序数据','Sequence analysis'),t('用 DADA2 处理 ITS1 原始读段，分析 16S 和 ITS 扩增子数据，<br/>开展宏基因组分类与功能的下游分析。','DADA2 for raw ITS1 reads, 16S and ITS metabarcoding, and downstream taxonomic and functional analysis of metagenomes.')),
        (t('可复现研究','Reproducibility'),t('维护可复现的数据分析与绘图流程，使用 AI 辅助编程和调试。','Reproducible R workflows and AI-assisted coding and debugging.')),
        (t('语言与兴趣','Languages & interests'),t('中文（母语）、英语（CET-6，科研交流）；徒步、羽毛球。','Chinese (native) and English (research communication). Hiking and badminton.'))
        ],t(98,122),y)
    y+=23
    section(t('开放科研','Open science'),y)
    y+=20
    line(t('公开代码、原始数据与补充材料   /   EarthShape 个人参与：2019 年 10 月至 2024 年 12 月',
           'Public code, sequence data & supplements   /   EarthShape involvement: October 2019 to December 2024'),L,y,9.8,'Sans',MUTED)
    y+=22
    def urlrow(label,links,y):
        line(label,L,y,10,'SansB',FOREST)
        x=L+t(98,122)
        for name,url in links:
            end=line(name,x,y,10,'Sans',FOREST,link=url)
            rule(y+2.7,x,end,'#799787',.52);x=end+16
    urlrow(t('分析代码','GitHub code'),[(label,LINKS[key]['code']) for label,key in zip(
        t(['土壤细菌','土壤古菌','土壤宏基因组'],['Soil bacteria','Soil archaea','Soil metagenomics']),['bacteria','archaea','metagenomics'])],y)
    urlrow(t('原始数据','ENA data'),[(prefix+LINKS[key]['accession'],'https://www.ebi.ac.uk/ena/browser/view/'+LINKS[key]['accession']) for prefix,key in
        [(t('细菌与古菌 · ','Amplicons · '),'bacteria'),(t('宏基因组 · ','Metagenomes · '),'metagenomics')]],y+19)
    urlrow(t('附表、数据与方案','Tables & data'),[('Zenodo   /   '+LINKS['archive'].split('doi.org/')[-1],LINKS['archive'])],y+38)
    urlrow(t('论文图源','Figure sources'),[(t('古菌绘图代码','Archaeal figure scripts'),LINKS['archaea']['figureGuide']),
        (t('宏基因组绘图数据与代码','Metagenomic data and code'),LINKS['metagenomics']['figureGuide'])],y+57)
    urlrow(t('阿魏根际真菌','Ferula rhizosphere'),[(t('分析与绘图代码','GitHub R scripts'),LINKS['work'][0]['code']),
        (t('原始数据 · CRA015212','GSA · CRA015212'),LINKS['work'][0]['data'])],y+76)
    y+=108
    section(t('博士研究指导','Doctoral advisers'),y)
    y=table([(t('导师','Supervisor'),'Dirk Wagner · GFZ / University of Potsdam'),
             (t('第二导师','Second supervisor'),'Thomas Friedl · University of Göttingen'),
             (t('研究指导','Research mentor'),t('Lars Ganzert · 莱布尼茨淡水生态与内陆渔业研究所（IGB）','Lars Ganzert · Leibniz Institute of Freshwater Ecology and Inland Fisheries (IGB)'))],
             t(98,122),y+10,9.55,12,3)
    print(lang,'page 3 bottom',y,'publication spacing',gap)
    assert y<=709,(lang,'page 3 overflow',y)
    round_cut(c,L,716,A,65,9,23,PAPER)
    line(t('科研合作与交流','Research collaborations & exchanges'),L+13,737,13,'BookB',INK)
    line(t('欢迎围绕微生物生态、土壤与根际微生物组开展合作。','I welcome collaborations on soil microbial ecology and rhizosphere microbiomes.'),L+13,754,9.6,'Sans',BODY)
    line(site.removeprefix('https://'),L+13,770,9.4,'SansB',FOREST,link=site)
    line(EMAIL,L+163,770,9.4,'Sans',FOREST,link='mailto:'+EMAIL)
    q=node("""import QR from 'qrcode';const m=QR.create(process.argv[1],{errorCorrectionLevel:'M'}).modules;
console.log(JSON.stringify({n:m.size,d:[...m.data]}))""",site)
    n=q['n'];module=58/(n+8)
    xx=R-72;yy=H-777
    c.setFillColor(col('#FFFFFF'));c.rect(xx,yy,58,58,stroke=0,fill=1)
    c.setFillColor(col(INK));p=c.beginPath()
    for k,bit in enumerate(q['d']):
        if bit:p.rect(xx+(4+k%n)*module,yy+(n+3-k//n)*module,module+.01,module+.01)
    c.drawPath(p,stroke=0,fill=1,fillMode=1)
    c.linkURL(site,(xx,yy,xx+58,yy+58),relative=0,thickness=0)
    endpage(3);c.save()
    print(fn)

if __name__=='__main__':
    make(False)
    make(True)
