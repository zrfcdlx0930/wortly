import { readFileSync } from 'node:fs'
import { validateVocabularyProduction } from '../src/content/lexicon/production/index.ts'
import { validateLexicon } from '../src/domain/lexicon/schema.ts'
import { studyLevels } from '../src/domain/lexicon/study-levels.ts'

const json = (name) =>
  JSON.parse(
    readFileSync(
      new URL(`../src/content/lexicon/${name}.json`, import.meta.url),
      'utf8',
    ),
  )
const baseline = validateLexicon(json('candidates'), json('human-reviews'))
if (!baseline.ok) throw new Error(baseline.errors.join('\n'))
const published = new Set(
  baseline.entries
    .filter((entry) => entry.review.status === 'published')
    .map((entry) => entry.id),
)
if (published.size !== 200)
  throw new Error(`既有正式词数量应为 200，实得 ${published.size}`)
const production = validateVocabularyProduction(
  baseline.entries,
  json('v3-pilot'),
)
if (!production.ok) throw new Error(production.errors.join('\n'))
const reviewQueue = production.samples.filter(
  ({ exampleSet }) => exampleSet.review.status === 'draft',
)
for (const level of studyLevels) {
  const samples = reviewQueue.filter(({ entry }) => entry.cefr === level)
  const existing = samples.filter(({ entry }) => published.has(entry.id)).length
  console.log(
    `${level}：新增候选 ${samples.length - existing}，旧词双例句 ${existing}，合计 ${samples.length * 2} 条德中例句待复核`,
  )
}
console.log(
  '原正式词及发布记录沿用 200 条。词条结构、全级稳定 ID、跨级原形、双例句与语法引用检查通过。',
)
