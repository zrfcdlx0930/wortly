import { Arrival } from '../achievement/Arrival'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  BackLink,
  Button,
  DemoNotice,
  PageHeading,
  Progress,
} from '../../components/ui'
import { gradeGrammar } from '../../domain/grammar/grading'
import type {
  GrammarAnswer,
  GrammarFeedback,
} from '../../domain/grammar/grading'
import { grammarCatalogs } from '../../domain/grammar/library'
import {
  emptyGrammar,
  grammarQuestion,
  pointProgress,
  practiceRoundSizes,
} from '../../domain/grammar/progress'
import type { GrammarCommand } from '../../domain/grammar/progress'
import type { GrammarPoint } from '../../domain/grammar/catalog'
import { LearningStorageStatus } from '../learning/LearningStatus'
import { useLearning } from '../learning/context'
import {
  GrammarFeedbackDetails,
  GrammarQuestionForm,
} from './GrammarQuestionForm'
import { GrammarCurriculum } from './GrammarCurriculum'
import { nounGenderLesson } from '../../content/grammar/noun-gender'
import './grammar.css'

const kindLabels = { choice: '选择题', fill: '填空题', order: '语序题' }
type GrammarIntent<C extends GrammarCommand = GrammarCommand> =
  C extends GrammarCommand
    ? Omit<C, 'scope' | 'expectedRevision' | 'at'>
    : never

