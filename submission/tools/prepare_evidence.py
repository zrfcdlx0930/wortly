"""只读业务源码，整理可核查证据并验证干净目录复现。"""
from pathlib import Path
import datetime as dt
import hashlib, json, shutil, subprocess, time, zipfile, os

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'submission'
EVID = OUT / 'evidence'
EVID.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get('WORTLY_MATERIAL_REF') or json.loads((OUT/'materials-source.json').read_text('utf-8'))['metadata']['businessHead']

def now(): return dt.datetime.now(dt.timezone.utc).isoformat()
def sha(data): return hashlib.sha256(data).hexdigest()
def git(*args): return subprocess.check_output(['git', *args], cwd=ROOT).decode('utf-8').strip()
def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
def clean(s):
    for prefix in [str(ROOT), str(Path.home())]:
        for form in [prefix, prefix.replace('\\','/'), prefix.replace('\\','\\\\')]:
            s=s.replace(form, '[本地目录]')
    return s

pkg=json.loads((ROOT/'package.json').read_text('utf-8'))
words=json.loads((ROOT/'src/content/lexicon/candidates.json').read_text('utf-8'))['entries']
counts={}
for w in words: counts[w['themeId']]=counts.get(w['themeId'],0)+1
history=[]
for row in git('log','--reverse','--format=%H%x09%cI%x09%s').splitlines():
    h,date,title=row.split('\t',2)
    history.append({'hash':h,'date':date,'title':title})
protected=['src','public','scripts','package.json','package-lock.json','vite.config.ts','tsconfig.json','tsconfig.app.json','tsconfig.node.json','playwright.config.ts']
diff=git('diff','--name-only',BASE,'--',*protected)
if diff: raise RuntimeError('业务保护范围已有改动：'+diff)
reports=[]
for name in (os.environ['WORTLY_TEST_REPORTS'].split(',') if os.environ.get('WORTLY_TEST_REPORTS') else ['2026-10-28T13-45-27-679Z-unit.json','2026-10-28T13-49-06-384Z-typecheck.json','2026-10-28T13-51-04-446Z-lint.json','2026-10-28T13-53-02-228Z-build.json','2026-10-28T14-01-00-964Z-e2e.json','2026-10-28T14-10-14-543Z-format.json']):
    file=ROOT/'docs/competition/test-results'/name
    r=json.loads(file.read_text('utf-8'))
    checks=[]
    for s in r.get('sourceFiles',[]):
        if s['file'].startswith('src/') and not '.test.' in s['file']:
            checks.append({'file':s['file'],'matches':sha((ROOT/s['file']).read_bytes())==s['sha256']})
    reports.append({'file':file.relative_to(ROOT).as_posix(),'profile':r['profile'],'exitCode':r['exitCode'],'startedAt':r['startedAt'],'appSourceHashesChecked':len(checks),'appSourceHashesMatch':all(x['matches'] for x in checks)})
audit={'auditedAt':now(),'businessHead':BASE,'branch':git('branch','--show-current'),'initialCommitCount':len(history),'remoteConfigured':bool(git('remote')),'ui':'原卡片布局 + #F5F6F4/#043253/#172B3A/#52616D；目录UI保持回退','entryCount':len(words),'publishedCount':sum(w['review']['status']=='published' for w in words),'themes':counts,'package':pkg,'storage':'原生IndexedDB，数据库版本3；无Dexie依赖','runtimeAI':False,'requiredEnv':[],'businessProtectedPaths':protected,'businessDiff':diff,'historicalReports':reports,'participant':{'mode':'个人赛','school':'广东理工学院','supervisor':'暂无','name':'未提供，不推测'},'publicUrl':'https://wortly.pages.dev/','publicUrlSource':'2026-10-29负责人提供；访问结果另记','thirdPartyExpertCertification':False,'notes':['80词由负责人声明与批准发布，不等于第三方机构认证','正式/演示/测试记录不混用','历史测试引用不冒充本轮重跑','本轮不部署、不推送、不提交表单']}
dump(EVID/'project-audit.json',audit)
(EVID/'git-log.txt').write_text('\n'.join(f"{r['hash']}\t{r['date']}\t{r['title']}" for r in history)+'\n',encoding='utf-8')
milestones=[('01','22cf57f','工程初始化与严格类型配置','package.json / tsconfig.app.json'),('01','371eed7','移除虚构统计、优化桌面布局','src/pages / e2e/ui-layout.spec.ts'),('02','75529ac','词库Schema与审核隔离','src/domain/lexicon/schema.ts'),('02','4c4f6d1','分层词卡与主题内容预览','src/features/lexicon'),('03','047d718','每日新词与分维度测验','src/domain/learning/engine.ts'),('03','e255a7a','IndexedDB与幂等事件','src/storage/learning-repository.ts'),('03','a81a216','学习界面与刷新恢复闭环','src/features/learning'),('04','62bf0b9','真实FSRS与兼容迁移','src/domain/review / src/storage/learning-migration.ts'),('04','be5e4d4','复习暂停恢复与薄弱点强化','src/features/review'),('05','209c0f2','80词草稿、八主题分布','src/content/lexicon/candidates.json'),('06','8ac55d8','完整备份校验与原子恢复','src/domain/backup / src/storage'),('06','99804d3','生产离线、事务回滚与SW更新验证','e2e/integration.spec.ts'),('06','19d5e46','修复学习词卡缺少德语朗读入口','src/features/speech / src/features/learning'),('07.2','d7f9ab1','共享词卡3D交互','src/components/FlipCardSurface.tsx'),('07.3','cbfb03b','朋友包与Chrome/Edge分发验证','scripts/prepare-distribution.mjs'),('07.8','9447c6b','发布前审批机制核对','src/domain/lexicon / docs/content-review'),('07.8','4aa1f4a','80词正式发布与正式学习解锁','src/content/lexicon/candidates.json'),('UI','b13a06b','曾尝试首页/目录改造，后被用户否决','历史版本，不是当前界面'),('UI','9727121','恢复原布局，仅换参考配色','src/styles / src/pages / public/icons')]
rows=[]
for phase,h,claim,code in milestones:
    real=git('rev-parse',h)
    title=git('show','-s','--format=%s',h)
    rows.append(f'| {phase} | `{real[:12]}` | {title} | {claim} | {code} |')
