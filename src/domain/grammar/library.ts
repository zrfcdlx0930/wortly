import { grammarCurriculum } from '../../content/grammar/curriculum'
import { grammarCurriculumPilot } from '../../content/grammar/curriculum-pilot'
import { grammarPilot } from '../../content/grammar/pilot'
import { parseGrammarCatalog } from './catalog'

const modules = grammarCurriculum.map(({ id, title }, index) => ({
  id,
  title,
  order: index + 1,
}))

export const grammarCatalogs = {
  real: parseGrammarCatalog({ modules, points: [], questions: [] }),
  demo: parseGrammarCatalog({
    modules,
    points: [...grammarPilot.points, ...grammarCurriculumPilot.points],
    questions: [...grammarPilot.questions, ...grammarCurriculumPilot.questions],
  }),
}
