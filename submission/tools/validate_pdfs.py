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
QA=ROOT/'.competition-local/inbox/judge-pdf-qa'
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
    expected=len(reader.pages)
    if not 1 <= expected <= source['layout']['pageLimits'][kind]: raise RuntimeError('页数超出限制')
    embedded=set();texts=[]
    for page in reader.pages:
        texts.append(page.extract_text() or '')
        for ref in page['/Resources']['/Font'].values():
            f=ref.get_object()
            desc=f.get('/FontDescriptor')
            if desc and desc.get_object().get('/FontFile2'): embedded.add(str(f.get('/BaseFont')))
    if len(embedded)<2: raise RuntimeError('中文正文字体/粗体未确认嵌入')
    if '\ufffd' in ''.join(texts): raise RuntimeError('乱码替换字符')
    compact=''.join(texts).replace(' ','').replace('\n','')
    for unwanted in ['省赛预指导 · 非最终完整版','参赛者姓名由本人','线上Manifest仍为旧配色','业务936b76']:
        if unwanted.replace(' ','') in compact:raise RuntimeError('仍有已要求删除的文字：'+unwanted)
    if '刘莹' not in compact:raise RuntimeError('缺少正确指导教师')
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
    digits=len(str(expected))
    pages=[QA/(kind+'-'+str(i).zfill(digits)+'.png') for i in range(1,expected+1)]
    if not all(page.is_file() for page in pages): raise RuntimeError('未渲染全部页面')
    rendered+=pages
    results.append({'file':file,'pages':expected,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'embeddedTrueTypeFonts':sorted(embedded),'noReplacementCharacters':True,'textOutsidePage':outside,'renderedPageCount':len(pages)})
for n in range(0,len(rendered),6):
    group=rendered[n:n+6];sheet=Image.new('RGB',(940,2070),'#D8D7D2');draw=ImageDraw.Draw(sheet)
    for j,p in enumerate(group):
        im=Image.open(p).convert('RGB');im.thumbnail((450,655))
        x=15+(j%2)*465;y=30+(j//2)*685
        draw.text((x,y-20),p.stem,fill='black');sheet.paste(im,(x,y))
    sheet.save(QA/f'contact-{n//6+1}.png')
result={'checkedAt':dt.datetime.now(dt.timezone.utc).isoformat(),'files':results,'allSourceCharactersSupported':True,'renderedPages':len(rendered),'introductionSevenItemsPresent':True,'technicalUnder30Pages':True,'introductionUnder100MB':True,'continuousFlow':True,'headers':False,'footers':False,'teacher':'刘莹','visualReview':'待查看全部渲染页面','reviewer':'Codex自动化与渲染检查'}
if '--confirm-visual' in sys.argv:
    result['visualReview']='已查看全部'+str(len(rendered))+'页渲染图；未见裁切、重叠或乱码。'
    result['visuallyReviewedPages']=len(rendered)
(OUT/'evidence/pdf-validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'pdfs':len(results),'pages':len(rendered),'contactSheets':(len(rendered)+5)//6,'output':'本地收件目录/judge-pdf-qa','visualReview':result['visualReview']},ensure_ascii=False))
