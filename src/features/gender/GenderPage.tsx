import { Arrival } from '../achievement/Arrival'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CheckCircle, XCircle } from '@phosphor-icons/react'
import { BackLink, Button, PageHeading, Progress } from '../../components/ui'
import { useLearning } from '../learning/context'
import { LearningStorageStatus } from '../learning/LearningStatus'
import {
  articles,
  emptyGenderState,
  genderPool,
  genderStats,
  weakIds,
} from '../../domain/gender/model'
import type { Article, GenderCommand } from '../../domain/gender/model'

type Intent =
  | { type: 'start'; mode: 'normal' | 'weak' }
  | { type: 'answer'; selected: Article }
  | { type: 'next' }
export default function GenderPage() {
  const [arrivalRevision, setArrivalRevision] = useState<number>()
  const { scope, snapshot, pool, ready, error, busy, runStorage } =
    useLearning()
  const { search } = useLocation()
  const state = snapshot?.gender ?? emptyGenderState(scope),
    session = state.session
  const nouns = genderPool(pool, scope),
    weak = weakIds(state).filter((id) => nouns.some((w) => w.id === id))
  const word = session
    ? nouns.find((w) => w.id === session.wordIds[session.index])
    : undefined
  const answers = session
    ? state.events.filter((e) => e.sessionId === session.id)
    : []
  const answer = session
    ? answers.find((e) => e.index === session.index)
    : undefined
  const complete = session?.phase === 'complete',
    active = session && !complete
  const heading = useRef<HTMLHeadingElement>(null),
    pending = useRef(false)
  const [message, setMessage] = useState(''),
    [failure, setFailure] = useState('')
  const phase = session?.phase,
    sessionId = session?.id,
    index = session?.index
  useEffect(() => {
    if (phase) heading.current?.focus({ preventScroll: true })
  }, [sessionId, index, phase])
  async function act(intent: Intent) {
    if (pending.current || !runStorage) return
    pending.current = true
    setFailure('')
    setMessage('')
    const meta = {
      scope,
      expectedRevision: state.revision,
      at: new Date().toISOString(),
    }
    const command: GenderCommand =
      intent.type === 'start'
        ? { ...meta, ...intent, sessionId: crypto.randomUUID() }
        : { ...meta, ...intent, sessionId: session!.id, index: session!.index }
    try {
      const result = await runStorage((repo) => {
        if (!repo.executeGender)
          throw Error('当前存储不支持词性训练，请更新应用')
        return repo.executeGender(command, pool)
      })
      if (
        result.status === 'applied' &&
        result.state.session?.phase === 'complete'
      )
        setArrivalRevision(result.state.revision)
      if (result.status === 'conflict')
        setMessage('另一页面已更新训练，已载入最新题目。')
    } catch (cause) {
      setFailure(
        cause instanceof Error ? cause.message : '保存失败，请重试当前题。',
      )
    } finally {
      pending.current = false
    }
  }
  if (!ready || error) return <LearningStorageStatus />
  const correct = answers.filter((e) => e.selected === e.article).length,
    errors = answers.filter((e) => e.selected !== e.article)
  const stats = genderStats(state.events)
  return (
    <div className="learning-page gender-page">
      <BackLink
        to={
          (scope === 'demo'
            ? '/grammar/demo/modules/nouns'
            : '/grammar/modules/nouns') + search
        }
      >
        返回名词与冠词，保留训练
      </BackLink>
      <PageHeading title="Der / Die / Das" description="德语名词词性专项训练" />
      {scope === 'demo' && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示</span>
          只保存演示训练，不计入正式记录。
        </p>
      )}
      {failure && <p role="alert">{failure}</p>}
      {message && <p role="status">{message}</p>}
      {!nouns.length ? (
        <section className="learning-start-panel">
          <h2>暂无可训练的名词</h2>
          <p>
            需要具有明确冠词和性别信息的{scope === 'real' ? '已发布' : '演示'}
            名词。
          </p>
        </section>
      ) : (
        <>
          {active && (
            <div className="learning-progress">
              <span>
                第{session.index + 1} / {session.wordIds.length}题
              </span>
              <Progress
                value={answers.length}
                max={session.wordIds.length}
                label="词性训练进度"
              />
            </div>
          )}
          {active ? (
            !word || word.contentVersion !== session.versions[word.id] ? (
              <p role="alert">
                训练词条版本不兼容，记录已保留。请使用匹配词库的应用版本。
              </p>
            ) : (
              <div className="learning-layout">
                <section className="learning-question-panel gender-question">
                  <p className="learning-task-label">
                    {session.mode === 'weak' ? '弱项强化' : '基础词性检测'}
                  </p>
                  <h2 ref={heading} tabIndex={-1} lang="de">
                    {word.lemma}
                  </h2>
                  <p className="gender-meaning">{word.meaningsZh.join('；')}</p>
                  <fieldset disabled={busy || session.phase !== 'question'}>
                    <legend>选择这个名词的冠词</legend>
                    <div className="learning-choices gender-choices">
                      {articles.map((article) => (
                        <Button
                          key={article}
                          variant="secondary"
                          aria-pressed={answer?.selected === article}
                          data-answer-state={
                            answer
                              ? article === answer.article
                                ? 'correct'
                                : article === answer.selected
                                  ? 'wrong'
                                  : undefined
                              : undefined
                          }
                          onClick={() => {
                            void act({ type: 'answer', selected: article })
                          }}
                        >
                          <span lang="de">{article}</span>
                          {answer &&
                            (article === answer.article ||
                              article === answer.selected) && (
                              <small className="gender-choice-note">
                                {article === answer.article ? '正确' : '所选'}
                              </small>
                            )}
                        </Button>
                      ))}
                    </div>
                  </fieldset>
                </section>
                <aside className="learning-rail">
                  {answer ? (
                    <section
                      className="gender-feedback"
                      data-result={
                        answer.selected === answer.article
                          ? 'correct'
                          : 'incorrect'
                      }
                    >
                      <div className="gender-feedback-title">
                        {answer.selected === answer.article ? (
                          <CheckCircle size={28} aria-hidden="true" />
                        ) : (
                          <XCircle size={28} aria-hidden="true" />
                        )}
                        <h2>
                          {answer.selected === answer.article
                            ? '回答正确'
                            : '这次选错了'}
                        </h2>
                      </div>
                      <p role="status">
                        正确冠词：
                        <strong lang="de">
                          {answer.article} {word.lemma}
                        </strong>
                      </p>
                      <p>
                        你的首次选择：<span lang="de">{answer.selected}</span>
                      </p>
                      <Button
                        disabled={busy}
                        onClick={() => {
                          void act({ type: 'next' })
                        }}
                      >
                        {session.index + 1 === session.wordIds.length
                          ? '查看训练结果'
                          : '下一题'}
                      </Button>
                    </section>
                  ) : (
                    <>
                      <h2>记住名词，也记住冠词。</h2>
                      <p>每题只记录首次选择，答后核对，再进入下一题。</p>
                    </>
                  )}
                  <p className="muted">
                    这里单独记录词性成绩，不影响每日新词和复习安排。
                  </p>
                </aside>
              </div>
            )
          ) : (
            <section className="learning-start-panel gender-summary">
              <h2 ref={heading} tabIndex={-1}>
                {complete ? '本轮词性训练完成' : '练习名词的冠词与性别'}
              </h2>
              {complete ? (
                <>
                  <Arrival
                    compact
                    fresh={arrivalRevision === state.revision}
                    greeting={errors.length ? 'Gut geübt' : 'Alles richtig'}
                  >
                    <p role="status">
                      共{answers.length}题 · 首次答对{correct}题 · 正确率
                      {Math.round((correct / answers.length) * 100)}%
                    </p>
                  </Arrival>
                  {errors.length ? (
                    <>
                      <h3>本轮错题</h3>
                      <ul className="gender-errors">
                        {errors.map((e) => (
                          <li key={e.id}>
                            <strong lang="de">
                              {nouns.find((w) => w.id === e.wordId)?.lemma ??
                                e.wordId}
                            </strong>
                            <span>
                              你的选择 <b lang="de">{e.selected}</b> → 正确{' '}
                              <b lang="de">{e.article}</b>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p>本轮全部首次答对。</p>
                  )}
                </>
              ) : (
                <p>
                  共{nouns.length}
                  个名词，每轮最多10题：看词义、选冠词、核对答案。
                </p>
              )}
              <div className="learning-actions">
                <Button
                  disabled={busy}
                  onClick={() => {
                    void act({ type: 'start', mode: 'normal' })
                  }}
                >
                  {complete ? '再次训练' : '开始词性训练'}
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy || !weak.length}
                  onClick={() => {
                    void act({ type: 'start', mode: 'weak' })
                  }}
                >
                  强化弱项{weak.length ? `（${weak.length}词）` : ''}
                </Button>
              </div>
              {!weak.length ? (
                <p className="muted">暂无词性弱项，可以开始正常训练。</p>
              ) : (
                <p className="muted">
                  先练错过的词，搭配普通名词；分两轮答对同一词后，它会回到普通练习。
                </p>
              )}
              {!!state.events.length && (
                <details>
                  <summary>
                    累计词性记录（{Object.keys(stats).length}词）
                  </summary>
                  <ul className="gender-errors">
                    {Object.entries(stats).map(([id, s]) => (
                      <li key={id}>
                        <strong lang="de">
                          {nouns.find((w) => w.id === id)?.lemma ?? id}
                        </strong>
                        <span>
                          正确{s.correct}次 · 错误{s.wrong}次 · 连续正确
                          {s.streak}次
                          {Object.entries(s.confusions).length
                            ? ` · 曾误选 ${Object.entries(s.confusions)
                                .map(([a, n]) => `${a}×${n}`)
                                .join('、')}`
                            : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