(EVID/'git-evolution.md').write_text('# 真实Git演进\n\n核查业务HEAD：`'+BASE+'`。核查时77条真实提交；材料制作产生的新提交另由Git保存，不回填旧时间。未配置远程仓库，未推送。\n\n| 阶段 | 提交 | 真实提交说明 | 对应功能/结果 | 代码位置 |\n|---|---|---|---|---|\n'+'\n'.join(rows)+'\n\n80词正式转换的实际命令、审批与结果见project/docs/phase078/publication-execution.json及负责人决定。9447c6b本身是其真实历史节点，不将文档索引当作单独发布批准。完整日志见git-log.txt；完整Git对象随包内history/wortly-history.bundle交付。UI02没有作为最终功能宣传。\n',encoding='utf-8')
chains=[('phase03-learning','新词学习与测验',['047d718','e255a7a','a81a216'],'原始需求、领域/存储/界面、实际67项/25项阶段验证；后续用户四项验收','docs/phase03/human-acceptance.md','复数抽查曾抢占错误重练额度，实际先出现65通过2失败，修正后67项通过'),('phase04-fsrs','FSRS与维度强化',['62bf0b9','be5e4d4'],'真实库调用、兼容迁移、暂停恢复；后续用户三项验收','docs/phase04/human-acceptance.md','推荐曾未尊重当日新词目标，代码检查发现后修正并补用例；不伪造先失败测试'),('phase06-integration','备份恢复与离线集成',['8ac55d8','7075cb4','99804d3'],'原子恢复、真实SW双版本与故障回滚、事件统计','docs/phase06/test-results.md','PWA缓存提示异步出现导致桌面溢出，保留失败证据后修正并等待提示稳定')]
sources=[]
raw=EVID/'ai-dialogues';raw.mkdir(exist_ok=True)
sections=['# AI协作证据索引\n\n**三个核心迭代候选已整理；完整原始Prompt链达标状态：待补，不能记作3/3。**\n\n原始任务、有限可见消息、工作摘要、代码与测试是不同证据。以下文件为仓库已有真实记录的原样副本，不是AI新生成的聊天。`.json.txt`保留原JSON字节以便普通文本查看；不是完整客户端导出。\n']
for sid,title,commits,scope,feedback,bug in chains:
    folder=ROOT/'docs/competition/prompt-history'/sid
    files=[folder/'original-prompt.txt',*sorted(folder.glob('visible-messages-*.json'))[:1]]
    copied=[]
    for src in files:
        target=raw/(sid+'-'+('original-prompt.txt' if src.name=='original-prompt.txt' else 'visible-snapshot.json.txt'))
        shutil.copyfile(src,target)
        sources.append({'copy':target.relative_to(OUT).as_posix(),'source':src.relative_to(ROOT).as_posix(),'sha256':sha(src.read_bytes()),'kind':'raw-task' if src.name=='original-prompt.txt' else 'bounded-visible-messages','completeOriginalConversation':False})
        copied.append(target.name)
    sections.append('## '+title+'\n\n- 原始证据副本：'+ '、'.join('`ai-dialogues/'+x+'`' for x in copied)+'。\n- canonical来源：`project/docs/competition/prompt-history/'+sid+'/`，包括work-summary.md（后写摘要，不是原始对话）。\n- 范围：'+scope+'。\n- 用户反馈/验证引用：`project/'+feedback+'`。\n- 真实问题：'+bug+'。\n- 对应提交：'+ '、'.join('`'+git('rev-parse',h)[:12]+'`' for h in commits)+'。\n- **完整对话原始记录：等待用户补充原始对话证据。** 需从真实客户端补齐该迭代最初任务至验证结束，包括中间追问、纠错及工具/附件证据，不依据摘要补写对话。\n')
