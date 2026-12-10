import { grammarCurriculum } from '../../content/grammar/curriculum'
import { grammarCurriculumPilot } from '../../content/grammar/curriculum-pilot'
import { deepLessons } from '../../content/grammar/deep-lessons'
import { deepPractice } from '../../content/grammar/deep-practice'
import {
  nounGenderLesson,
  nounGenderPractice,
} from '../../content/grammar/noun-gender'
import { productionUnits } from '../../content/grammar/production'
import { grammarPilot } from '../../content/grammar/pilot'
import { parseGrammarCatalog } from './catalog'

const modules = grammarCurriculum.map(({ id, title }, index) => ({
  id,
  title,
  order: index + 1,
}))

const existingPoints = [
  ...grammarPilot.points.map((point) => ({
    ...point,
    ...deepLessons[point.id]!,
    contentVersion: '3.0.0',
    reviewRef: 'v3-04b-teaching-review-pending',
  })),
  ...grammarCurriculumPilot.points,
  nounGenderLesson,
]
const productionPoints = new Map(
  productionUnits.flatMap(({ point }) =>
    point ? [[point.id, point] as const] : [],
  ),
)

export const betaGrammarCatalog = parseGrammarCatalog({
  modules,
  points: [
    ...existingPoints.map((point) => productionPoints.get(point.id) ?? point),
    ...[...productionPoints.values()].filter(
      (point) => !existingPoints.some(({ id }) => id === point.id),
    ),
  ],
  questions: [
    ...grammarPilot.questions,
    ...grammarCurriculumPilot.questions,
    ...deepPractice,
    ...nounGenderPractice,
    ...productionUnits.flatMap(({ questions }) => questions),
  ],
})

// 两种模式读取相同课程内容，进度由各自数据库及备份范围隔离。
export const grammarCatalogs = {
  real: betaGrammarCatalog,
  demo: betaGrammarCatalog,
}
