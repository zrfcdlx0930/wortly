import type { LexiconEntry } from '../../domain/lexicon/schema.ts'

export const partOfSpeechNames = {
  noun: '名词',
  verb: '动词',
  adjective: '形容词',
  adverb: '副词',
  preposition: '介词',
  conjunction: '连词',
} as const

export function partOfSpeechLabel(entry: LexiconEntry): string {
  return entry.partOfSpeech === 'adjective' &&
    entry.grammar.syntacticUse === 'adverbial'
    ? '形容词（本例作状语）'
    : partOfSpeechNames[entry.partOfSpeech]
}
