import b2Nominal from './b2-nominal'
import b2RegisterTime from './b2-register-time'
import b2Sentences from './b2-sentences'
import b2Passive from './b2-passive'
import b2Reports from './b2-reports'
import b1Nouns from './b1-nouns'
import b1Verbs from './b1-verbs'
import b1Adjectives from './b1-adjectives'
import b1Pronouns from './b1-pronouns'
import b1Prepositions from './b1-prepositions'
import b1Tenses from './b1-tenses'
import b1Sentences from './b1-sentences'
import b1Advanced from './b1-advanced'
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
  ...b1Nouns,
  ...b1Verbs,
  ...b1Adjectives,
  ...b1Pronouns,
  ...b1Prepositions,
  ...b1Tenses,
  ...b1Sentences,
  ...b1Advanced,
  ...b2Nominal,
  ...b2RegisterTime,
  ...b2Sentences,
  ...b2Passive,
  ...b2Reports,
]

export const completedGrammarLevels = ['A1', 'A2', 'B1', 'B2'] as const
