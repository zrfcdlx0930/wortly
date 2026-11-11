import { themes } from '../themes.ts'
import type { LexiconEntry } from './schema.ts'

// 集合规模属于内容校验，学习、FSRS与数据库不依赖固定词数。
export function collectionProblems(entries: readonly LexiconEntry[]): string[] {
  const errors: string[] = []
  if (entries.length !== 200) errors.push(`总量应为200，实际${entries.length}`)
  const expectedCounts = {
    greetings: 18,
    food: 32,
    family: 21,
    home: 31,
    city: 34,
    time: 20,
    life: 29,
    hobbies: 15,
  }
  for (const theme of themes) {
    const count = entries.filter((entry) => entry.themeId === theme.id).length
    if (count !== expectedCounts[theme.id])
      errors.push(`${theme.id}应为${expectedCounts[theme.id]}词，实际${count}`)
  }
  for (const entry of entries)
    if (entry.cefr !== 'A1') errors.push(`${entry.id}：集合仅接受A1候选标签`)
  return errors
}

export function riskNotes(entry: LexiconEntry): string[] {
  const notes: string[] = []
  if (entry.partOfSpeech === 'noun') {
    if (entry.grammar.plural.state !== 'provided')
      notes.push('复数未确定：义项、是否通常不用复数、特殊形式及展示边界')
    if (
      [
        'Brot',
        'Kaffee',
        'Tee',
        'Name',
        'Uhr',
        'Freund',
        'Freundin',
        'Mann',
        'Frau',
      ].includes(entry.lemma)
    )
      notes.push('可数/物质义、词形或语境歧义需重点核对')
  }
  if (entry.partOfSpeech === 'verb')
    notes.push('逐人称核对现在时、例句搭配和宾语格，勿套用规则')
  if (entry.partOfSpeech === 'preposition')
    notes.push('核对支配格与例句义项；双格不能简化成移动即第四格')
  if (entry.partOfSpeech === 'adverb')
    notes.push('核对副词义项与同形名词/形容词区别')
  return notes
}
