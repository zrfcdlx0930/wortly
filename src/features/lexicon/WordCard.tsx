import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowClockwise } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui'
import { FlipCardSurface } from '../../components/FlipCardSurface'
import type { ContentField, LexiconEntry } from '../../domain/lexicon/schema'
import type { ExampleSet } from '../../domain/lexicon/example-sets'
import { partOfSpeechLabel } from './labels'
import { SpeechButton } from '../speech/Speech'

const genderNames = {
  masculine: '阳性',
  feminine: '阴性',
  neuter: '中性',
} as const
const caseNames = {
  accusative: '第四格（Akkusativ）',
  dative: '第三格（Dativ）',
  genitive: '第二格（Genitiv）',
  nominative: '第一格（Nominativ）',
} as const
const persons = {
  ich: 'ich',
  du: 'du',
  erSieEs: 'er / sie / es',
  wir: 'wir',
  ihr: 'ihr',
  sieSie: 'sie / Sie',
} as const

function FieldValue<T>({
  field,
  render,
}: {
  field: ContentField<T>
  render: (value: T) => ReactNode
}) {
  if (field.state === 'provided') return <>{render(field.value)}</>
  const label = {
    missing: '缺失',
    'pending-verification': '待核实',
    'not-applicable': '不适用',
    'no-form': '无此形式',
  }[field.state]
  return (
    <span className="field-status">
      <strong>{label}</strong>
      {field.state === 'pending-verification' &&
        field.candidate !== undefined && (
          <span className="field-candidate">
            候选：{render(field.candidate)}
          </span>
        )}
      <span>{field.reason}</span>
    </span>
  )
}
const german = (value: string) => <span lang="de">{value}</span>

function Grammar({ entry }: { entry: LexiconEntry }) {
  switch (entry.partOfSpeech) {
    case 'noun':
      return (
        <>
          <p>
            名词性别：
            <FieldValue
              field={entry.grammar.gender}
              render={(value) => genderNames[value]}
            />
          </p>
          {entry.grammar.formNote && (
            <p>
              <FieldValue
                field={entry.grammar.formNote}
                render={(value) => value}
              />
            </p>
          )}
        </>
      )
    case 'verb':
      return (
        <>
          <h4>基础现在时</h4>
          <FieldValue
            field={entry.grammar.present}
            render={(value) => (
              <dl className="conjugation-grid">
                {(Object.keys(persons) as (keyof typeof persons)[]).map(
                  (person) => (
                    <div key={person}>
                      <dt lang="de">{persons[person]}</dt>
                      <dd lang="de">{value[person]}</dd>
                    </div>
                  ),
                )}
              </dl>
            )}
          />
          {entry.grammar.past && (
            <dl className="word-facts">
              <div>
                <dt>过去时</dt>
                <dd lang="de">{entry.grammar.past.preterite}</dd>
              </div>
              <div>
                <dt>完成时</dt>
                <dd lang="de">{entry.grammar.past.perfect}</dd>
              </div>
            </dl>
          )}
          <p>
            <FieldValue field={entry.grammar.usage} render={(value) => value} />
          </p>
        </>
      )
    case 'adjective':
    case 'adverb':
    case 'preposition':
    case 'conjunction':
      return (
        <p>
          {entry.partOfSpeech === 'conjunction' &&
            (entry.grammar.kind === 'coordinating'
              ? '并列连词。'
              : '从属连词。')}
          <FieldValue field={entry.grammar.usage} render={(value) => value} />
        </p>
      )
  }
}

