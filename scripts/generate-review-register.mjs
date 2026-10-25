import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { entrySnapshot } from '../src/domain/lexicon/approval-policy.ts'
import { validateLexicon } from '../src/domain/lexicon/schema.ts'
import { themes } from '../src/domain/themes.ts'
import { partOfSpeechLabel } from '../src/features/lexicon/labels.ts'
import { format } from 'prettier'

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const digest = (entry) =>
  createHash('sha256').update(entrySnapshot(entry)).digest('hex')
const registry = read('src/content/lexicon/human-reviews.json')
const result = validateLexicon(
  read('src/content/lexicon/candidates.json'),
  registry,
)
if (!result.ok) throw Error(result.errors.join('\n'))
const args = process.argv.slice(2)
if (
  args.length &&
  (args.length !== 2 ||
    args[0] !== '--phase' ||
    !['071', '075'].includes(args[1]))
)
  throw Error('仅支持--phase 071或075')
const phase =
  args[1] ??
  (existsSync('docs/content-review/audit-phase075.json') ? '075' : '071')
const auditFile = `docs/content-review/audit-phase${phase}.json`
if (!existsSync(auditFile))
  throw Error('请先运行npm run lexicon:audit -- --write')
const audit = read(auditFile)
const language =
  phase === '075' &&
  existsSync('docs/content-review/language-review-phase075.json')
    ? read('docs/content-review/language-review-phase075.json')
    : null
const a1 =
  phase === '075' &&
  existsSync('docs/content-review/a1-reference-phase075.json')
    ? read('docs/content-review/a1-reference-phase075.json').records
    : []
const feedback =
  phase === '075' &&
  existsSync('docs/content-review/changes-phase075-feedback.json')
for (const entry of result.entries) {
  const row = audit.entries.find((item) => item.id === entry.id)
  const note = language?.entries.find((item) => item.id === entry.id)
  if (
    !row ||
    row.contentVersion !== entry.contentVersion ||
    row.contentSha256 !== digest(entry) ||
    (language && (!note || note.contentSha256 !== digest(entry)))
  )
    throw Error(
      '词条正文/来源或AI初核快照已改变，请先更新审计与初核记录，禁止沿用陈旧分组',
    )
}
const evidenceFiles = audit.evidenceFiles ?? []
const observations = evidenceFiles.flatMap((file) => {
  if (
    !file.startsWith('docs/content-review/reference-batches/') ||
    file.includes('..')
  )
    throw Error('来源路径不在既有审核目录内')
  const batch = read(file)
  return batch.humanReview === false && Array.isArray(batch.records)
    ? batch.records.map((record) => ({
        ...record,
        evidenceFile: file.replace('docs/content-review/', ''),
        phase: batch.phase,
      }))
    : []
})
const labels = {
  noun: '名词',
  verb: '动词',
  adjective: '形容词',
  adverb: '副词用法',
  preposition: '介词',
}
const categories = {
  'ready-for-human': '可集中终审',
  'needs-changes': feedback ? '待独立语法核验' : '需人工决定',
  'missing-evidence': '仍有证据缺口',
}
const cases = {
  dative: '第三格',
  accusative: '第四格',
  genitive: '第二格',
  nominative: '第一格',
}
const personNames = { erSieEs: 'er/sie/es', sieSie: 'sie/Sie' }
const cell = (value) =>
  String(value).replaceAll('|', '\\|').replaceAll('\n', ' ')
const field = (value) =>
  value.state === 'provided'
    ? Array.isArray(value.value)
      ? value.value.map((item) => cases[item] ?? item).join(' / ')
      : typeof value.value === 'object'
        ? Object.entries(value.value)
            .map(([key, item]) => `${personNames[key] ?? key} ${item}`)
            .join(' / ')
        : value.value
    : `${{ 'pending-verification': '待核', missing: '缺失', 'no-form': '本义无该形式', 'not-applicable': '不适用' }[value.state]}：${value.candidate ?? value.reason}`
