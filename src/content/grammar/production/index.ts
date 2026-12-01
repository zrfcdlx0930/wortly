import a2Nouns from './a2-nouns'
import a2Verbs from './a2-verbs'
import a2Description from './a2-description'
import a2Prepositions from './a2-prepositions'
import a2Tenses from './a2-tenses'
import a2Sentences from './a2-sentences'
import a1Nouns from './a1-nouns'
import a1Verbs from './a1-verbs'
import a1Pronouns from './a1-pronouns'
import a1Description from './a1-description'
import a1Prepositions from './a1-prepositions'
import a1Sentences from './a1-sentences'

export const productionUnits = [
  ...a1Nouns,
  ...a1Verbs,
  ...a1Pronouns,
  ...a1Description,
  ...a1Prepositions,
  ...a1Sentences,
  ...a2Nouns,
  ...a2Verbs,
  ...a2Description,
  ...a2Prepositions,
  ...a2Tenses,
  ...a2Sentences,
]

export const completedGrammarLevels = ['A1', 'A2'] as const
