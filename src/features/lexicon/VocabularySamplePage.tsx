import { Link, useParams } from 'react-router-dom'
import { PageHeading } from '../../components/ui'
import { curriculumPoints } from '../../content/grammar/curriculum'
import pilot from '../../content/lexicon/v3-pilot.json'
import { previewEntries } from '../../domain/lexicon/catalog'
import { validateVocabularyPilot } from '../../domain/lexicon/example-sets'
import { studyLevels } from '../../domain/lexicon/study-levels'
import { WordCard } from './WordCard'

const path = '/words/samples'
const points = new Map(curriculumPoints.map(({ id, title }) => [id, title]))
const result = validateVocabularyPilot(
  pilot,
  previewEntries,
  new Set(points.keys()),
)

export default function VocabularySamplePage() {
  const { wordId } = useParams()
  if (!result.ok)
    return (
      <>
        <PageHeading
          title="词汇样本无法加载"
          description="样本未通过内容校验。"
        />
        <ul>
          {result.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      </>
    )
  const samples = result.samples
  const sample = wordId
    ? samples.find(({ entry }) => entry.id === wordId)
    : samples[0]
  if (!sample)
    return (
      <>
        <PageHeading title="没有找到这个样本" description="请选择现有词条。" />
        <Link className="back-link" to={path}>
          返回词汇样本
        </Link>
      </>
    )
  const { entry, exampleSet } = sample
  const grammarLinks = Array.from(
    new Set([
      ...exampleSet.basic.grammarPointIds,
      ...exampleSet.advanced.grammarPointIds,
    ]),
    (id) => ({ id, title: points.get(id)!, to: `/grammar/demo/${id}` }),
  )
  return (
    <>
      <PageHeading
        title="词汇样本"
        description="A1–B2 · 每级 5 词 · 待语言审核"
      />
      <nav className="vocabulary-sample-nav" aria-label="样本等级">
        {studyLevels.flatMap((level) => {
          const first = samples.find(({ entry }) => entry.cefr === level)
          return first ? (
            <Link
              key={level}
              className={`button button-${level === entry.cefr ? 'primary' : 'secondary'}`}
              aria-current={level === entry.cefr ? 'true' : undefined}
              to={`${path}/${first.entry.id}`}
            >
              {level}
            </Link>
          ) : (
            []
          )
        })}
      </nav>
      <nav
        className="vocabulary-sample-nav vocabulary-sample-words"
        aria-label={`${entry.cefr} 样本词条`}
      >
        {samples
          .filter(({ entry: word }) => word.cefr === entry.cefr)
          .map(({ entry: word }) => (
            <Link
              className="word-grammar-link"
              aria-current={word.id === entry.id ? 'page' : undefined}
              key={word.id}
              to={`${path}/${word.id}`}
              lang="de"
            >
              {word.lemma}
            </Link>
          ))}
      </nav>
      <div className="vocabulary-sample-card">
        <WordCard
          key={entry.id}
          entry={entry}
          exampleSet={exampleSet}
          grammarLinks={grammarLinks}
          defaultFlipped
        />
      </div>
    </>
  )
}
