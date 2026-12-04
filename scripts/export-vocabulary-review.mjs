import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateVocabularyProduction } from '../src/content/lexicon/production/index.ts'
import { validateLexicon } from '../src/domain/lexicon/schema.ts'
import { studyLevels } from '../src/domain/lexicon/study-levels.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const readLexicon = (name) =>
  JSON.parse(
    readFileSync(join(root, 'src/content/lexicon', name + '.json'), 'utf8'),
  )
const baseline = validateLexicon(
  readLexicon('candidates'),
  readLexicon('human-reviews'),
)
if (!baseline.ok) throw new Error(baseline.errors.join('\n'))
const vocabulary = validateVocabularyProduction(
  baseline.entries,
  readLexicon('v3-pilot'),
)
if (!vocabulary.ok) throw new Error(vocabulary.errors.join('\n'))

const head = execFileSync('git', ['rev-parse', 'HEAD'], {
  cwd: root,
  encoding: 'utf8',
}).trim()
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const folder = join(root, '.competition-local', 'vocabulary-review-' + stamp)
const batchSize = 50
const sources = new Map()
const batchIndex = []
const batchLog = []

// 只转义 Markdown 表格字段，不变更原德文、译文或来源字串。
const cell = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('|', '&#124;')
    .replaceAll(/\r?\n/g, ' ')
const row = (values) => '| ' + values.join(' | ') + ' |'
const table = (headers, rows) =>
  [row(headers), row(headers.map(() => '---')), ...rows.map(row)].join('\n')
const pair = ({ de, zh }) => cell(de) + '<br>' + cell(zh)
const write = (name, body) =>
  writeFileSync(join(folder, name), body + '\n', {
    encoding: 'utf8',
    flag: 'wx',
  })

mkdirSync(join(root, '.competition-local'), { recursive: true })
mkdirSync(folder)
for (const level of studyLevels) {
  mkdirSync(join(folder, level))
  const samples = vocabulary.samples
    .filter(({ entry }) => entry.cefr === level)
    .sort((a, b) => a.entry.id.localeCompare(b.entry.id))
  for (let offset = 0; offset < samples.length; offset += batchSize) {
    const batch = level + '-' + String(offset / batchSize + 1).padStart(2, '0')
    const slice = samples.slice(offset, offset + batchSize)
    const span = slice[0].entry.id + ' ～ ' + slice.at(-1).entry.id
    const file = level + '/' + batch + '.md'
    const rows = slice.map(({ entry, exampleSet }) => {
      const key = JSON.stringify(entry.sources)
      let source = sources.get(key)
      if (!source) {
        source = {
          id: 'S' + String(sources.size + 1).padStart(3, '0'),
          records: entry.sources,
        }
        sources.set(key, source)
      }
      return [
        entry.id,
        cell(entry.lemma),
        entry.partOfSpeech,
        entry.meaningsZh.map(cell).join('；'),
        entry.collocations.map(pair).join('<br>'),
        pair(exampleSet.basic),
        pair(exampleSet.advanced),
        [
          ...new Set([
            ...exampleSet.basic.grammarPointIds,
            ...exampleSet.advanced.grammarPointIds,
          ]),
        ].join('、'),
        entry.contentVersion + ' / ' + exampleSet.exampleSetVersion,
        entry.review.status + ' / ' + exampleSet.review.status,
        [entry.review.humanReviewId, entry.review.publicationApprovalId]
          .filter(Boolean)
          .map(cell)
          .join('<br>'),
        '[' + source.id + '](../sources.md#' + source.id.toLowerCase() + ')',
      ]
    })
    write(
      file,
      [
        '# ' + batch + ' · ' + slice.length + ' 词',
        '[返回目录](../README.md) · [填写审核记录](../review-log.md)',
        '词条与例句版本、状态按「词条 / 双例句」排列。既有审批引用对应词条版本。',
        table(
          [
            '词条 ID',
            '德语词头',
            '词性',
            '中文释义',
            '德中搭配',
            '基础例句与译文',
            '进阶例句与译文',
            '语法点 ID',
            '内容版本',
            '当前状态',
            '既有审批引用',
            '词条来源',
          ],
          rows,
        ),
      ].join('\n\n'),
    )
    batchIndex.push(['[' + batch + '](' + file + ')', slice.length, span])
    batchLog.push([
      '[' + batch + '](' + file + ')',
      slice.length,
      '',
      '',
      '',
      '',
      '',
    ])
  }
  console.log(
    level + '：' + samples.length + ' 词，' + samples.length * 2 + ' 组例句',
  )
}

write(
  'sources.md',
  [
    '# 词条来源与许可记录',
    '[返回目录](README.md) · [词汇来源及使用范围](../../docs/v3-vocabulary/README.md#来源及使用范围) · [批次生产记录](../../docs/v3-vocabulary/production.md)',
    '以下按现有词条来源归组。原 200 词沿用原词条来源和审批引用，增补搭配及双例句的编写范围见批次生产记录。',
    ...Array.from(
      sources.values(),
      ({ id, records }) =>
        '## ' +
        id +
        '\n\n' +
        table(
          [
            '来源',
            '类型',
            '链接',
            '登记时间',
            '使用范围',
            '许可状态',
            '许可说明',
            '许可凭据',
          ],
          records.map(({ title, type, url, recordedAt, use, license }) =>
            [
              title,
              type,
              url,
              recordedAt,
              use,
              license.status,
              license.note,
              license.evidenceRef,
            ].map(cell),
          ),
        ),
    ),
  ].join('\n\n'),
)

write(
  'review-log.md',
  [
    '# 审核进度与修订记录',
    '[返回目录](README.md)',
    '按实际检查填写审核人、日期及已核词数。批次结果可填「进行中」「待修订」「待复核」「逐项复核完成」。每个问题单独占一行，同一词可记录多行。复核结果关联真实修订提交或凭据。',
    '## 批次进度',
    table(
      [
        '批次',
        '总词数',
        '审核人',
        '审核日期',
        '已核词数',
        '结果',
        '下次继续的词条 ID',
      ],
      batchLog,
    ),
    '## 问题与修订',
    table(
      [
        '批次',
        '词条 ID',
        '被审版本',
        '问题字段',
        '原文与问题',
        '核查依据',
        '建议修订',
        '实际修订与提交',
        '复核结论、人员与日期',
      ],
      [Array(9).fill('')],
    ),
  ].join('\n\n'),
)

write(
  'README.md',
  [
    '# V3-09A 分级词汇审阅',
    '导出时 HEAD：' + head,
    '按词条 ID 排序，每 50 词一批。打开一个批次核对释义、词性、搭配和两组德中例句，在审核记录中填写进度及问题。',
    '[填写审核记录](review-log.md) · [词条来源与许可](sources.md) · [项目审阅说明](../../docs/v3-vocabulary/review.md)',
    table(['批次', '词数', '词条 ID 范围'], batchIndex),
  ].join('\n\n'),
)

console.log('审阅包：' + folder)
