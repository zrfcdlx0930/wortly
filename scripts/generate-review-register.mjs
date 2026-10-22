import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { entrySnapshot } from '../src/domain/lexicon/approval-policy.ts'
import { validateLexicon } from '../src/domain/lexicon/schema.ts'
import { riskNotes } from '../src/domain/lexicon/quality.ts'
import { themes } from '../src/domain/themes.ts'
import { format } from 'prettier'

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const registry = read('src/content/lexicon/human-reviews.json')
const result = validateLexicon(
  read('src/content/lexicon/candidates.json'),
  registry,
)
if (!result.ok) throw new Error(result.errors.join('\n'))
const accesses = read('docs/content-review/reference-access-phase05.json')
const audit = existsSync('docs/content-review/audit-phase071.json')
  ? read('docs/content-review/audit-phase071.json')
  : null
const batchFolder = 'docs/content-review/reference-batches'
const recent = existsSync(batchFolder)
  ? readdirSync(batchFolder)
      .filter((file) => /^phase071-.*\.json$/.test(file))
      .flatMap((file) => {
        const batch = read(`${batchFolder}/${file}`)
        return batch.humanReview === false && Array.isArray(batch.records)
          ? batch.records
              .filter((record) => record.entryId && record.status)
              .map((record) => ({
                ...record,
                evidenceFile: `reference-batches/${file}`,
              }))
          : []
      })
  : []
const categoryNames = {
  'ready-for-human': '可供人工终审',
  'needs-changes': '需要修改/处理待核语法',
  'missing-evidence': '缺乏证据',
}
if (audit)
  for (const entry of result.entries) {
    const row = audit.entries.find((item) => item.id === entry.id)
    if (
      !row ||
      row.contentVersion !== entry.contentVersion ||
      row.contentSha256 !==
        createHash('sha256').update(entrySnapshot(entry)).digest('hex')
    )
      throw Error(
        '词条正文或来源已改变，请先运行npm run lexicon:audit -- --write，禁止沿用陈旧分组',
      )
  }
const cell = (value) =>
  String(value).replaceAll('|', '\\|').replaceAll('\n', ' ')
const field = (value) =>
  value.state === 'provided'
    ? typeof value.value === 'object'
      ? Object.entries(value.value)
          .map(([key, item]) => `${key}: ${item}`)
          .join('；')
      : value.value
    : `${value.state}：${value.reason}${value.candidate ? ` 候选${value.candidate}` : ''}`
function grammar(entry) {
  const g = entry.grammar
  if (entry.partOfSpeech === 'noun')
    return `冠词${field(g.article)}；性别${field(g.gender)}；复数${field(g.plural)}；${g.pluralDisplayNote ?? ''} ${g.formNote ? field(g.formNote) : ''}`
  if (entry.partOfSpeech === 'verb')
    return `原形${g.infinitive}；现在时（ich/du/erSieEs/wir/ihr/sieSie）：${field(g.present)}；${field(g.usage)}`
  if (entry.partOfSpeech === 'preposition')
    return `支配格${field(g.governs)}；${field(g.usage)}`
  return field(g.usage)
}
let output = '# 80词集中语言核验与来源授权登记表\n\n'
output +=
  '由`npm run lexicon:register-table`从候选JSON、唯一human-reviews.json及实际访问批次生成。不要直接修改自动表；先运行lexicon:audit -- --write更新准备分组，实际批准仍通过既有批量登记。旧10词快照保留在Git历史0953aab，初审反馈见[阶段02记录](../phase02/content-review.md)。\n\n'
output +=
  '全部释义、例句、译文、语法说明为Codex阶段02/05候选撰写；Apfel译文与Wasser显示提示包含用户阶段02初审修订。AI辅助独立起草不保证版权无争议，不等于独立语言审核、授权或A1官方认证。未使用逐词第三方图片/音频。每词原创草稿来源及许可状态从JSON原样摘要。\n\n'
output +=
  '阶段05访问标为历史，不冒充07.1访问；07.1实际返回片段/失败逐项链接到reference-batches。已定位原子词形不等于释义、例句译文、语法范围、A1或使用权已核实；两个域名不自动证明独立。Wiktionary可能引用Duden，独立性均待人工确认；未打开的入口仍是待查。\n\n'
