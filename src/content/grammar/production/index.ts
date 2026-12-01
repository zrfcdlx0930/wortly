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
]

export const completedGrammarLevels = ['A1'] as const
