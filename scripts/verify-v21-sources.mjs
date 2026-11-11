import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const people = [
  '1. Person Singular',
  '2. Person Singular',
  '3. Person Singular',
  '1. Person Plural',
  '2. Person Plural',
  '3. Person Plural',
]
const presentKeys = ['ich', 'du', 'erSieEs', 'wir', 'ihr', 'sieSie']

// 同一HTML表可含多个时态；只接受Präsens标题下的第一列直陈式主句。
export function presentFromRows(rows) {
  const values = {}
  let active = false
  for (const cells of rows) {
    if (cells.length === 1 && cells[0].trim()) {
      if (active) break
      active = cells[0] === 'Präsens'
      continue
    }
    if (!active) continue
    const index = people.indexOf(cells[0])
    if (index < 0) continue
    const form = cells[1]
      ?.split(',')[0]
      ?.replace(/^(?:ich|du|er\/sie\/es|wir|ihr|sie)\s+/, '')
      .trim()
    if (!form || form === '—') continue
    values[presentKeys[index]] = form
  }
  return presentKeys.every((key) => values[key]) ? values : null
}

// 离线对照实际访问事实；不把自动对照标记成人工审核。
export function sourceProblems(entries, evidence) {
  const errors = []
  const additions = entries.filter((entry) => Number(entry.id.slice(3)) > 80)
  if (additions.length !== 120) errors.push('V2.1应有120个新增候选')
  const visits = new Map(
    evidence.dictionary.map((record) => [record.lemma, record]),
  )
  if (visits.size !== 120) errors.push('词典访问证据数量或唯一性不符')
  for (const word of additions) {
    const visit = visits.get(word.lemma)
    const location = evidence.a1.records.find(
      (record) => record.lemma === word.lemma,
    )
    if (
      !visit ||
      visit.httpStatus !== 200 ||
      !/^[a-f0-9]{64}$/.test(visit.sha256)
    ) {
      errors.push(`${word.id}：缺少成功访问及内容哈希`)
      continue
    }
    if (!Number.isFinite(Date.parse(visit.observedAt)))
      errors.push(`${word.id}：访问时间无效`)
    if (
      !word.sources.some(
        (source) =>
          source.url === visit.url && source.recordedAt === visit.observedAt,
      )
    )
      errors.push(`${word.id}：来源与实际访问不匹配`)
    if (!location?.pages.length) errors.push(`${word.id}：缺少A1出现页码`)
    if (word.partOfSpeech === 'adjective') {
      if (!visit.adjective) errors.push(`${word.id}：缺少形容词依据`)
      continue
    }
    if (word.partOfSpeech === 'verb') {
      const flexion = visit.flexion
      if (
        !visit.verb ||
        flexion?.httpStatus !== 200 ||
        !/^[a-f0-9]{64}$/.test(flexion?.sha256 ?? '')
      ) {
        errors.push(`${word.id}：缺少动词正文或完整变位页访问证据`)
        continue
      }
      const parsed = presentFromRows(flexion.presentRows ?? [])
      if (!parsed || word.grammar.present.state !== 'provided') {
        errors.push(`${word.id}：现在时六人称依据不完整`)
        continue
      }
      for (const key of presentKeys)
        if (parsed[key] !== word.grammar.present.value[key])
          errors.push(`${word.id}：${key}现在时与实际来源不匹配`)
      for (const [key, field] of [
        ['ich', 'Präsens_ich'],
        ['du', 'Präsens_du'],
        ['erSieEs', 'Präsens_er, sie, es'],
      ])
        if (
          !visit.templates.some(
            (template) => template[field]?.split(',')[0].trim() === parsed[key],
          )
        )
          errors.push(`${word.id}：${key}与词典正文单数形式不匹配`)
      if (!location.headwordPages?.length)
        errors.push(`${word.id}：动词缺少A1词条定位`)
      if (
        !word.sources.some(
          (source) =>
            source.url === flexion.url &&
            source.recordedAt === flexion.observedAt,
        )
      )
        errors.push(`${word.id}：完整变位来源未登记`)
      continue
    }
    if (word.partOfSpeech !== 'noun') {
      errors.push(`${word.id}：本批只包含名词、动词及形容词`)
      continue
    }
    const gender = { der: 'm', die: 'f', das: 'n' }[word.grammar.article.value]
    const templates = visit.templates.filter((template) =>
      Object.entries(template).some(
        ([key, value]) => key.startsWith('Genus') && value === gender,
      ),
    )
    if (!templates.length) errors.push(`${word.id}：冠词无对应词典性别`)
    if (word.grammar.plural.state === 'provided') {
      const plural = word.grammar.plural.value.replace(/^die /, '')
      if (
        !templates.some((template) =>
          Object.entries(template).some(
            ([key, value]) =>
              key.startsWith('Nominativ Plural') && value === plural,
          ),
        )
      )
        errors.push(`${word.id}：复数与同词性来源不匹配`)
    } else if (
      word.grammar.plural.state !== 'not-applicable' ||
      !word.grammar.pluralDisplayNote
    )
      errors.push(`${word.id}：复数需已核形式或明确教学范围`)
  }
  return errors
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const entries = JSON.parse(
    readFileSync('src/content/lexicon/candidates.json', 'utf8'),
  ).entries
  const evidence = JSON.parse(
    readFileSync('docs/v21-lexicon/source-verification.json', 'utf8'),
  )
  const errors = sourceProblems(entries, evidence)
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else
    console.log(
      '120条候选：60名词的冠词/复数、40动词的正文及六人称现在时、20形容词来源与A1页码对照通过；未改变人工审核状态。',
    )
}
