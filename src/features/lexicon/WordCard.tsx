import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowClockwise, Eye, EyeSlash } from '@phosphor-icons/react'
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
  if (field.state === 'no-form') return <>无此形式</>
  if (field.state === 'not-applicable') return <>不适用</>
  return <>暂无资料</>
}
const german = (value: string) => <span lang="de">{value}</span>

// 这些文案只供展示，已发布词条及其审核快照保持原样。
const teachingNotes: Record<string, string> = {
  'wl-0001': '复数有变音 ä，记忆时把冠词和名词一起读。',
  'wl-0002': '复数有变音 ü 和词尾 -er。',
  'wl-0003': '这里表示住宅，复数有变音和词尾 -er。',
  'wl-0004': '这里表示日常饮用的水。',
  'wl-0006': 'zur Schule gehen 表示去学校，zur 是 zu der 的缩合。',
  'wl-0008': '在 ist klein 中作表语。放到名词前时要按格、性和数加词尾。',
  'wl-0009': '表示交通方式或陪伴时，mit 后的名词短语用第三格。',
  'wl-0034': '可以指普通朋友，也可以指男朋友，具体看语境。',
  'wl-0049': '这里指火车，复数是 Züge。',
  'wl-0050': '使用德国标准拼写 ß，复数是 Straßen。',
  'wl-0065': 'Hausaufgaben machen 表示做作业，Hausaufgaben 是复数。',
  'wl-0077': '这里泛指音乐，日常用法通常为单数。',
  'wl-0079': '这里指电影，复数是 Filme。',
  'wl-0080': 'gern 修饰动词，表示喜欢做某事。gerne 也是常见写法。',
}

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
                render={(value) => teachingNotes[entry.id] ?? value}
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
            <FieldValue
              field={entry.grammar.usage}
              render={(value) => teachingNotes[entry.id] ?? value}
            />
          </p>
        </>
      )
    case 'adjective':
    case 'adverb':
    case 'preposition':
    case 'conjunction':
    case 'pronoun':
    case 'determiner':
    case 'numeral':
    case 'interjection':
    case 'particle':
      return (
        <p>
          {entry.partOfSpeech === 'conjunction' &&
            (entry.grammar.kind === 'coordinating'
              ? '并列连词。'
              : '从属连词。')}
          <FieldValue
            field={entry.grammar.usage}
            render={(value) => teachingNotes[entry.id] ?? value}
          />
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
  const [mask, setMask] = useState(false)
  const [revealed, setRevealed] = useState<number[]>([])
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
        </span>
      </div>
      <div className="word-identity">
        {entry.partOfSpeech === 'noun' && (faceBack || !hideFrontAnswers) && (
          <span className="article">
            {entry.grammar.article.state === 'provided'
              ? german(entry.grammar.article.value)
              : '冠词暂无资料'}
          </span>
        )}
        <div className="word-heading-row">
          <h2
            lang="de"
            style={
              entry.lemma.length > 9
                ? {
                    fontSize:
                      'clamp(1.25rem, ' +
                      168 / entry.lemma.length +
                      'cqi, 2.75rem)',
                  }
                : undefined
            }
          >
            {entry.lemma}
          </h2>
          <SpeechButton
            audioKey={
              entry.id +
              (entry.partOfSpeech === 'noun' && !faceBack && hideFrontAnswers
                ? '/bare'
                : '/word')
            }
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
                    {entry.grammar.pluralDisplayNote ?? (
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
            <div className="translation-header">
              <h4>
                例句 · <span lang="de">Beispiele</span>
              </h4>
              <button
                type="button"
                className="atlas-link"
                aria-pressed={mask}
                onClick={() => {
                  setMask((v) => !v)
                  setRevealed([])
                }}
              >
                {mask ? <Eye size={16} /> : <EyeSlash size={16} />}
                {mask ? '显示译文' : '遮住译文'}
              </button>
            </div>
            <section className="preview-examples" aria-label="例句 · Beispiele">
              {examples.map((example, index) => (
                <div className="word-example" key={example.de}>
                  <div className="word-example-text">
                    <p lang="de">{example.de}</p>
                    {mask && !revealed.includes(index) ? (
                      <button
                        type="button"
                        className="reveal-line"
                        aria-label={`揭开第${index + 1}句译文`}
                        onClick={() =>
                          setRevealed((items) => [...items, index])
                        }
                      >
                        点按查看译文
                      </button>
                    ) : (
                      <p>{example.zh}</p>
                    )}
                  </div>
                  {back && (
                    <SpeechButton
                      audioKey={
                        entry.id + (index === 0 ? '/basic' : '/advanced')
                      }
                      text={example.de}
                      compact
                    />
                  )}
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
      label={`词卡：${entry.lemma}`}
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
    </FlipCardSurface>
  )
}
