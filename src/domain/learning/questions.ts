import type { LexiconEntry } from '../lexicon/schema'
import type {
  Dimension,
  LearningQuestion,
  MistakeExplanationContext,
} from './model'

const cases: Record<string, string> = {
  dative: '第三格（Dativ）',
  accusative: '第四格（Akkusativ）',
  genitive: '第二格（Genitiv）',
  nominative: '第一格（Nominativ）',
}
function caseLabel(values: string[]) {
  return [...values]
    .sort()
    .map((value) => cases[value])
    .join(' / ')
}
export function mandatoryDimensions(word: LexiconEntry): Dimension[] {
  if (word.partOfSpeech === 'noun') {
    if (
      word.grammar.article.state !== 'provided' ||
      word.grammar.gender.state !== 'provided'
    )
      throw new Error('名词冠词或性别尚未核实，不能生成首次学习测验。')
    return ['meaning', 'gender']
  }
  if (word.partOfSpeech === 'verb' && word.grammar.present.state === 'provided')
    return ['meaning', 'present']
  if (
    word.partOfSpeech === 'preposition' &&
    word.grammar.governs.state === 'provided'
  )
    return ['meaning', 'case']
  return ['meaning']
}
export function buildQuestion(
  word: LexiconEntry,
  dimension: Dimension,
  pool: readonly LexiconEntry[],
  seed: number,
): LearningQuestion {
  let prompt = `选择 ${word.lemma} 的中文释义`
  let correct = word.meaningsZh.join('；')
  let alternatives = pool
    .filter((item) => item.id !== word.id)
    .map((item) => item.meaningsZh.join('；'))
  if (dimension === 'gender') {
    if (
      word.partOfSpeech !== 'noun' ||
      word.grammar.article.state !== 'provided'
    )
      throw new Error('没有可用的冠词信息')
    prompt = `${word.lemma} 的冠词和性别是？`
    const labels = {
      der: 'der（阳性）',
      die: 'die（阴性）',
      das: 'das（中性）',
    }
    correct = labels[word.grammar.article.value]
    alternatives = Object.values(labels)
  } else if (dimension === 'plural') {
    if (
      word.partOfSpeech !== 'noun' ||
      word.grammar.plural.state !== 'provided'
    )
      throw new Error('不测验缺失或待核实的复数')
    prompt = `${word.lemma} 的复数形式是？`
    correct = word.grammar.plural.value
    alternatives = pool.flatMap((item) =>
      item.partOfSpeech === 'noun' && item.grammar.plural.state === 'provided'
        ? [item.grammar.plural.value]
        : [],
    )
  } else if (dimension === 'present') {
    if (
      word.partOfSpeech !== 'verb' ||
      word.grammar.present.state !== 'provided'
    )
      throw new Error('没有可用的变位信息')
    prompt = `${word.lemma} 的 du 现在时形式是？`
    correct = word.grammar.present.value.du
    alternatives = Object.values(word.grammar.present.value)
  } else if (dimension === 'case') {
    if (
      word.partOfSpeech !== 'preposition' ||
      word.grammar.governs.state !== 'provided'
    )
      throw new Error('没有可用的支配格信息')
    prompt = `${word.lemma} 在当前词条范围内支配哪些格？`
    correct = caseLabel(word.grammar.governs.value)
    alternatives = [
      ['dative'],
      ['accusative'],
      ['dative', 'accusative'],
      ['genitive'],
    ].map(caseLabel)
  }
  const distractors = [...new Set(alternatives)]
    .filter((label) => label !== correct)
    .slice(0, 3)
  // 少量已发布词也能使用客观题；不编造新的词义或词形补足选项。
  if (!distractors.length) distractors.push('以上都不是')
  const labels = [...distractors]
  labels.splice(Math.abs(seed) % (labels.length + 1), 0, correct)
  const choices = labels.map((label, index) => ({
    key: `option-${index}`,
    label,
  }))
  return {
    dimension,
    prompt,
    choices,
    correctKey: choices.find((choice) => choice.label === correct)!.key,
  }
}
export function localExplanation(
  context: MistakeExplanationContext,
  word: LexiconEntry,
): string {
  if (context.dimension === 'gender')
    return `把 ${context.correctLabel} 和 ${word.lemma} 一起记，再对照词卡中的名词信息。`
  if (context.dimension === 'plural')
    return `当前词条记录的复数是 ${context.correctLabel}，可回看词卡中的词形说明。`
  if (context.dimension === 'present')
    return `当前测验核对 du 的基础现在时形式：${context.correctLabel}。`
  if (context.dimension === 'case')
    return `结合当前义项与例句核对支配格：${context.correctLabel}。`
  return `当前词条的中文释义是“${context.correctLabel}”，可结合已展示的例句再回想。`
}
