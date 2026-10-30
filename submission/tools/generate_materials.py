"""从评委版内容源连续排版两份PDF；章节自然流动，不绘制页眉或页脚。"""
from pathlib import Path
import datetime as dt
import hashlib
import json
from xml.sax.saxutils import escape

from PIL import Image as PILImage
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, KeepTogether
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon
from reportlab.graphics import renderSVG

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'submission'
DATA = json.loads((OUT / 'materials-source.json').read_text('utf-8'))
W, H = 595.276, 841.89
M = 46
CW = W - 2 * M
INK = colors.HexColor('#172B3A')
ACC = colors.HexColor('#043253')
MUTED = colors.HexColor('#52616D')
LINE = colors.HexColor('#D5DEE4')
pdfmetrics.registerFont(TTFont('CN', 'C:/Windows/Fonts/msyh.ttc', subfontIndex=0))
pdfmetrics.registerFont(TTFont('CNBold', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0))
pdfmetrics.registerFontFamily('CN', normal='CN', bold='CNBold')
styles = {
    'body': ParagraphStyle('Body', fontName='CN', fontSize=10.5, leading=17.8, textColor=INK, wordWrap='CJK', spaceAfter=9, allowWidows=0, allowOrphans=0),
    'title': ParagraphStyle('Title', fontName='CNBold', fontSize=28, leading=36, textColor=ACC, spaceAfter=8, keepWithNext=True),
    'subtitle': ParagraphStyle('Subtitle', fontName='CNBold', fontSize=13, leading=21, textColor=INK, spaceAfter=9, keepWithNext=True),
    'identity': ParagraphStyle('Identity', fontName='CN', fontSize=10, leading=17, textColor=MUTED, spaceAfter=14, keepWithNext=True),
    'lead': ParagraphStyle('Lead', fontName='CN', fontSize=11, leading=19, textColor=INK, wordWrap='CJK', spaceAfter=13),
    'heading': ParagraphStyle('Heading', fontName='CNBold', fontSize=14, leading=22, textColor=ACC, spaceBefore=14, spaceAfter=8, keepWithNext=True),
    'subheading': ParagraphStyle('Subheading', fontName='CNBold', fontSize=11, leading=18, textColor=INK, spaceBefore=6, spaceAfter=5, keepWithNext=True),
    'caption': ParagraphStyle('Caption', fontName='CN', fontSize=8.8, leading=14, textColor=MUTED, wordWrap='CJK', spaceBefore=5, spaceAfter=11),
    'cell': ParagraphStyle('Cell', fontName='CN', fontSize=9.4, leading=15.2, textColor=INK, wordWrap='CJK'),
    'th': ParagraphStyle('TH', fontName='CNBold', fontSize=9.4, leading=15.2, textColor=colors.white, wordWrap='CJK'),
    'code': ParagraphStyle('Code', fontName='CN', fontSize=9.5, leading=17, textColor=ACC, wordWrap='CJK', borderColor=LINE, borderWidth=.5, borderPadding=10, spaceBefore=4, spaceAfter=13),
}

def norm(text):
    return str(text).replace('\u2011', '-').replace('\u2013', '-').replace('\u2014', '-')

def p(text, style='body'):
    return Paragraph(escape(norm(text)).replace('\n', '<br/>'), styles[style])

def table(block):
    rows = block['rows']
    n = len(rows[0])
    proportions = block.get('widths') or ([.25, .75] if n == 2 else [.25, .45, .30])
    cells = [[p(cell, 'th' if i == 0 else 'cell') for cell in row] for i, row in enumerate(rows)]
    t = Table(cells, colWidths=[CW * x for x in proportions], repeatRows=1, hAlign='LEFT')
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), ACC),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 7), ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
        ('LINEBELOW', (0, 1), (-1, -1), .35, LINE),
    ]))
    return t

def picture(block):
    file = OUT / 'evidence/screenshots' / (block['name'] + '.png')
    with PILImage.open(file) as im:
        iw, ih = im.size
    ratio = min(CW / iw, block.get('height', 205) / ih)
    return KeepTogether([Image(str(file), width=iw * ratio, height=ih * ratio, hAlign='CENTER'), p(block['caption'], 'caption')])

def box(d, x, y, w, h, title, detail):
    d.add(Rect(x, y, w, h, fillColor=colors.HexColor('#F5F6F4'), strokeColor=LINE, strokeWidth=.5))
    d.add(String(x+w/2, y+h-17, title, fontName='CNBold', fontSize=10, textAnchor='middle', fillColor=ACC))
    d.add(String(x+w/2, y+11, detail, fontName='CN', fontSize=8, textAnchor='middle', fillColor=MUTED))