sections.append('负责人本轮已声明录制三组真实协作视频，未核验路径/时长/完整性，不覆盖或要求重录已有素材。\n')
sections.append('## 最少人工补充\n\n1. 上述三段完整原始聊天及相关真实错误截图/工具输出，逐段核对，不提交整个账号导出。\n2. 至少2分钟真实AI协作录屏；如回顾历史，明确标记历史过程回顾，不演成实时交互。\n3. 视频、录屏隐私和公开仓库权限由负责人确认；本轮不上传或自动申请全账号导出。\n\n其他可引用的真实纠错：德语朗读缺入口见project/docs/competition/prompt-history/phase06-tts-fix/original-prompt.txt与19d5e46；UI否决与颜色恢复见project/docs/competition/prompt-history/ui-palette-restore/，不把被否决方案当最终产品。\n')
(EVID/'ai-collaboration-index.md').write_text('\n'.join(sections),encoding='utf-8')
(raw/'README.md').write_text('# 真实片段，不是完整对话\n\n仅存三组仓库已有任务原文和有限消息快照的原样副本。来源和SHA见../dialogue-sources.json。没有补写示例聊天，没有虚构用户反馈。完整原始对话等待用户补充。\n',encoding='utf-8')
dump(EVID/'dialogue-sources.json',sources)

if '--reproduce' in __import__('sys').argv:
    folder=ROOT/os.environ.get('WORTLY_REPRO_DIR','.competition-local/inbox/pre-guidance-repro')
    folder.mkdir(parents=True,exist_ok=True)
    project=folder/'project'
    if project.exists(): raise RuntimeError('干净复现目录已存在，未覆盖')
    archive=folder/'source.zip'
    subprocess.run(['git','archive','--format=zip','-o',str(archive),BASE],cwd=ROOT,check=True)
    with zipfile.ZipFile(archive) as z: z.extractall(project)
    shutil.copyfile(ROOT/'README.md',project/'README.md')
    node=Path(shutil.which('node'))
    npm=node.parent/'node_modules/npm/bin/npm-cli.js'
    if not npm.exists(): raise RuntimeError('未找到当前Node配套npm-cli.js')
    runs=[];started=now();begin=time.perf_counter()
    for args in [['ci','--no-audit','--no-fund'],['run','build']]:
        at=now();clock=time.perf_counter()
        p=subprocess.run([str(node),str(npm),*args],cwd=project,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,encoding='utf-8',errors='replace')
        output=clean(p.stdout)
        log='reproduce-'+('install' if args[0]=='ci' else 'build')+'.log'
        (EVID/log).write_text(output,encoding='utf-8')
        runs.append({'command':['npm',*args],'execution':'当前Node执行其配套npm-cli.js','startedAt':at,'endedAt':now(),'durationSeconds':round(time.perf_counter()-clock,3),'exitCode':p.returncode,'log':log})
        if p.returncode: break
    dump(EVID/'reproduction.json',{'startedAt':started,'endedAt':now(),'businessHead':BASE,'cleanSourceDirectory':True,'nodeVersion':subprocess.check_output([str(node),'--version']).decode().strip(),'npmCache':'沿用本机缓存，不冒充新电脑冷网络','sourceExport':'真实Git archive；README采用本轮文档工作副本','runs':runs,'durationSeconds':round(time.perf_counter()-begin,3),'passed':all(x['exitCode']==0 for x in runs) and len(runs)==2,'limits':['未计安装Node或下载浏览器的时间','不能保证所有网络10分钟内完成','原始业务源码未改，未读取个人浏览器资料']})
    if any(x['exitCode'] for x in runs): raise RuntimeError('复现命令失败，真实日志已保留')
    print('干净目录安装与构建通过：'+str(round(time.perf_counter()-begin,1))+'秒')
evolution=EVID/'git-evolution.md'
evolution.write_text(evolution.read_text('utf-8').replace('核查时77条真实提交',f'核查时{len(history)}条真实提交'),encoding='utf-8')
print('证据整理完成，业务保护范围无变化。')