function grammar(entry) {
  const g = entry.grammar
  if (entry.partOfSpeech === 'noun')
    return `冠词 ${field(g.article)}；${{ masculine: '阳性', feminine: '阴性', neuter: '中性' }[g.gender.value] ?? field(g.gender)}；复数 ${field(g.plural)}。${g.pluralDisplayNote ?? ''} ${g.formNote ? field(g.formNote) : ''}`
  if (entry.partOfSpeech === 'verb')
    return `现在时 ${field(g.present)}。${field(g.usage)}`
  if (entry.partOfSpeech === 'preposition')
    return `支配 ${field(g.governs)}。${field(g.usage)}`
  return field(g.usage)
}
const row = (values) => '| ' + values.map(cell).join(' | ') + ' |\n'
let output = '# 80词集中语言核验与来源授权登记表\n\n'
output += `阶段${audit.phase}；由现有lexicon:register-table按实际候选、审计和唯一human-reviews.json生成。不要手改自动表，也不要将本表当作批准记录。[审计](audit-phase${phase}.json) · [审核流程](README.md) · [07.5修改原值与理由](changes-phase075.json)。\n\n`
output +=
  '**四层结论必须分开：自动检查通过 ≠ 外部事实已定位 ≠ 等待人工终审 ≠ 已获人工批准。** 两个网站不自动证明独立，释义/例句/译文的AI初核不替代人工。'
output += `当前状态：draft ${result.entries.filter((entry) => entry.review.status === 'draft').length}、reviewed ${result.entries.filter((entry) => entry.review.status === 'reviewed').length}、published ${result.entries.filter((entry) => entry.review.status === 'published').length}；真实审批${registry.records.length}条。本工具不产生审批或状态升级。\n\n`
output += `结构错误${audit.structuralErrors.length}；${audit.examplePairs}组例句/译文结构配对；${audit.questionCount}次测验构造与答案字段一致。结构或字段比对不等于语义正确或A1认证。\n\n`
output += feedback
  ? '## 教学范围已落实，独立核验仍待完成\n\n'
  : '## 先看需要你决定的事项\n\n'
for (const [category, label] of Object.entries(categories))
  output += `- **${label}：${audit.categories[category]}词**。${audit.entries
    .filter((entry) => entry.category === category)
    .map((entry) => entry.id + ' ' + entry.lemma)
    .join('、')}。\n`
output += feedback
  ? '\n用户已选择方案A：4词卡片采用日常义且通常不用复数，特殊形式仅保留[内部原值与证据](changes-phase075-feedback.json)，不进入普通A1复数题；原pending未升级。früh/spät已按形容词（本例作状语）展示。教学范围与文本反馈已落实，不代表独立语言、来源使用权或发布批准；4个pending字段仍等待独立核验。\n\n'
  : '\n四个疑难词的特殊复数形式已有外部线索，但日常义项、特殊形式如何展示/是否考查仍待你决定；原pending及已有候选完整保留，Sport原未填写candidate仍保持未填写。früh/spät的词典词类与本项目用法标签口径待决定。不得靠清空待核项或批量改true发布。\n\n'
if (language && !feedback)
  output +=
    '本轮逐条AI初核未发现必须改写原81组例句、译文或中文释义的明确错误；仅作4处用法说明澄清，原例句不变。[制作方式与局部同句检查](language-review-phase075.json)。原稿记录为Codex/AI辅助起草，Apfel译文与Wasser提示含既有用户初审修订；这不是原创性或使用权保证。当前未复制词典完整释义、例句、图片、音频或整份词表。\n\n'
if (feedback)
  output +=
    '本次按用户明确反馈修订13词：5处中文例句译文、gern释义顺序、antworten用法及6词展示范围；全部德语例句保持不变。修改是用户指导下的文本编辑，不是独立语言或使用权批准。旧AI初核和旧审计快照保留为before-feedback文件；外部访问证据原样沿用，本轮没有重复抓取。[反馈原文](../competition/prompt-history/phase075-feedback/original-prompt.txt) · [变更及原值](changes-phase075-feedback.json)。\n\n'
if (a1.length)
  output += `歌德官方A1词表本轮返回片段中有${a1.filter((record) => record.page).length}/80词的原形出现线索，其中${a1.filter((record) => record.result === 'headed-line-found').length}条为自动识别的行首词条线索；其余可能只是主题/例句出现。未定位：${a1
    .filter((record) => !record.page)
    .map(
      (record) =>
        result.entries.find((entry) => entry.id === record.entryId).lemma,
    )
    .join(
      '、',
    )}。未定位不等于非A1，是否作为A1主题拓展仍需人工判断；同一词的其他义项也不自动为A1。[实际定位](a1-reference-phase075.json)。\n\n`
