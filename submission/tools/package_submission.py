"""封包只读已提交文件和Git对象；输出到忽略目录，不上传或改写历史。"""
from pathlib import Path
import datetime as dt
import hashlib, json, os, re, shutil, subprocess, sys, zipfile

ROOT=Path(__file__).resolve().parents[2]
RELEASE=ROOT/'.competition-local/releases'
RELEASE.mkdir(parents=True,exist_ok=True)
final='--final' in sys.argv
label='final' if final else 'candidate'
stamp=dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
stage=RELEASE/f'pre-guidance-{label}-{stamp}'
stage.mkdir()
project=stage/'project';project.mkdir()
history=stage/'history';history.mkdir()
def git(*args,cwd=ROOT):return subprocess.check_output(['git',*args],cwd=cwd).decode('utf-8',errors='replace').strip()
def sha(b):return hashlib.sha256(b).hexdigest()
def dump(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def safe_text(s):
    for p in [str(ROOT),str(Path.home())]:
        for v in [p,p.replace('\\','/'),p.replace('\\','\\\\')]:s=s.replace(v,'[本地目录]')
    return s
head=git('rev-parse','HEAD')
business_ref=json.loads((ROOT/'submission/materials-source.json').read_text('utf-8'))['metadata']['businessHead']
package_suffix=os.environ.get('WORTLY_PACKAGE_SUFFIX','')
if git('diff','--name-only',business_ref,'--','src','public','scripts','package.json','package-lock.json','vite.config.ts'):
    raise RuntimeError('业务保护范围有变化，不封包')
pending=subprocess.check_output(['git','status','--porcelain','--untracked-files=all'],cwd=ROOT).decode('utf-8').rstrip('\r\n')
derived={'docs/competition/development-log.md','docs/competition/events.jsonl','docs/competition/evidence-index.md','docs/competition/git-milestones.md'}
pending_names=[line[3:] for line in pending.splitlines()]
if pending and (final or any(name not in derived for name in pending_names)):
    raise RuntimeError('请先真实提交材料；候选包仅允许未提交的四项派生索引，且不混入包内')
files=git('ls-files','-z').split('\0')
selected=[];excluded=[]
for name in files:
    if not name:continue
    p=Path(name)
    # 历史文档PNG由完整bundle保留，避免在便捷源码中重复放约210MB旧截图。
    omit=(name.startswith('.impeccable/') or (name.startswith('docs/') and p.suffix.lower()=='.png'))
    if omit:excluded.append(name);continue
    if any(x in p.parts for x in ['node_modules','dist','.git','.competition-local','playwright-report']):raise RuntimeError('出现不应跟踪的缓存/私有目录')
    if p.name in ['auth.json','credentials.json','.env'] or (p.name.startswith('.env.') and p.name!='.env.example'):raise RuntimeError('疑似凭据文件，不打包')
    target=project/p;target.parent.mkdir(parents=True,exist_ok=True)
    if name in pending_names:
        target.write_bytes(subprocess.check_output(['git','show',head+':'+name],cwd=ROOT))
    else:
        shutil.copyfile(ROOT/p,target)
    selected.append(name)
vocab=json.loads((project/'src/content/lexicon/candidates.json').read_text('utf-8'))['entries']
registry=json.loads((project/'src/content/lexicon/human-reviews.json').read_text('utf-8'))
evidence_refs=[r['evidenceRef'] for r in registry['records']]
evidence_refs += [s['license']['evidenceRef'] for w in vocab for s in w['sources'] if s['license']['status']=='permission-recorded']
for ref in evidence_refs:
    if not (project/ref).is_file():raise RuntimeError('便捷源码缺少运行所需审批证据：'+ref)
bundle=history/'wortly-history.bundle'
export_refs=git('for-each-ref','--format=%(refname)','refs/heads/','refs/tags/').splitlines()
if not export_refs:raise RuntimeError('没有正式分支可导出')
# 仅导出正式分支/标签的全部历史，排除开发工具内部自动快照引用。
subprocess.run(['git','bundle','create',str(bundle),*export_refs,'HEAD'],cwd=ROOT,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
verify=subprocess.run(['git','bundle','verify',str(bundle)],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,encoding='utf-8',errors='replace')
if verify.returncode:raise RuntimeError('Git bundle核验失败')
cloned=RELEASE/f'verify-history-{label}-{stamp}'
subprocess.run(['git','clone','--no-checkout',str(bundle),str(cloned)],cwd=ROOT,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
if git('rev-parse','HEAD',cwd=cloned)!=head:raise RuntimeError('bundle恢复HEAD不符')
commits=int(git('rev-list','--count','HEAD'));restored=int(git('rev-list','--count','HEAD',cwd=cloned))
if restored!=commits:raise RuntimeError('bundle恢复提交数量不符')
original='docs/competition/prompt-history/pre-guidance-20261031/original-prompt.txt'
integrity=json.loads((ROOT/Path(original).with_name('integrity.json')).read_text('utf-8'))
restored_prompt=subprocess.check_output(['git','show',head+':'+original],cwd=cloned)
if sha(restored_prompt)!=integrity['sha256']:raise RuntimeError('从bundle恢复的原始Prompt字节哈希不符')
for item in json.loads((ROOT/'submission/evidence/dialogue-sources.json').read_text('utf-8')):
    data=subprocess.check_output(['git','show',head+':submission/'+item['copy']],cwd=cloned)
    if sha(data)!=item['sha256']:raise RuntimeError('对话原样副本从bundle恢复后哈希不符')
credential=re.compile(rb'(?:sk-proj-[A-Za-z0-9_-]{40,}|ghp_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16})')
hits=[]
for name in selected:
    if Path(name).suffix.lower() in ['.ts','.tsx','.mjs','.js','.json','.md','.txt','.yml','.yaml']:
        if credential.search((project/name).read_bytes()):hits.append(name)
if hits:raise RuntimeError('疑似密钥值，需核查文件：'+', '.join(hits))
start='''# Wortly省赛预指导材料（非最终完整版）

先查看project/submission/Wortly-作品介绍.pdf（3页），技术文档6页。
个人赛；广东理工学院；指导教师刘莹；姓名由参赛者本人填表。

## 体验和复现

进入project目录，按README安装Node.js24+依赖并启动：
```
npm ci --no-audit --no-fund
npm run dev
```
无需.env、账号或AI API Key。网页只是浏览器应用，勿直接双击index.html测试离线。

history/wortly-history.bundle包含完整真实Git提交、源码和历史截图。便捷project导出没有.git，npm安装会跳过钩子；需核对历史可在project目录执行：
```
git clone ../history/wortly-history.bundle ../Wortly-history
```
便捷导出移除历史文档PNG重复副本与设计工具缓存，业务源码/图标/许可与本次当前截图保留；完整文件可从bundle恢复。

## 本人仍需完成

本包没有演示视频，三个完整原始聊天仍待补，只有真实任务/有限片段和索引。
请本人录制5-8分钟MP4，至少2分钟真实AI协作；上传本ZIP至主流网盘取得有效链接/提取码，表单第5项填网盘链接、第6项上传作品介绍PDF。
网站https://wortly.pages.dev/首页已核验200，但仍旧配色，线上Git版本未知，本轮未更新。
源码仓库：https://github.com/zrfcdlx0930/wortly。发表/获奖声明及最终提交回执由本人核对。不要把预指导包当正式省赛最终完整版。
'''
(stage/'开始阅读.md').write_text(start,encoding='utf-8')
items=[]
for f in sorted(stage.rglob('*')):
    if f.is_file():items.append({'file':f.relative_to(stage).as_posix(),'bytes':f.stat().st_size,'sha256':sha(f.read_bytes())})
manifest={'generatedAt':dt.datetime.now(dt.timezone.utc).isoformat(),'status':'非最终完整版','packageKind':label,'businessHead':business_ref,'materialsHead':head,'gitCommitCount':commits,'gitBundleVerified':True,'gitRestoredCommitCount':restored,'gitRestoredHeadMatches':True,'originalPromptByteHashRestored':True,'dialogueCopiesByteHashesRestored':True,'rawProjectFiles':len(selected),'excludedHistoricalPngAndToolFiles':len(excluded),'exclusionNote':'历史文档图片仍完整保存在真实Git bundle中；无业务资源缺失','credentialPatternHits':hits,'files':items,'videoPresent':False,'completePromptChainsConfirmed':False,'selfHashNote':'ZIP自身哈希在旁边校验文件，避免自引用；此清单不列自身。'}
dump(stage/'VALIDATION.json',manifest)
package_date=json.loads((ROOT/'submission/materials-source.json').read_text('utf-8'))['metadata']['date'].replace('-','')
name='Wortly-省赛预指导-非最终完整版-'+package_date+('' if final else '-候选')+package_suffix+'.zip'
archive=RELEASE/name
if archive.exists():raise RuntimeError('同名包已存在，未覆盖，请人工保留版本')
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for f in sorted(stage.rglob('*')):
        if f.is_file():z.write(f,f.relative_to(stage).as_posix())
with zipfile.ZipFile(archive) as z:
    if z.testzip() is not None:raise RuntimeError('ZIP CRC校验失败')
    names=z.namelist()
    if any('node_modules/' in x or '/.git/' in x or 'project/dist/' in x for x in names):raise RuntimeError('ZIP混入缓存')
extract=RELEASE/f'verify-extract-{label}-{stamp}'
if not str(extract.resolve()).startswith(str(RELEASE.resolve())+os.sep):raise RuntimeError('解压路径越界')
ps=lambda s:"'"+str(s).replace("'","''")+"'"
command='Expand-Archive -LiteralPath '+ps(archive)+' -DestinationPath '+ps(extract)
pwsh=shutil.which('pwsh')
if not pwsh:
    bundled=Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/native/powershell/pwsh.exe'
    if bundled.exists():pwsh=str(bundled)
if not pwsh:raise RuntimeError('需要本轮已验证的PowerShell7原生Expand-Archive；未自动安装')
extraction=subprocess.run([pwsh,'-NoProfile','-NonInteractive','-Command',command],stdout=subprocess.PIPE,stderr=subprocess.PIPE,encoding='utf-8',errors='replace',creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
if extraction.returncode:raise RuntimeError('PowerShell7解压失败：'+safe_text(extraction.stderr))
for item in items:
    actual=extract/item['file']
    if not actual.is_file() or sha(actual.read_bytes())!=item['sha256']:raise RuntimeError('解压哈希不符：'+item['file'])
if json.loads((extract/'VALIDATION.json').read_text('utf-8'))['materialsHead']!=head:raise RuntimeError('清单HEAD不符')
result={**{k:v for k,v in manifest.items() if k!='files'},'archive':name,'archiveBytes':archive.stat().st_size,'archiveSha256':sha(archive.read_bytes()),'archiveEntries':len(names),'nativeWindowsExtraction':True,'extractedFilesHashVerified':len(items),'crcVerified':True,'exportedGitRefs':export_refs,'internalToolRefsExcluded':True,'bundleOutput':safe_text(verify.stdout),'businessCodeUnmodified':True}
report=RELEASE/('Wortly-封包验证-'+label+package_suffix+'.json');dump(report,result)
(RELEASE/(name+'.sha256')).write_text(result['archiveSha256']+'  '+name+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False,indent=2))
