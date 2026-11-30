import type { GrammarPoint } from '../../domain/grammar/catalog'

type Block = GrammarPoint['blocks'][number]
export const heading = (text: string): Block => ({ kind: 'heading', text })
export const paragraph = (text: string): Block => ({ kind: 'text', text })
export const tip = (text: string): Block => ({ kind: 'tip', text })
export const example = (de: string, zh: string, ...steps: string[]): Block => ({
  kind: 'example',
  de,
  zh,
  steps,
})
export const table = (
  title: string,
  columns: string[],
  rows: string[][],
): Block => ({
  kind: 'table',
  title,
  columns,
  rows,
})
