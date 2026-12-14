import fs from 'node:fs'
import { publishedEntries } from '../../src/domain/lexicon/schema.ts'
import { buildBetaVocabulary } from '../../src/content/lexicon/production/beta-vocabulary.ts'
const read = (name) =>
  JSON.parse(fs.readFileSync('src/content/lexicon/' + name + '.json', 'utf8'))
const { entries, byLevel } = buildBetaVocabulary(
  publishedEntries(read('candidates'), read('human-reviews')),
)

import { createHash } from 'node:crypto'
const selected = {
  A1: ['Apfel', 'Straße', 'schön', 'Frühstück', 'aufstehen'],
  A2: ['Umzug', 'Ermäßigung', 'Krankenhaus', 'aufpassen', 'vereinbaren'],
  B1: ['Voraussetzung', 'zuverlässig', 'zustimmen', 'aussprechen', 'überhaupt'],
  B2: [
    'Umsetzung',
    'beeinträchtigen',
    'Entwicklungspotenzial',
    'präzisieren',
    'verhältnismäßig',
  ],
}
const targets = entries.flatMap((word) => {
  const article = word.grammar.article?.value
  const term =
    word.partOfSpeech === 'noun' && article
      ? article + ' ' + word.lemma
      : word.lemma
  if (word.examples.length !== 2) throw Error(word.id)
  return [term, ...word.examples.map((e) => e.de)].map((text, i) => ({
    id: word.id,
    level: word.cefr,
    lemma: word.lemma,
    version: word.contentVersion,
    slot: ['word', 'basic', 'advanced'][i],
    text,
    hash: createHash('sha256').update(text).digest('hex'),
  }))
})
const sample = targets.filter((t) => selected[t.level].includes(t.lemma))
if (
  sample.length !== 60 ||
  Object.keys(selected).some(
    (level) => sample.filter((t) => t.level === level).length !== 15,
  )
)
  throw Error('抽样不符合四级各五词')
const stats = (list) => ({
  count: list.length,
  unique: new Set(list.map((t) => t.hash)).size,
  characters: list.reduce((n, t) => n + [...t.text].length, 0),
  longest: Math.max(...list.map((t) => Buffer.byteLength(t.text))),
})
const totals = Object.fromEntries(
  ['word', 'basic', 'advanced'].map((slot) => [
    slot,
    stats(targets.filter((t) => t.slot === slot)),
  ]),
)
const out = '.competition-local/audio'
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(
  out + '/plan.json',
  JSON.stringify({ byLevel, all: stats(targets), totals, sample }, null, 2),
)
fs.writeFileSync(out + '/inventory.json', JSON.stringify(targets))
console.log(byLevel, stats(targets), totals, stats(sample))
console.log(sample.filter((t) => /[?！!:;]/.test(t.text)).map((t) => t.text))
