import { grammarPilot } from '../../content/grammar/pilot'
import { parseGrammarCatalog } from './catalog'

const modules = [
  ['nouns', '名词与冠词'],
  ['verbs', '动词与变位'],
  ['adjectives', '形容词及词尾变化'],
  ['pronouns', '代词'],
  ['prepositions', '介词与格'],
  ['tenses', '时态'],
  ['sentences', '句子与语序'],
  ['advanced', '进阶语法'],
].map(([id, title], index) => ({ id, title, order: index + 1 }))

export const grammarCatalogs = {
  real: parseGrammarCatalog({ modules, points: [], questions: [] }),
  demo: parseGrammarCatalog({ modules, ...grammarPilot }),
}