export function WordCard({
  entry,
  usage = 'preview',
  flipped,
  defaultFlipped = false,
  onFlip,
  disabled = false,
  hideFrontAnswers = false,
  exampleSet,
  grammarLinks,
}: {
  entry: LexiconEntry
  usage?: 'preview' | 'learning' | 'learning-demo'
  flipped?: boolean
  defaultFlipped?: boolean
  onFlip?: () => void
  disabled?: boolean
  hideFrontAnswers?: boolean
  exampleSet?: ExampleSet
  grammarLinks?: readonly { id: string; title: string; to: string }[]
}) {
  const [localBack, setBack] = useState(defaultFlipped)
  const back = flipped ?? localBack
  const contentId = useId()
  const examples = exampleSet
    ? [exampleSet.basic, exampleSet.advanced]
    : entry.examples
  const requestFlip = onFlip ?? (() => setBack((value) => !value))
  const face = (faceBack: boolean) => (
    <>
      <div className="word-card-meta">
        <span>
          {partOfSpeechLabel(entry)} · {entry.cefr}
          {usage === 'learning'
            ? ''
            : usage === 'learning-demo'
              ? '夹具'
              : entry.review.status === 'published'
                ? ''
                : '候选'}
        </span>
        <span className="draft-badge">
          {usage === 'learning-demo'
            ? '隔离夹具 · 未审核'
            : (exampleSet?.review.status ?? entry.review.status) === 'draft'
              ? 'draft · 待正式确认'
              : entry.review.status === 'reviewed'
                ? 'reviewed · 未发布'
                : 'published'}
        </span>
      </div>
      <div className="word-identity">
        {entry.partOfSpeech === 'noun' && (faceBack || !hideFrontAnswers) && (
          <span className="article">
            {entry.grammar.article.state === 'provided'
              ? german(entry.grammar.article.value)
              : '冠词待核实'}
          </span>
        )}
        <div className="word-heading-row">
          <h2 lang="de">{entry.lemma}</h2>
          <SpeechButton
            text={
              entry.partOfSpeech === 'noun' &&
              (faceBack || !hideFrontAnswers) &&
              entry.grammar.article.state === 'provided'
                ? `${entry.grammar.article.value} ${entry.lemma}`
                : entry.lemma
            }
          />
        </div>
      </div>
      <div className="word-content">
        {!faceBack ? (
          <div className="card-front" key="front">
            <p>
              {usage === 'preview'
                ? '先认识词形，再展开释义和例句。'
                : '先在心里回想中文，再翻卡核对。'}
            </p>
            <span>
              {usage === 'preview'
                ? '浏览词卡不计入学习记录。'
                : usage === 'learning-demo'
                  ? '进度只保存在独立演示库。'
                  : '核对后进入客观测验，进度保存在本机。'}
            </span>
          </div>
        ) : (
          <div className="card-back word-meaning" key="back">
            <h3>{entry.meaningsZh.join('；')}</h3>
            {entry.partOfSpeech === 'noun' && (
              <dl className="word-facts">
                <div>
                  <dt>复数</dt>
                  <dd>
                    {entry.grammar.pluralDisplayNote ? (
                      <>
                        <p>{entry.grammar.pluralDisplayNote}</p>
                        <details className="entry-sources">
                          <summary>复数教学范围与待核说明</summary>
                          <FieldValue
                            field={entry.grammar.plural}
                            render={german}
                          />
                        </details>
                      </>
                    ) : (
                      <FieldValue
                        field={entry.grammar.plural}
                        render={german}
                      />
                    )}
                  </dd>
                </div>
              </dl>
            )}
            {entry.partOfSpeech === 'verb' && (
              <dl className="word-facts">
                <div>
                  <dt>不定式</dt>
                  <dd lang="de">{entry.grammar.infinitive}</dd>
                </div>
              </dl>
            )}
            {entry.partOfSpeech === 'preposition' && (
              <dl className="word-facts">
                <div>
                  <dt>支配格</dt>
                  <dd>
                    <FieldValue
                      field={entry.grammar.governs}
                      render={(cases) =>
                        cases.map((value) => caseNames[value]).join(' / ')
                      }
                    />
                  </dd>
                </div>
              </dl>
            )}
            <section className="preview-examples" aria-label="例句 · Beispiele">
              <h4>
                例句 · <span lang="de">Beispiele</span>
              </h4>
              {examples.map((example) => (
                <div className="word-example" key={example.de}>
                  <div className="word-example-text">
                    <p lang="de">{example.de}</p>
                    <p>{example.zh}</p>
                  </div>
                  {back && <SpeechButton text={example.de} compact />}
                </div>
              ))}
            </section>
            <details className="grammar">
              <summary>看看基础语法</summary>
              <div className="grammar-body">
                <Grammar entry={entry} />
                {entry.collocations && (
                  <>
                    <h4>常用搭配</h4>
                    <ul className="word-collocations">
                      {entry.collocations.map(({ de, zh }) => (
                        <li key={de}>
                          {german(de)} · {zh}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {grammarLinks?.map(({ id, title, to }) => (
                  <Link className="word-grammar-link" key={id} to={to}>
                    {title}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        )}
      </div>
    </>
  )
  return (
    <FlipCardSurface
      className={`word-card lexicon-word-card ${usage !== 'preview' ? 'learning-word-card' : ''}`}
      label={`${usage === 'preview' ? (entry.review.status === 'published' ? '' : '候选') : '学习'}词卡：${entry.lemma}`}
      contentId={contentId}
      front={face(false)}
      reverse={face(true)}
      flipped={back}
      disabled={disabled}
      onFlip={requestFlip}
    >
      <Button
        className="flip-button"
        variant="quiet"
        aria-expanded={back}
        aria-controls={contentId}
        disabled={disabled}
        onClick={requestFlip}
      >
        <ArrowClockwise size={18} aria-hidden="true" />
        {back ? '回到正面' : '翻卡查看释义'}
      </Button>
      <details className="entry-sources">
        <summary>来源与审核说明</summary>
        <div>
          <p>
            内容版本 {entry.contentVersion} · {entry.id}
            。自动校验不等于人工语言审核。
            {entry.review.status === 'published' &&
              '本版本依据项目负责人独立核验声明及发布决定；未登记第三方专家核验。'}
          </p>
          {exampleSet && (
            <p>双例句版本 {exampleSet.exampleSetVersion} · 草稿待语言审核。</p>
          )}
          {entry.review.pendingChecks.length > 0 && (
            <ul>
              {entry.review.pendingChecks.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
          {entry.sources.map((source) => (
            <div className="source-record" key={source.title}>
              {source.url ? (
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}（需联网）
                </a>
              ) : (
                <strong>{source.title}</strong>
              )}
              <p>
                {source.license.status === 'permission-recorded'
                  ? '许可有记录'
                  : source.license.status === 'pending'
                    ? '发布授权待确认'
                    : '参考许可未评估'}
                ：{source.license.note}
              </p>
            </div>
          ))}
        </div>
      </details>
    </FlipCardSurface>
  )
}
