import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BackLink, PageHeading } from '../../components/ui'
import { curriculumPoints } from '../../content/grammar/curriculum'
import pilot from '../../content/lexicon/v3-pilot.json'
import { validateVocabularyProduction } from '../../content/lexicon/production'
import { publishedLexicon } from '../../domain/lexicon/catalog'
import { validateVocabularyPilot } from '../../domain/lexicon/example-sets'
import { studyLevels } from '../../domain/lexicon/study-levels'
import { WordCard } from './WordCard'

const points = new Map(curriculumPoints.map(({ id, title }) => [id, title]))
// 样本相对原始词表校验，已合入样本的运行时列表会让草稿与自身冲突。
const sampleResult = validateVocabularyPilot(
  pilot,
  publishedLexicon,
  new Set(points.keys()),
)
const productionResult = validateVocabularyProduction(publishedLexicon, pilot)

type Sample = Extract<typeof sampleResult, { ok: true }>['samples'][number]

function LevelWords({
  words,
  id,
  level,
  path,
}: {
  words: Sample[]
  id: string
  level: string
  path: string
}) {
  const [query, setQuery] = useState('')
  const search = query.trim().toLocaleLowerCase('de-DE')
  const matching = words.filter(
    ({ entry }) =>
      entry.lemma.toLocaleLowerCase('de-DE').includes(search) ||
      entry.meaningsZh.some((meaning) => meaning.includes(search)),
  )
  const index = matching.findIndex(({ entry }) => entry.id === id)
  const preceding = matching[index - 1]
  const next = matching[index + 1]
  return (
    <div className="vocabulary-review-picker">
      <label>
        <span className="field-label">查找{level}词汇</span>
        <input
          type="search"
          value={query}
          placeholder="德语或中文"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {query.trim() && (
        <nav
          className="vocabulary-sample-nav vocabulary-sample-words"
          aria-label="查找结果"
        >
          {matching.slice(0, 24).map(({ entry }) => (
            <Link
              className="word-grammar-link"
              key={entry.id}
              aria-current={entry.id === id ? 'page' : undefined}
              to={`${path}/${entry.id}`}
              lang="de"
            >
              {entry.lemma}
            </Link>
          ))}
          {!matching.length && <p role="status">没有找到符合条件的词汇。</p>}
          {matching.length > 24 && (
            <p>找到 {matching.length} 词。可继续输入缩小范围。</p>
          )}
        </nav>
      )}
      <nav className="vocabulary-sample-nav" aria-label="按顺序浏览">
        {preceding && (
          <Link
            className="button button-secondary"
            to={`${path}/${preceding.entry.id}`}
          >
            上一个词
          </Link>
        )}
        {index >= 0 && (
          <span className="vocabulary-position">
            {index + 1} / {matching.length}
          </span>
        )}
        {next && (
          <Link
            className="button button-secondary"
            to={`${path}/${next.entry.id}`}
          >
            下一个词
          </Link>
        )}
      </nav>
    </div>
  )
}

export default function VocabularySamplePage({
  production = false,
}: {
  production?: boolean
}) {
  const { wordId } = useParams()
  const path = production ? '/words/vocabulary' : '/words/samples'
  const result = production ? productionResult : sampleResult
  if (!result.ok)
    return (
      <>
        <PageHeading
          title="词汇样本无法加载"
          description="样本未通过内容校验。"
        />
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
        <BackLink to={path}>返回词汇样本</BackLink>
      </>
    )
  const { entry, exampleSet } = sample
  const levelWords = samples.filter(
    ({ entry: word }) => word.cefr === entry.cefr,
  )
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
        title={production ? '词汇预览' : '词汇样本'}
        description={production ? '浏览各等级词卡。' : 'A1–B2 · 每级 5 词'}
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
      {production ? (
        <LevelWords
          key={entry.cefr}
          words={levelWords}
          id={entry.id}
          level={entry.cefr}
          path={path}
        />
      ) : (
        <nav
          className="vocabulary-sample-nav vocabulary-sample-words"
          aria-label={`${entry.cefr} 样本词条`}
        >
          {levelWords.map(({ entry: word }) => (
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
      )}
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