function Explanation({ point }: { point: GrammarPoint }) {
  const chapters = point.blocks.flatMap((block, i) =>
    block.kind === 'heading' ? [{ i, text: block.text }] : [],
  )
  const content = useRef<HTMLElement>(null)
  const [section, select] = useState(0)
  const [expanded, toggle] = useState(false)
  useLayoutEffect(() => {
    if (chapters.length < 2) return
    const lesson = content.current!
    const headings = Array.from(lesson.querySelectorAll('h2'))
    const scroller = lesson.closest('main')
    let frame = 0
    function measure() {
      frame = 0
      const top = Math.max(scroller?.getBoundingClientRect().top ?? 0, 0) + 100
      let index = 0
      for (let i = 1; i < headings.length; i++)
        if (headings[i]!.getBoundingClientRect().top <= top) index = i
      const last = headings.at(-1)!
      const bottom = scroller
        ? Math.min(window.innerHeight, scroller.getBoundingClientRect().bottom)
        : window.innerHeight
      if (
        last.getBoundingClientRect().top < bottom - 52 &&
        lesson.getBoundingClientRect().bottom <= bottom + 1
      )
        index = headings.length - 1
      select(index)
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      cancelAnimationFrame(frame)
    }
  }, [chapters.length])
  return (
    <div className="lesson-columns">
      {chapters.length > 1 && (
        <nav
          className="chapter-index"
          aria-label="本课目录"
          data-open={expanded}
        >
          <button
            type="button"
            className="index-toggle"
            aria-expanded={expanded}
            onClick={() => toggle(!expanded)}
          >
            目录 <span>{chapters[section]?.text}</span>
            <b>
              {section + 1} / {chapters.length}
            </b>
          </button>
          <div className="chapter-items">
            {chapters.map(({ i, text }, n) => (
              <button
                key={i}
                type="button"
                aria-current={n === section ? 'location' : undefined}
                onClick={() => {
                  toggle(false)
                  const heading = content.current!.querySelectorAll('h2')[n]!
                  heading.focus({ preventScroll: true })
                  heading.scrollIntoView({
                    block: 'start',
                    behavior: window.matchMedia(
                      '(prefers-reduced-motion: reduce)',
                    ).matches
                      ? 'instant'
                      : 'smooth',
                  })
                  select(n)
                }}
              >
                <b>{String(n + 1).padStart(2, '0')}</b>
                <span>{text}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
      <section
        ref={content}
        className="learning-start-panel grammar-explanation"
        aria-label="语法讲解"
      >
        {point.blocks.map((block, index) => {
          if (block.kind === 'heading')
            return (
              <h2 key={index} tabIndex={-1}>
                {block.text}
              </h2>
            )
          if (block.kind === 'text') return <p key={index}>{block.text}</p>
          if (block.kind === 'tip')
            return (
              <p key={index} className="grammar-lesson-tip">
                {block.text}
              </p>
            )
          if (block.kind === 'example')
            return (
              <blockquote key={index}>
                <strong lang="de">{block.de}</strong>
                <p>{block.zh}</p>
                {block.steps && (
                  <ol>
                    {block.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
              </blockquote>
            )
          return (
            <table key={index}>
              <caption>{block.title ?? '变化表'}</caption>
              <thead>
                <tr>
                  {block.columns.map((column) => (
                    <th scope="col" key={column}>
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) =>
                      cellIndex === 0 ? (
                        <th scope="row" key={cellIndex}>
                          {cell}
                        </th>
                      ) : (
                        <td key={cellIndex}>{cell}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        })}
      </section>
    </div>
  )
}

export default function GrammarPage({
  practice = false,
}: {
  practice?: boolean
}) {
  const [arrivalRevision, setArrivalRevision] = useState<number>()
  const { scope, snapshot, ready, error, busy, runStorage } = useLearning()
  const { pointId, moduleId } = useParams()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const setup = searchParams.has('setup')
  // 讲解与选题沿用同一个页面实例，返回结算时只显示回顾。
  if ((!practice || setup) && arrivalRevision !== undefined)
    setArrivalRevision(undefined)
  const level = searchParams.get('level')
  const search = level ? '?' + new URLSearchParams({ level }) : ''
  const navigate = useNavigate()
  const catalog = grammarCatalogs[scope]
  const current = snapshot?.grammar ?? emptyGrammar(scope)
  const point = catalog.points.find(({ id }) => id === pointId)
  const base = scope === 'demo' ? '/grammar/demo' : '/grammar'
  const sampleSuffix = scope === 'demo' ? ' · 样题' : ''
  const session = current.session
  const activePoint =
    session && session.phase !== 'complete' ? session.pointId : null
  const position = session && { sessionId: session.id, step: session.step }
  const question =
    session && grammarQuestion(catalog, session.items[session.step]!)
  const progress = pointProgress(current.attempts)
  const currentAttempt =
    session &&
    current.attempts.find(
      (attempt) =>
        attempt.sessionId === session.id && attempt.step === session.step,
    )
  const [notice, setNotice] = useState<{ key: string; text: string } | null>(
    null,
  )
  const pending = useRef(false)
  const title = useRef<HTMLHeadingElement>(null)
  const stepKey = `${pointId}: ${session?.id}: ${session?.step}: ${session?.phase}`
  const errorText = notice?.key === stepKey ? notice.text : ''
  useEffect(() => {
    if (practice) title.current?.focus({ preventScroll: true })
  }, [practice, setup, stepKey])

  async function execute(intent: GrammarIntent) {
    if (pending.current || !runStorage) return false
    pending.current = true
    setNotice(null)
    try {
      const result = await runStorage((repo) => {
        if (!repo.executeGrammar) throw new Error('当前存储不支持语法练习。')
        return repo.executeGrammar({
          ...intent,
          scope,
          expectedRevision: current.revision,
          at: new Date().toISOString(),
        })
      })
      if (
        result.status === 'invalid' &&
        result.feedback?.outcome === 'invalid'
      ) {
        setNotice({ key: stepKey, text: result.feedback.message })
      } else if (result.status === 'conflict') {
        setNotice({
          key: stepKey,
          text: '练习已在另一页面更新，请从当前题继续。',
        })
      }
      if (
        result.status === 'applied' &&
        result.progress.session?.phase === 'complete'
      )
        setArrivalRevision(result.progress.revision)
      return result.status === 'applied'
    } catch (cause) {
      setNotice({
        key: stepKey,
        text: cause instanceof Error ? cause.message : '语法进度无法保存。',
      })
      return false
    } finally {
      pending.current = false
    }
  }

  async function start(
    id: string,
    mode: 'practice' | 'reinforce',
    questionCount?: 5 | 10 | 20,
  ) {
    if (activePoint === id) {
      navigate(`${base}/${id}/practice${search}`, { replace: setup })
      return
    }
    if (
      await execute({
        type: 'start',
        sessionId: crypto.randomUUID(),
        pointId: id,
        mode,
        questionCount,
      })
    ) {
      navigate(`${base}/${id}/practice${search}`, { replace: setup })
    }
  }

  if (!ready || error) return <LearningStorageStatus />
  if (pointId && !point)
    return (
      <section className="empty-page">
        <BackLink to={base + search}>返回语法中心</BackLink>
        <PageHeading
          title="这个语法知识点暂不可用"
          description="请从语法中心选择可练习的内容。"
        />
      </section>
    )

  const alert = errorText && (
    <p role="alert" className="grammar-alert">
      {errorText}
    </p>
  )
  const pointPath = `${base}/${pointId}`
  const setupPath = `${pointPath}/practice?${new URLSearchParams(level ? { level, setup: '1' } : { setup: '1' })}`
  const otherActive = activePoint && activePoint !== point?.id
  if (practice && point && session?.pointId === point.id && !question)
    return (
      <section className="empty-page">
        <BackLink to={base + search}>返回语法中心</BackLink>
        <PageHeading
          title="练习题目版本不可用"
          description="当前会话和历史记录已保留，请使用包含该题版本的应用继续。"
        />
      </section>
    )
  if (
    practice &&
    (!setup || session?.phase !== 'complete') &&
    point &&
    session?.pointId === point.id &&
    question &&
    position
  ) {
    if (session.phase === 'complete') {
      const results = current.attempts.filter(
        (attempt) => attempt.sessionId === session.id,
      )
      const correct = results.filter(
        ({ outcome }) => outcome === 'correct',
      ).length
      const full = results.length === session.items.length
      const summary = (
        <p>
          首答正确 {correct} 题，已作答 {results.length} 题。
        </p>
      )
      return (
        <div className="learning-page grammar-page">
          <BackLink to={base + search}>返回语法中心</BackLink>
          <PageHeading title="本组语法练习已结束" description={point.title} />
          <section className="learning-start-panel">
            <h2 ref={title} tabIndex={-1}>
              练习结果
            </h2>
            {full ? (
              <Arrival
                compact
                fresh={arrivalRevision === current.revision}
                greeting={
                  correct === results.length
                    ? 'Sehr gut'
                    : session.mode === 'reinforce'
                      ? 'Gut geübt'
                      : 'Geschafft'
                }
              >
                {summary}
              </Arrival>
            ) : (
              summary
            )}
            <div className="study-links">
              <Link className="button button-primary" to={setupPath}>
                再练一组
              </Link>
              {progress.get(point.id)?.weak && (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void start(point.id, 'reinforce')}
                >
                  强化这个知识点
                </Button>
              )}
              <Link className="button button-secondary" to={pointPath + search}>
                查看讲解
              </Link>
            </div>
            {alert}
          </section>
        </div>
      )
    }
    return (
      <div className="learning-page grammar-page">
        <BackLink to={base + search}>返回语法中心</BackLink>
        <PageHeading
          title={point.title}
          description={
            (session.mode === 'reinforce' ? '弱项强化' : '语法练习') +
            sampleSuffix
          }
        >
          <Link className="button button-secondary" to={pointPath + search}>
            查看讲解
          </Link>
        </PageHeading>
        <div className="learning-progress">
          <span>
            第 {session.step + 1} / {session.items.length} 题
          </span>
          <Progress
            value={session.step + Number(session.phase === 'feedback')}
            max={session.items.length}
            label="语法练习进度"
          />
        </div>
        <section className="learning-question-panel grammar-question">
          <h2 ref={title} tabIndex={-1}>
            {kindLabels[question.kind]}
          </h2>
          {session.phase === 'feedback' && currentAttempt ? (
            <GrammarAnswerReview
              key={currentAttempt.id}
              question={question}
              answer={currentAttempt.answer}
              onNext={() => void execute({ type: 'next', ...position })}
              busy={busy}
              last={session.step + 1 === session.items.length}
            />
          ) : (
            <GrammarQuestionForm
              key={question.id}
              question={question}
              busy={busy}
              submit={(answer) =>
                void execute({ type: 'answer', ...position, answer })
              }
              label="提交答案"
            />
          )}
          {alert}
          <Button
            variant="quiet"
            disabled={busy}
            onClick={() => void execute({ type: 'finish', ...position })}
          >
            结束本组
          </Button>
        </section>
      </div>
    )
  }

  if (point) {
    const module = catalog.modules.find(({ id }) => id === point.moduleId)!
    const total = catalog.questions.filter(
      ({ primaryPointId }) => primaryPointId === point.id,
    ).length
    const continuePath = `${base}/${activePoint}/practice${search}`
    return (
      <div className="learning-page grammar-page grammar-lesson">
        <BackLink to={`${base}/modules/${module.id}${search}`}>
          返回{module.title}
        </BackLink>
        <PageHeading
          title={point.title}
          description={`${point.level} · ${module.title}${sampleSuffix}`}
        >
          {practice ? (
            <Link className="button button-secondary" to={pointPath + search}>
              查看讲解
            </Link>
          ) : (
            total > 0 && (
              <Link
                className="button button-primary"
                to={activePoint === point.id ? continuePath : setupPath}
              >
                {activePoint === point.id ? '继续练习' : '直接练习'}
              </Link>
            )
          )}
        </PageHeading>
        {scope === 'demo' && (
          <DemoNotice>练习进度保存在演示模式中。</DemoNotice>
        )}
        {alert}
        {practice ? (
          otherActive ? (
            <section className="learning-start-panel">
              <h2>还有一组练习进行中</h2>
              <p>完成或结束当前练习后，可以开始新的一组。</p>
              <Link className="button button-primary" to={continuePath}>
                继续当前练习
              </Link>
            </section>
          ) : total ? (
            <PracticeSetup
              key={point.id}
              heading={title}
              total={total}
              busy={busy}
              onStart={(count) => void start(point.id, 'practice', count)}
            />
          ) : (
            <p className="learning-start-panel">这个知识点暂时没有可用练习。</p>
          )
        ) : (
          <>
            <Explanation key={point.id} point={point} />
            {point.id === nounGenderLesson.id && (
              <div className="grammar-actions grammar-lesson-practice">
                <Link
                  className="button button-primary"
                  to={activePoint === point.id ? continuePath : setupPath}
                >
                  {activePoint === point.id ? '继续本课练习' : '开始本课练习'}
                </Link>
                <Link
                  className="button button-secondary"
                  to={base + '/modules/nouns/gender' + search}
                >
                  进入词性训练
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    )
  }

  return (
    <>
      {alert}
      <GrammarCurriculum
        base={base}
        moduleId={moduleId}
        catalog={catalog}
        current={current}
        progress={progress}
        activePoint={activePoint}
        weakPage={pathname === base + '/weak'}
        startReinforcement={(id) => start(id, 'reinforce')}
      />
    </>
  )
}

function PracticeSetup({
  heading,
  total,
  busy,
  onStart,
}: {
  heading: RefObject<HTMLHeadingElement | null>
  total: number
  busy: boolean
  onStart: (count?: 5 | 10 | 20) => void
}) {
  const sizes = practiceRoundSizes(total)
  const [count, setCount] = useState<5 | 10 | 20 | undefined>(sizes[0])
  return (
    <section className="learning-start-panel grammar-section">
      <h2 ref={heading} tabIndex={-1}>
        开始一组练习
      </h2>
      <fieldset className="grammar-round-options">
        <legend>每轮题量</legend>
        {sizes.map((size) => (
          <label key={size}>
            <input
              type="radio"
              name="grammar-round"
              checked={count === size}
              onChange={() => setCount(size)}
            />
            {size} 题
          </label>
        ))}
        <label>
          <input
            type="radio"
            name="grammar-round"
            checked={count === undefined}
            onChange={() => setCount(undefined)}
          />
          全部（{total} 题）
        </label>
      </fieldset>
      <Button disabled={busy} onClick={() => onStart(count)}>
        开始练习
      </Button>
    </section>
  )
}

function GrammarAnswerReview({
  question,
  answer,
  onNext,
  busy,
  last,
}: {
  question: Parameters<typeof gradeGrammar>[0]
  answer: GrammarAnswer
  onNext: () => void
  busy: boolean
  last: boolean
}) {
  const feedback = gradeGrammar(question, answer)
  const [retry, setRetry] = useState(false)
  const [retryResult, setRetryResult] = useState<GrammarFeedback | null>(null)
  return (
    <div className="grammar-answer-review">
      <p>{question.prompt}</p>
      <GrammarFeedbackDetails feedback={feedback} />
      {retry && (
        <GrammarQuestionForm
          question={question}
          busy={busy}
          submit={(response) =>
            setRetryResult(gradeGrammar(question, response))
          }
          label="核对纠正"
        />
      )}
      {retryResult && <GrammarFeedbackDetails feedback={retryResult} />}
      <div className="grammar-actions">
        <Button disabled={busy} onClick={onNext}>
          {last ? '完成本组' : '下一题'}
        </Button>
        {feedback.outcome === 'incorrect' && !retry && (
          <Button variant="secondary" onClick={() => setRetry(true)}>
            立即纠正
          </Button>
        )}
      </div>
    </div>
  )
}