output += `当前总量${result.entries.length}；draft ${result.entries.filter((e) => e.review.status === 'draft').length}；reviewed ${result.entries.filter((e) => e.review.status === 'reviewed').length}；published ${result.entries.filter((e) => e.review.status === 'published').length}。真实审批登记${registry.records.length}条。\n\n`
if (audit) {
  output += '## 07.1集中分组（准备度，不是批准）\n\n'
  for (const [key, label] of Object.entries(categoryNames))
    output += `- **${label}：${audit.categories[key]}词**。${audit.entries
      .filter((entry) => entry.category === key)
      .map((entry) => entry.id + ' ' + entry.lemma)
      .join('、')}。\n`
  output += `\n结构检查错误${audit.structuralErrors.length}项；${audit.examplePairs}组例句为结构配对，语义仍待人工；${audit.questionCount}次测验构造检查通过。当前${audit.publicationBlocked}词仍被发布门槛阻断，不能直接将终审准备组发布。\n\n`
}
for (const theme of themes) {
  const entries = result.entries.filter((entry) => entry.themeId === theme.id)
  output += `## ${theme.name} · ${theme.id} · ${entries.length}词\n\n| ID / 版本 / 状态 | 原形 / 词性 / 中文 | 词形与语法（不适用字段省略） | 自拟例句 / 自拟译文 | 参考入口及实际查阅范围 | 来源与使用权 | 人工核验重点 / 实际审核人日期 | 07.1准备分类与证据缺口 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n`
  for (const entry of entries) {
    const actual = accesses.records.filter(
      (record) => record.lemma === entry.lemma,
    )
    const observed = recent.filter((record) => record.entryId === entry.id)
    const readiness = audit?.entries.find((item) => item.id === entry.id)
    const links = [
      ...entry.sources
        .filter((source) => source.url)
        .map((source) => `[原记录](${source.url})`),
      `[Duden待查入口](https://www.duden.de/suchen/dudenonline/${encodeURIComponent(entry.lemma)})`,
      `[Wiktionary待查](https://de.wiktionary.org/wiki/${encodeURIComponent(entry.lemma)})`,
    ]
    const people = registry.records
      .filter(
        (record) =>
          record.entryId === entry.id &&
          record.contentVersion === entry.contentVersion,
      )
      .map(
        (record) =>
          `${record.kind}：${record.reviewerId} / ${record.performedAt} / ${record.id}`,
      )
    const row = [
      `${entry.id} / ${entry.contentVersion} / ${entry.review.status}`,
      `${entry.lemma} / ${entry.partOfSpeech} / ${entry.meaningsZh.join('；')}`,
      grammar(entry),
      entry.examples
        .map((example) => `${example.de} / ${example.zh}`)
        .join('；'),
      links.join('；') +
        (actual.length
          ? '；历史阶段05：' +
            actual
              .map((record) => `${record.status}（${record.note}）`)
              .join('；')
          : '；历史阶段05未访问') +
        (observed.length
          ? '；07.1：' +
            observed
              .map(
                (record) =>
                  `[${record.source} ${record.status}；定位${Object.keys(record.facts ?? {}).join('/') || '无'}](${record.evidenceFile})`,
              )
              .join('；')
          : '；07.1尚无记录'),
      entry.sources
        .map(
          (source) =>
            `${source.title}：${source.license.status}；${source.license.note}`,
        )
        .join('；'),
      [
        ...riskNotes(entry),
        ...entry.review.pendingChecks,
        people.length
          ? people.join('；')
          : '实际审核人/实际日期：未提供；语言与发布审批待登记',
      ].join('；'),
      readiness
        ? `${categoryNames[readiness.category]}；未核实字段/来源：${readiness.missing.join('、') || '关键词形片段已对照'}；仍须${readiness.manualPending.join('、')}；${readiness.notes.join('；')}`
        : '尚未运行发布准备检查',
    ]
    output += '| ' + row.map(cell).join(' | ') + ' |\n'
  }
  output += '\n'
}
output +=
  '## 发布阻碍\n\n未提供真实逐词人工语言审核、两个来源的实际人工查阅和独立性结论、内容制作方式/相似性核对、使用权依据与发布审批。Wasser、Milch、Musik、Sport仍有待核语法，不能仅清空pendingChecks发布。名词特殊可数义、Name格变化、不规则动词、mit/in/aus支配格、gern/morgen等多义词为重点。登记与发布操作见[流程](README.md)。\n'
writeFileSync(
  'docs/content-review/entry-register.md',
  await format(output, { parser: 'markdown' }),
)
console.log(
  `集中登记表已从实际数据生成：${result.entries.length}词，不生成审核结论。`,
)
