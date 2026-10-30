"""用同一份可编辑内容源生成两份正式PDF，不改任何业务代码。"""
from pathlib import Path
import json, re, hashlib, datetime as dt
from xml.sax.saxutils import escape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak, Image, Table, TableStyle, KeepTogether
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon
from reportlab.graphics import renderSVG
from pypdf import PdfReader
from PIL import Image as PILImage

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'submission'
DATA=json.loads((OUT/'materials-source.json').read_text('utf-8'))
W,H=595.276,841.89
M=48
CW=W-2*M
INK=colors.HexColor('#172B3A'); ACC=colors.HexColor('#043253'); PAPER=colors.HexColor('#F5F6F4'); MUTED=colors.HexColor('#52616D')
pdfmetrics.registerFont(TTFont('CN','C:/Windows/Fonts/msyh.ttc',subfontIndex=0))
pdfmetrics.registerFont(TTFont('CNBold','C:/Windows/Fonts/msyhbd.ttc',subfontIndex=0))
styles={
 'body':ParagraphStyle('Body',fontName='CN',fontSize=10.4,leading=17.2,textColor=INK,wordWrap='CJK',spaceAfter=10),
 'title':ParagraphStyle('Title',fontName='CNBold',fontSize=22,leading=30,textColor=INK,spaceAfter=15),
 'sub':ParagraphStyle('Sub',fontName='CNBold',fontSize=13,leading=20,textColor=ACC,spaceAfter=12),
 'caption':ParagraphStyle('Caption',fontName='CN',fontSize=8.3,leading=13,textColor=MUTED,wordWrap='CJK',spaceBefore=5,spaceAfter=11),
 'source':ParagraphStyle('Source',fontName='CN',fontSize=7.7,leading=12,textColor=MUTED,wordWrap='CJK',spaceBefore=10,spaceAfter=0),
 'cell':ParagraphStyle('Cell',fontName='CN',fontSize=9.1,leading=14.4,textColor=INK,wordWrap='CJK'),
 'th':ParagraphStyle('TH',fontName='CNBold',fontSize=9.1,leading=14.4,textColor=PAPER,wordWrap='CJK'),
 'code':ParagraphStyle('Code',fontName='CN',fontSize=10,leading=17,textColor=INK,backColor=colors.HexColor('#FBFCFA'),borderPadding=8,spaceAfter=8,wordWrap='CJK'),
 'note':ParagraphStyle('Note',fontName='CN',fontSize=9.1,leading=15,textColor=ACC,wordWrap='CJK',spaceBefore=7,spaceAfter=10),
}
def norm(s): return str(s).replace('\u2011','-').replace('\u2013','-').replace('\u2014','-')
def P(s,style='body'): return Paragraph(escape(norm(s)).replace('\n','<br/>'),styles[style])
def table(rows):
    n=len(rows[0]); widths=([CW*.28,CW*.72] if n==2 else [CW*.24,CW*.46,CW*.30])
    cells=[[P(cell,'th' if i==0 else 'cell') for cell in row] for i,row in enumerate(rows)]
    t=Table(cells,colWidths=widths,hAlign='LEFT',repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),INK),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),9),('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('LINEBELOW',(0,1),(-1,-1),.35,colors.HexColor('#D5DEE4')),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#F2F5F6')])]))
    return t
def screenshot(name,max_h=245):
    file=OUT/'evidence/screenshots'/f'{name}.png'
    with PILImage.open(file) as image: iw,ih=image.size
    ratio=min(CW/iw,max_h/ih)
    im=Image(str(file),width=iw*ratio,height=ih*ratio,hAlign='CENTER')
    return im
def arrow(d,x,y1,y2):
    d.add(Line(x,y1,x,y2,strokeColor=ACC,strokeWidth=1.2))
    d.add(Polygon([x,y2,x-3,y2+5,x+3,y2+5],fillColor=ACC,strokeColor=ACC))
def box(d,x,y,w,h,title,detail):
    d.add(Rect(x,y,w,h,rx=5,ry=5,fillColor=colors.HexColor('#FBFCFA'),strokeColor=colors.HexColor('#D5DEE4'),strokeWidth=.6))
    d.add(String(x+w/2,y+h-17,title,fontName='CNBold',fontSize=10,textAnchor='middle',fillColor=INK))
    d.add(String(x+w/2,y+11,detail,fontName='CN',fontSize=8,textAnchor='middle',fillColor=MUTED))
def diagram(kind):
    if kind=='architecture':
        d=Drawing(CW,224)
        labels=[('界面与上下文','pages / features / LearningProvider'),('纯领域规则','learning / review / backup / lexicon'),('原子事务仓库','IndexedLearningRepository'),('浏览器本地存储','IndexedDB v3 / 正式库与演示库')]
        for i,(t,s) in enumerate(labels):
            y=174-i*55;box(d,43,y,CW-86,44,t,s)
            if i<3:arrow(d,CW/2,y,y-11)
        return d
    if kind=='learning':
        d=Drawing(CW,83)
        labels=['词卡初识','主动回忆','翻面核对','客观测验','解释/完成']; step=CW/5
        for i,t in enumerate(labels):
            box(d,i*step+2,24,step-10,46,t,['最多5词一组','不强制语法','不评分FSRS','按词性分维度','重练有上限'][i])
            if i<4:d.add(String((i+1)*step-4,42,'>',fontName='CNBold',fontSize=10,fillColor=ACC))
        return d
    if kind=='fsrs':
        d=Drawing(CW,134);w=(CW-18)/2
        box(d,0,62,w,60,'长期记忆：一词一张卡','memoryCards / due / stability / difficulty')
        box(d,w+18,62,w,60,'具体弱项：多个维度','weakness / meaning / gender / plural')
        d.add(String(w/2,35,'回忆 > 翻面 > Again / Hard / Good',fontName='CN',fontSize=8.5,textAnchor='middle',fillColor=INK))
        d.add(String(w+18+w/2,35,'两个独立后续会话成功才解除',fontName='CN',fontSize=8.5,textAnchor='middle',fillColor=INK))
        d.add(String(CW/2,9,'客观强化不重复提交FSRS评分',fontName='CNBold',fontSize=9.5,textAnchor='middle',fillColor=ACC))
        return d
    if kind=='pwa':
        d=Drawing(CW,132); step=CW/3
        for i,(t,s) in enumerate([('首次联网','加载并预缓存资源'),('缓存后离线','读取本地资产与进度'),('新版本等待','用户确认并完成保存')]):
            box(d,i*step+2,62,step-10,58,t,s)
            if i<2:d.add(String((i+1)*step-4,86,'>',fontName='CNBold',fontSize=11,fillColor=ACC))
        d.add(String(CW/2,32,'generateSW / prompt / skipWaiting=false / clientsClaim=true',fontName='CN',fontSize=8.5,textAnchor='middle',fillColor=MUTED))
        return d
    raise ValueError(kind)

class Document(BaseDocTemplate):
    def __init__(self,file,label,total):
        super().__init__(str(file),pagesize=(W,H),leftMargin=M,rightMargin=M,topMargin=61,bottomMargin=47,title='Wortly '+label,author='Wortly 项目负责人（个人赛）',subject='省赛预指导材料，非最终完整版')
        self.label=label;self.total=total
        frame=Frame(M,47,CW,H-111,id='body',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='main',frames=frame,onPage=self.header)])
    def header(self,c,doc):
        c.saveState();c.setFillColor(INK);c.setFont('CNBold',8);c.drawString(M,H-30,'Wortly V1.0 / '+self.label)
        c.setFillColor(MUTED);c.setFont('CN',7.5);c.drawRightString(W-M,H-30,'省赛预指导 · 非最终完整版')
        c.setStrokeColor(ACC);c.setLineWidth(.8);c.line(M,H-40,W-M,H-40)
        c.setFont('CN',7.3);c.setFillColor(MUTED);c.drawString(M,27,DATA['metadata']['school']+' · '+DATA['metadata']['mode']+' · '+DATA['metadata']['date']+' · 业务'+DATA['metadata']['businessHead'][:7])
        c.drawRightString(W-M,27,f'{doc.page} / {self.total}');c.restoreState()

