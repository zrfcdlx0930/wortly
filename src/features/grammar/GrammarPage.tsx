import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BackLink,
  Button,
  DemoNotice,
  PageHeading,
  Progress,
} from '../../components/ui'
import { genderStats, weakIds } from '../../domain/gender/model'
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
import './grammar.css'

const kindLabels = { choice: '选择题', fill: '填空题', order: '语序题' }
type GrammarIntent<C extends GrammarCommand = GrammarCommand> =
  C extends GrammarCommand
    ? Omit<C, 'scope' | 'expectedRevision' | 'at'>
    : never

function Explanation({ point }: { point: GrammarPoint }) {
  return (
    <section
      className="learning-start-panel grammar-explanation"
      aria-label="语法讲解"
    >
      {point.blocks.map((block, index) => {
        if (block.kind === 'text') return <p key={index}>{block.text}</p>
        if (block.kind === 'example')
          return (
            <blockquote key={index}>
              <strong lang="de">{block.de}</strong>
              <p>{block.zh}</p>
            </blockquote>
          )
        return (
          <table key={index}>
            <caption>变化表</caption>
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
  )
}

export default function GrammarPage({
  practice = false,
}: {
  practice?: boolean
}) {
  const { scope, snapshot, ready, error, busy, runStorage } = useLearning()
  const { pointId } = useParams()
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
  }, [practice, stepKey])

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

  async function start(id: string, mode: 'practice' | 'reinforce') {
    if (activePoint === id) {
      navigate(`${base}/${id}/practice`)
      return
    }
    if (
      await execute({
        type: 'start',
        sessionId: crypto.randomUUID(),
        pointId: id,
        mode,
      })
    ) {
      navigate(`${base}/${id}/practice`)
    }
  }

  if (!ready || error) return <LearningStorageStatus />
  if (pointId && !point)
    return (
      <section className="empty-page">
        <PageHeading
          title="这个语法知识点暂不可用"
          description="请从语法中心选择可练习的内容。"
        />
        <Link className="button button-secondary" to={base}>
          返回语法中心
        </Link>
      </section>
    )

  const alert = errorText && (
    <p role="alert" className="grammar-alert">
      {errorText}
    </p>
  )
  const pointPath = point && `${base}/${point.id}`
  const otherActive = activePoint && activePoint !== point?.id
  if (practice && point && session?.pointId === point.id && !question)
    return (
      <section className="empty-page">
        <PageHeading
          title="练习题目版本不可用"
          description="当前会话和历史记录已保留，请使用包含该题版本的应用继续。"
        />
        <Link className="button button-secondary" to={base}>
          返回语法中心
        </Link>
      </section>
    )
  if (
    practice &&
    point &&
    session?.pointId === point.id &&
    question &&
    position
  ) {
    if (session.phase === 'complete') {
      const results = current.attempts.filter(
        (attempt) => attempt.sessionId === session.id,
      )
      return (
        <div className="learning-page grammar-page">
          <Link className="back-link" to={base}>
            返回语法中心
          </Link>
          <PageHeading title="本组语法练习已结束" description={point.title} />
          <section className="learning-start-panel">
            <h2 ref={title} tabIndex={-1}>
              练习结果
            </h2>
            <p>
              首答正确{' '}
              {results.filter(({ outcome }) => outcome === 'correct').length}{' '}
              题，已作答 {results.length} 题。
            </p>
            <div className="study-links">
              <Button
                disabled={busy}
                onClick={() => void start(point.id, 'practice')}
              >
                再练一组
              </Button>
              {progress.get(point.id)?.weak && (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void start(point.id, 'reinforce')}
                >
                  强化这个知识点
                </Button>
              )}
              <Link className="button button-secondary" to={pointPath!}>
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
        <Link className="back-link" to={base}>
          返回语法中心
        </Link>
        <PageHeading
          title={point.title}
          description={
            (session.mode === 'reinforce' ? '弱项强化' : '语法练习') +
            sampleSuffix
          }
        >
          <Link className="button button-secondary" to={pointPath!}>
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

  if (point)
    return (
      <div className="learning-page grammar-page grammar-lesson">
        <Link className="back-link" to={base}>
          返回语法中心
        </Link>
        <PageHeading
          title={point.title}
          description={`${point.level} · ${catalog.modules.find(({ id }) => id === point.moduleId)!.title}${sampleSuffix}`}
        >
          <Button
            disabled={busy || Boolean(otherActive)}
            onClick={() => void start(point.id, 'practice')}
          >
            {activePoint === point.id ? '继续练习' : '开始练习'}
          </Button>
        </PageHeading>
        {otherActive && (
          <Link className="back-link" to={`${base}/${activePoint}/practice`}>
            继续当前练习后可开始新组
          </Link>
        )}
        {alert}
        {!practice && <Explanation point={point} />}
        {practice && (
          <p>
            <Link className="back-link" to={pointPath!}>
              先查看语法讲解
            </Link>
          </p>
        )}
      </div>
    )

  const gender = snapshot?.gender
  const genderDone = Object.values(genderStats(gender?.events ?? [])).reduce(
    (total, entry) => total + entry.correct + entry.wrong,
    0,
  )
  const weak = [...progress.entries()]
    .filter(([, info]) => info.weak)
    .sort(
      ([, a], [, b]) =>
        b.lastError!.sessionNumber - a.lastError!.sessionNumber ||
        b.lastError!.step - a.lastError!.step,
    )
  const errors = current.attempts
    .filter(({ outcome }) => outcome === 'incorrect')
    .sort((a, b) => b.sessionNumber - a.sessionNumber || b.step - a.step)
  return (
    <div className="learning-page grammar-page grammar-center">
      {scope === 'demo' ? (
        <Link className="back-link" to="/grammar">
          返回正式语法中心
        </Link>
      ) : (
        <BackLink />
      )}
      <PageHeading
        title="语法中心"
        description={
          scope === 'demo'
            ? '按知识点查看讲解，或直接做题。'
            : '从词性专项开始，也可以体验新的语法练习。'
        }
      />
      {scope === 'demo' && (
        <DemoNotice>
          课程目录和原创样题供验收。练习记录保存在独立演示库。
        </DemoNotice>
      )}
      {alert}
      {activePoint && (
        <Link
          className="button button-primary"
          to={`${base}/${activePoint}/practice`}
        >
          继续未完成的语法练习
        </Link>
      )}
      {weak.length > 0 && (
        <section className="learning-start-panel grammar-section">
          <h2>待强化知识点</h2>
          <ul className="grammar-list">
            {weak.map(([id, info]) => (
              <li key={id}>
                <div>
                  <h3>
                    {catalog.points.find((item) => item.id === id)!.title}
                  </h3>
                  <p>
                    已在 {info.successfulSessions.size} / 2 个后续会话首次答对
                  </p>
                </div>
                <Button
                  variant="secondary"
                  disabled={busy || Boolean(activePoint)}
                  onClick={() => void start(id, 'reinforce')}
                >
                  开始强化
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {scope === 'demo' && (
        <GrammarCurriculum available={catalog.points.map(({ id }) => id)} />
      )}
      {catalog.points.length > 0 && (
        <section className="learning-start-panel grammar-section">
          <h2>选择知识点</h2>
          <ul className="grammar-list">
            {catalog.points.map((item) => (
              <li key={item.id}>
                <div>
                  <h3>
                    <Link to={`${base}/${item.id}`}>{item.title}</Link>
                  </h3>
                  <p>
                    {item.level} ·{' '}
                    {
                      catalog.modules.find(({ id }) => id === item.moduleId)!
                        .title
                    }
                  </p>
                </div>
                <div className="grammar-actions">
                  <Link
                    className="button button-quiet"
                    to={`${base}/${item.id}`}
                  >
                    查看讲解
                  </Link>
                  <Button
                    variant="secondary"
                    disabled={
                      busy || Boolean(activePoint && activePoint !== item.id)
                    }
                    onClick={() => void start(item.id, 'practice')}
                  >
                    {activePoint === item.id ? '继续练习' : '直接练习'}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {errors.length > 0 && (
        <details className="learning-start-panel grammar-section">
          <summary>错题记录（{errors.length}）</summary>
          <ul className="grammar-list">
            {errors.map((attempt) => (
              <li key={attempt.id}>
                <div>
                  <Link to={`${base}/${attempt.primaryPointId}`}>
                    {grammarQuestion(catalog, attempt.question)!.prompt}
                  </Link>
                  <p>
                    {grammarQuestion(catalog, attempt.question)!.explanation}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
      {scope === 'real' && (
        <section className="learning-start-panel grammar-section">
          <h2>语法练习试点</h2>
          <p>
            浏览 A1–B2 课程目录，体验 {grammarCatalogs.demo.points.length}{' '}
            个知识点的 {grammarCatalogs.demo.questions.length} 道样题。
          </p>
          <Link className="button button-primary" to="/grammar/demo">
            体验语法样题
          </Link>
        </section>
      )}
      <section className="learning-start-panel grammar-section">
        <h2>
          <span lang="de">Der / Die / Das</span> 词性训练
        </h2>
        <p>
          名词与冠词 · 已作答 {genderDone} 次 · 待强化{' '}
          {gender ? weakIds(gender).length : 0} 词
        </p>
        <Link
          className="button button-secondary"
          to={scope === 'demo' ? '/gender/demo' : '/gender'}
        >
          {gender?.session && gender.session.phase !== 'complete'
            ? '继续词性训练'
            : '进入词性训练'}
        </Link>
      </section>
    </div>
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