for (const theme of themes) {
  const entries = result.entries.filter((entry) => entry.themeId === theme.id)
  output += `## ${theme.name} · ${theme.id} · ${entries.length}词\n\n`
  output +=
    '| ID / 德语 / 词性 / 内容版本 | 中文释义 | 关键语法 | 自拟德语例句 | 自拟中文译文 | 审核结果与人工重点 |\n| --- | --- | --- | --- | --- | --- |\n'
  for (const entry of entries) {
    const readiness = audit.entries.find((item) => item.id === entry.id),
      note = language?.entries.find((item) => item.id === entry.id)
    output += row([
      `${entry.id} · ${entry.lemma}（${entry.partOfSpeech === 'adjective' ? partOfSpeechLabel(entry) : labels[entry.partOfSpeech]}）· v${entry.contentVersion}`,
      entry.meaningsZh.join('；'),
      grammar(entry),
      entry.examples.map((example) => example.de).join(' / '),
      entry.examples.map((example) => example.zh).join(' / '),
      `${categories[readiness.category]}；自动结构通过；${entry.review.status === 'draft' ? (note?.issue ?? '语义、译文与使用权待人工终核') : '实际语言/发布批准见已登记记录'}；${{ draft: 'draft，未升级/未发布', reviewed: 'reviewed，未发布', published: 'published，已获实际发布批准' }[entry.review.status]}`,
    ])
  }
  output +=
    '\n<details>\n<summary>查看本主题的具体来源、核实字段、A1线索与授权待办</summary>\n\n| ID | 实际已读取的来源与字段 | A1参考线索 | 仍需人工确认 / 审批状态 |\n| --- | --- | --- | --- |\n'
  for (const entry of entries) {
    const readiness = audit.entries.find((item) => item.id === entry.id)
    const refs = observations.filter(
      (record) =>
        record.entryId === entry.id &&
        record.lemma === entry.lemma &&
        record.status === 'read-facts',
    )
    const providers = [...new Set(refs.map((record) => record.source))]
    const chosen = providers.map(
      (provider) =>
        refs
          .filter((record) => record.source === provider)
          .sort(
            (a, b) =>
              Object.keys(b.facts).length - Object.keys(a.facts).length ||
              String(b.observedAt).localeCompare(String(a.observedAt)),
          )[0],
    )
    const dual = readiness.fields.filter(
      (fact) =>
        new Set(fact.urls.map((url) => new URL(url).hostname)).size >= 2,
    ).length
    const a1row = a1.find((record) => record.entryId === entry.id)
    const people = registry.records.filter(
      (record) =>
        record.entryId === entry.id &&
        record.contentVersion === entry.contentVersion,
    )
    output += row([
      entry.id,
      chosen
        .map(
          (record) =>
            `[${record.source} · ${record.phase}实际记录](${record.requestedUrl})（${Object.keys(record.facts).join('/')}；[定位](${record.evidenceFile})）`,
        )
        .join('；') +
        `；逐字段双提供方 ${dual}/${readiness.fields.length}。` +
        (readiness.missing.length
          ? '未齐：' + readiness.missing.join('、')
          : '基础字段已定位，不等于完整语言批准'),
      a1row?.page
        ? `[P${a1row.page} · ${a1row.result === 'headed-line-found' ? '行首线索' : '片段出现'}](https://www.goethe.de/pro/relaunch/prf/de/A1_SD1_Wortliste_02.pdf)`
        : '本轮返回未定位，保留人工范围判断',
      people.length
        ? people
            .map(
              (record) =>
                `${record.kind} / ${record.reviewerId} / ${record.performedAt}`,
            )
            .join('；')
        : '实际审核人/时刻未提供；语言、来源独立性、原创制作/相似性及使用权均待确认；无人工批准',
    ])
  }
  output += '\n</details>\n\n'
}
output +=
  '## 如何集中审核，避免80次命令\n\n教学范围选择与文本编辑不代替独立语言核验。请按本表实际待核项及5个A1未定位项集中审核；实际审核人、时刻、来源独立性和使用权仍须真实提供。发布批准另行明确，不能用本次文本反馈代替。\n\n现有命令一次为整组生成空审批模板：\n\n```powershell\nnpm run lexicon:audit -- --write\nnpm run lexicon:register-table\nnpm run lexicon:review -- template --ids-file docs/content-review/review-ready-ids.json --output .competition-local/inbox/phase075-feedback-batch.json\n```\n\nreview-ready-ids仅是准备组，不是批准组。正文版本已经变化，旧模板不得沿用；模板中的人工通过、独立来源、使用权及实际人/时刻必须来自真实确认，不能自动填。未经确认不运行transition --apply。全80词目前仍被正式发布门槛阻断，正式学习为空属于预期；朋友正式模式测试要等真实审核、发布批准并重建以后。\n'
writeFileSync(
  'docs/content-review/entry-register.md',
  await format(output, { parser: 'markdown' }),
)
console.log(
  `集中表已更新：${result.entries.length}词，${audit.phase}；不产生人工批准。`,
)