def diagram(kind):
    if kind == 'architecture':
        d = Drawing(CW, 219)
        labels = [('页面与上下文', 'pages / features / LearningProvider'), ('纯领域规则', 'learning / review / backup / lexicon'), ('原子事务仓库', 'IndexedLearningRepository'), ('浏览器本地存储', 'IndexedDB v3 / 正式库与演示库')]
        for i, (title, detail) in enumerate(labels):
            y = 170 - i * 55
            box(d, 43, y, CW-86, 44, title, detail)
            if i < 3:
                d.add(Line(CW/2, y, CW/2, y-11, strokeColor=ACC, strokeWidth=1))
                d.add(Polygon([CW/2, y-11, CW/2-3, y-6, CW/2+3, y-6], fillColor=ACC, strokeColor=ACC))
        return d
    if kind == 'learning':
        d = Drawing(CW, 77)
        for i, (title, detail) in enumerate(zip(['词卡初识', '主动回忆', '翻面核对', '客观测验', '反馈与完成'], ['最多5词一组', '尝试提取记忆', '查看词义词形', '按词性分维度', '重练有上限'])):
            step = CW/5
            box(d, i*step+2, 16, step-10, 46, title, detail)
            if i < 4:
                d.add(String((i+1)*step-4, 34, '>', fontName='CNBold', fontSize=10, fillColor=ACC))
        return d
    if kind == 'fsrs':
        d = Drawing(CW, 124)
        width = (CW-18)/2
        box(d, 0, 54, width, 60, '长期记忆：一词一张卡', 'due / stability / difficulty / reps')
        box(d, width+18, 54, width, 60, '具体弱项：按维度记录', 'meaning / gender / plural / present / case')
        d.add(String(width/2, 31, '回忆 > 翻面 > Again / Hard / Good', fontName='CN', fontSize=8.5, textAnchor='middle', fillColor=INK))
        d.add(String(width+18+width/2, 31, '两个独立后续会话成功才解除', fontName='CN', fontSize=8.5, textAnchor='middle', fillColor=INK))
        d.add(String(CW/2, 7, '客观强化与长期评分分别更新', fontName='CNBold', fontSize=9.5, textAnchor='middle', fillColor=ACC))
        return d
    if kind == 'pwa':
        d = Drawing(CW, 91)
        for i, (title, detail) in enumerate([('首次联网', '加载应用并缓存资源'), ('缓存后离线', '本地学习、复习与保存'), ('发现新版本', '保存完成后确认更新')]):
            step = CW/3
            box(d, i*step+2, 20, step-10, 58, title, detail)
            if i < 2:
                d.add(String((i+1)*step-4, 44, '>', fontName='CNBold', fontSize=11, fillColor=ACC))
        return d
    raise ValueError(kind)

def blocks(items):
    flow = []
    for item in items:
        kind = item['type']
        if kind in ['text', 'subheading']:
            flow.append(p(item['text'], 'body' if kind == 'text' else 'subheading'))
        elif kind == 'table':
            flow.extend([table(item), Spacer(1, 10)])
        elif kind == 'image':
            flow.append(picture(item))
        elif kind == 'diagram':
            flow.extend([diagram(item['name']), Spacer(1, 8)])
        elif kind == 'code':
            flow.append(p('\n'.join(item['lines']), 'code'))
        else:
            raise ValueError(kind)
    return flow

def make(kind, label, filename):
    content = DATA[kind]
    story = [p(content['title'], 'title'), p(content['subtitle'], 'subtitle'), p(content['identity'], 'identity'), p(content['lead'], 'lead')]
    if kind == 'intro':
        story.insert(2, p(DATA['metadata']['competition'], 'identity'))
    story.extend(blocks(content['opening']))
    for section in content['sections']:
        story.append(p(section['title'], 'heading'))
        story.extend(blocks(section['blocks']))
    file = OUT / filename
    doc = SimpleDocTemplate(str(file), pagesize=(W, H), leftMargin=M, rightMargin=M, topMargin=42, bottomMargin=42, title='Wortly '+label, author='Wortly 项目组', subject='德语入门词汇学习PWA：产品与技术')
    doc.build(story)
    reader = PdfReader(file)
    texts = [page.extract_text() or '' for page in reader.pages]
    full = ''.join(texts).replace(' ', '').replace('\n', '')
    assert 1 <= len(reader.pages) <= DATA['layout']['pageLimits'][kind]
    assert '\ufffd' not in full
    for section in content['sections']:
        assert norm(section['title']).replace(' ', '') in full, section['title']
    for unwanted in ['省赛预指导 · 非最终完整版', '参赛者姓名由本人', '线上Manifest仍为旧配色', '业务936b76']:
        assert unwanted.replace(' ', '') not in full, unwanted
    assert '刘莹' in full
    (OUT / 'evidence' / (kind+'-pdf-text.txt')).write_text('\n\n'.join(texts), encoding='utf-8')
    return {'file': filename, 'pages': len(reader.pages), 'bytes': file.stat().st_size, 'sha256': hashlib.sha256(file.read_bytes()).hexdigest(), 'chapterTitlesVerified': True, 'replacementCharacters': 0, 'continuousFlow': True, 'headers': False, 'footers': False}

results = [make('intro', '作品介绍', 'Wortly-作品介绍.pdf'), make('tech', '技术文档', 'Wortly-技术文档.pdf')]
renderSVG.drawToFile(diagram('architecture'), str(OUT / 'evidence/architecture.svg'))
(OUT / 'evidence/pdf-structure-check.json').write_text(json.dumps({'generatedAt': dt.datetime.now(dt.timezone.utc).isoformat(), 'files': results, 'font': 'Microsoft YaHei / YaHei Bold 子集嵌入', 'source': 'materials-source.json', 'visualRenderReview': '另见pdf-validation.json'}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps(results, ensure_ascii=False))