def make(kind,label,file):
    pages=DATA[kind];story=[]
    for index,page in enumerate(pages):
        if index:story.append(PageBreak())
        story.append(P(page['title'],'title'))
        if page.get('subtitle'):story.append(P(page['subtitle'],'sub'))
        if index==0:
            story.append(Spacer(1,5))
        if page.get('diagram'):
            story.append(diagram(page['diagram']));story.append(Spacer(1,10))
        for text in page.get('p',[]):story.append(P(text))
        if page.get('table'):
            story.append(table(page['table']));story.append(Spacer(1,12))
        if page.get('subheading'):story.append(P(page['subheading'],'sub'))
        for text in page.get('p2',[]):story.append(P(text))
        if page.get('code'):story.append(P('\n'.join(page['code']),'code'))
        if page.get('image'):
            story.append(screenshot(page['image'],page.get('imageHeight',245)))
            story.append(P(page.get('caption',''),'caption'))
        for name,caption in page.get('images',[]):
            story.append(screenshot(name,220));story.append(P(caption,'caption'))
        if page.get('note'):story.append(P(page['note'],'note'))
        if page.get('source'):story.append(P('依据：'+page['source'],'source'))
    doc=Document(OUT/file,label,len(pages));doc.build(story)
    reader=PdfReader(OUT/file)
    if len(reader.pages)!=len(pages):raise RuntimeError(f'{file}预期{len(pages)}页，实际{len(reader.pages)}页；需调整分页')
    texts=[p.extract_text() or '' for p in reader.pages]
    if any('\ufffd' in s for s in texts):raise RuntimeError('存在替换乱码字符')
    for i,page in enumerate(pages):
        if norm(page['title']).replace(' ','') not in texts[i].replace(' ','').replace('\n',''):
            raise RuntimeError('章节未落在指定页面：'+page['title'])
    (OUT/'evidence'/f'{kind}-pdf-text.txt').write_text('\n\n'.join(texts),encoding='utf-8')
    return {'file':file,'pages':len(reader.pages),'bytes':(OUT/file).stat().st_size,'sha256':hashlib.sha256((OUT/file).read_bytes()).hexdigest(),'chapterTitlesVerified':True,'replacementCharacters':0}

results=[make('intro','作品介绍','Wortly-作品介绍.pdf'),make('tech','技术文档','Wortly-技术文档.pdf')]
renderSVG.drawToFile(diagram('architecture'),str(OUT/'evidence/architecture.svg'))
(OUT/'evidence/pdf-structure-check.json').write_text(json.dumps({'generatedAt':dt.datetime.now(dt.timezone.utc).isoformat(),'files':results,'font':'Microsoft YaHei / YaHei Bold，本机字体子集嵌入，不分发原始字体文件','source':'materials-source.json','visualRenderReview':'另见pdf-validation.json，不能仅以文字抽取替代渲染检查'},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(results,ensure_ascii=False))
