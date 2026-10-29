"""渲染全部PDF页面，检查文字/字体/页数；视觉复核需实际查看生成图。"""
from pathlib import Path
import datetime as dt
import hashlib, json, subprocess, sys
from pypdf import PdfReader
import pdfplumber
from PIL import Image, ImageOps, ImageDraw
from reportlab.pdfbase.ttfonts import TTFont

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'submission'
QA=ROOT/'.competition-local/inbox/pre-guidance-pdf-qa'
QA.mkdir(parents=True,exist_ok=True)
POPLER=Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/Library/bin/pdftoppm.exe'
source=json.loads((OUT/'materials-source.json').read_text('utf-8'))
font=TTFont('CheckCN','C:/Windows/Fonts/msyh.ttc',subfontIndex=0)
def strings(x):
    if isinstance(x,str): yield x
    elif isinstance(x,dict):
        for v in x.values(): yield from strings(v)
    elif isinstance(x,list):
        for v in x: yield from strings(v)
chars=set(''.join(strings(source))).difference('\r\n\t')
missing=[c for c in chars if ord(c) not in font.face.charToGlyph]
if missing: raise RuntimeError('源文档字体缺字：'+repr(missing))
results=[];rendered=[]
for kind,file in [('intro','Wortly-作品介绍.pdf'),('tech','Wortly-技术文档.pdf')]:
    path=OUT/file;reader=PdfReader(path)
    expected=8 if kind=='intro' else 16
    if len(reader.pages)!=expected: raise RuntimeError('页数不符')
    embedded=set();texts=[]
    for page in reader.pages:
        texts.append(page.extract_text() or '')
        for ref in page['/Resources']['/Font'].values():
            f=ref.get_object()
            desc=f.get('/FontDescriptor')
            if desc and desc.get_object().get('/FontFile2'): embedded.add(str(f.get('/BaseFont')))
    if len(embedded)<2: raise RuntimeError('中文正文字体/粗体未确认嵌入')
    if '\ufffd' in ''.join(texts): raise RuntimeError('乱码替换字符')
    outside=[]
    with pdfplumber.open(path) as pdf:
        for i,page in enumerate(pdf.pages):
            for c in page.chars:
                if c['x0']<0 or c['x1']>page.width+1 or c['top']<0 or c['bottom']>page.height+1:outside.append({'page':i+1,'char':c['text']})
    if outside: raise RuntimeError('文本超出页面：'+repr(outside[:5]))
    if kind=='intro':
        alltext=''.join(texts).replace(' ','').replace('\n','')
        for title in ['一、项目详情及使用方式','二、项目亮点','三、AI测试技术落地使用情况','四、项目涉及的关键技术','五、项目相关图片或照片','六、此前发表或获奖情况','七、基于其他项目优化情况']:
            if title not in alltext: raise RuntimeError('缺少表单章节：'+title)
        if path.stat().st_size>=100*1024*1024:raise RuntimeError('作品介绍超过100MB')
    subprocess.run([str(POPLER),'-scale-to','1400','-png',str(path),str(QA/kind)],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    pages=sorted(QA.glob(kind+'-*.png'))
    if len(pages)!=expected: raise RuntimeError('未渲染全部页面')
    rendered+=pages
    results.append({'file':file,'pages':expected,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'embeddedTrueTypeFonts':sorted(embedded),'noReplacementCharacters':True,'textOutsidePage':outside,'renderedPageCount':len(pages)})
for n in range(0,len(rendered),6):
    group=rendered[n:n+6];sheet=Image.new('RGB',(940,2070),'#D8D7D2');draw=ImageDraw.Draw(sheet)
    for j,p in enumerate(group):
        im=Image.open(p).convert('RGB');im.thumbnail((450,655))
        x=15+(j%2)*465;y=30+(j//2)*685
        draw.text((x,y-20),p.stem,fill='black');sheet.paste(im,(x,y))
    sheet.save(QA/f'contact-{n//6+1}.png')
result={'checkedAt':dt.datetime.now(dt.timezone.utc).isoformat(),'files':results,'allSourceCharactersSupported':True,'renderedPages':len(rendered),'introductionSevenItemsPresent':True,'technicalUnder30Pages':True,'introductionUnder100MB':True,'visualReview':'待实际查看全部页联系表与重点单页，不以程序检查冒充视觉通过','reviewer':'Codex自动化与渲染检查，非用户人工验收'}
if '--confirm-visual' in sys.argv:
    result['visualReview']='已查看全部24页联系表，并查看重点单页；未见裁切、重叠或乱码。'
    result['visuallyReviewedPages']=24
(OUT/'evidence/pdf-validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'pdfs':len(results),'pages':len(rendered),'contactSheets':4,'output':'本地收件目录/pre-guidance-pdf-qa','visualReview':result['visualReview']},ensure_ascii=False))
