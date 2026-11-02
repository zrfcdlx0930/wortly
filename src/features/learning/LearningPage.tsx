import { useEffect, useRef } from 'react'
import { CheckCircle, XCircle, ArrowLeft } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Button, PageHeading, Progress } from '../../components/ui'
import { dailyPlan, learningStats } from '../../domain/learning/engine'
import { dimensionNames } from '../../domain/learning/model'
import { WordCard } from '../lexicon/WordCard'
import { useLearning } from './context'
import {
  LearningOptions,
  LearningSaveStatus,
  LearningStorageStatus,
} from './LearningStatus'
import { LearningCompletion } from './LearningCompletion'
import { AnswerRetry } from './AnswerRetry'
import { reviewSummary, activeFlow } from '../../domain/review/queries'

export default function LearningPage() {
  const { data, scope, pool, day, now, ready, error, busy, send } =
    useLearning()
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const session = data.session
  const phase = session?.phase
  const wordId = session?.task.wordId
  const dimension = session?.question?.dimension
  useEffect(() => {
    if (phase && phase !== 'introduce')
      stepHeading.current?.focus({ preventScroll: true })
  }, [phase, wordId, dimension])
  if (!ready || error) return <LearningStorageStatus />
  const demo = scope === 'demo'
  const stats = learningStats(data, day, now)
  const due = reviewSummary(data, pool, now, day).due
  const otherFlow = activeFlow(data)
  if (otherFlow && otherFlow !== 'learn')
    return (
      <section className="learning-empty">
        <PageHeading
          title="先继续未完成的会话"
          description="可在复习或强化页暂停本组并保留进度，再继续新词。"
        />
        <Link
          className="button button-primary"
          to={`/${otherFlow === 'review' ? 'review' : 'reinforce'}${scope === 'demo' ? '/demo' : ''}`}
        >
          继续已保存会话
        </Link>
      </section>
    )
  const plan = dailyPlan(data, pool, day)
  const remaining = plan.wordIds.filter(
    (id) => !data.progress[id]?.firstCompletedAt,
  )
  const doneInGroup =
    session?.wordIds.filter((id) => data.progress[id]?.firstCompletedAt)
      .length ?? 0
  const word = session
    ? pool.find((entry) => entry.id === session.task.wordId)
    : undefined
  const active = session && session.phase !== 'complete'
  const title = demo ? '隔离学习演示' : '今天，认识几个新词。'
  if (!pool.length)
    return (
      <section className="learning-empty">
        <PageHeading
          title="还没有已发布词条"
          description="候选词尚未发布，暂时无法生成正式新词计划。"
        />
        <p>
          正式学习只接受published内容。候选预览和开发演示均不会写入正式学习统计。
        </p>
        <div className="learning-actions">
          <Link className="button button-secondary" to="/library">
            查看候选词库
          </Link>
        </div>
        <Link className="back-link" to="/">
          返回学习首页
        </Link>
      </section>
    )
  if (session?.phase === 'complete')
    return (
      <LearningCompletion
        session={session}
        completed={doneInGroup}
        today={stats.newWords}
        remaining={remaining.length}
        headingRef={stepHeading}
      />
    )
  return (
    <div className={`learning-page ${demo ? 'learning-demo-page' : ''}`}>
      <Link className="back-link" to="/">
        <ArrowLeft size={18} aria-hidden="true" />
        返回首页，保留进度
      </Link>
      <PageHeading
        title={title}
        description={`今日首次学习 ${stats.newWords} / ${data.goal} 词 · 每组最多5个新词`}
      />
      {demo && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示</span>
          使用未审核候选的夹具副本，只写入独立演示库，不计入正式记录。
        </p>
      )}
      {session && (
        <div className="learning-progress">
          <span>
            本组 {doneInGroup} / {session.wordIds.length} 词
          </span>
          <Progress
            value={doneInGroup}
            max={session.wordIds.length}
            label="本组首次学习进度"
          />
        </div>
      )}
      <div className="learning-layout">
        <div className="learning-workspace">
          {!session && (
            <section className="learning-start-panel">
              <h2>先回想，再核对。</h2>
              <p>
                今天准备了{remaining.length}个可用新词，从一组
                {Math.min(5, remaining.length)}词开始。
              </p>
              <ol>
                <li>翻卡认识词义和词形</li>
                <li>完成当前词的基础客观题</li>
                <li>核对反馈，再进入下一词</li>
              </ol>
              <p>
                名词首次覆盖词义与冠词性别，复数先展示、后续抽查。答错可立即纠正，间隔重练仍按原计划安排。
              </p>
            </section>
          )}
          {active && word && session.phase === 'introduce' && (
            <WordCard
              key={`${session.id}:${word.id}`}
              entry={word}
              usage={demo ? 'learning-demo' : 'learning'}
              flipped={session.back}
              hideFrontAnswers={!session.hasRevealed}
              onFlip={() => {
                void send({ type: 'flip' })
              }}
              disabled={busy}
            />
          )}
          {active &&
            word &&
            session.phase === 'question' &&
            session.question && (
              <section
                className="learning-question-panel"
                key={`${session.id}:${session.sequence}`}
              >
                <p className="learning-task-label">
                  {session.task.kind === 'retry'
                    ? '短期重练'
                    : session.task.kind === 'plural-check'
                      ? '复数抽查'
                      : '基础测验'}{' '}
                  · {dimensionNames[session.question.dimension]}
                </p>
                <h2 lang="de" ref={stepHeading} tabIndex={-1}>
                  {word.lemma}
                </h2>
                <fieldset disabled={busy}>
                  <legend>{session.question.prompt}</legend>
                  <div className="learning-choices">
                    {session.question.choices.map((choice) => (
                      <Button
                        key={choice.key}
                        variant="secondary"
                        data-choice-key={choice.key}
                        onClick={() => {
                          void send({ type: 'answer', choiceKey: choice.key })
                        }}
                      >
                        <span>{choice.label}</span>
                      </Button>
                    ))}
                  </div>
                </fieldset>
              </section>
            )}
          {active && session.phase === 'feedback' && session.feedback && (
            <section
              key={`${session.id}:${session.sequence}`}
              className={`learning-feedback-panel ${session.feedback.correct ? 'correct' : 'incorrect'}`}
            >
              {session.feedback.correct ? (
                <CheckCircle size={38} aria-hidden="true" />
              ) : (
                <XCircle size={38} aria-hidden="true" />
              )}
              <h2 ref={stepHeading} tabIndex={-1}>
                {session.feedback.correct
                  ? '回答正确，继续核对。'
                  : '再核对一遍。'}
              </h2>
              <div role="status" className="learning-answer-feedback">
                <p>你的答案：{session.feedback.selectedLabel}</p>
                <p className="correct-answer">
                  正确答案：<strong>{session.feedback.correctLabel}</strong>
                </p>
                <p>{session.feedback.explanation}</p>
                {!session.feedback.correct && (
                  <p>
                    错误已按{dimensionNames[session.feedback.dimension]}
                    记录；满足两张其他词卡间隔且本组仍有额度时，会安排短期重练。
                  </p>
                )}
              </div>
              {!session.feedback.correct && session.question && (
                <AnswerRetry question={session.question} disabled={busy} />
              )}
            </section>
          )}
        </div>
        <aside className="learning-rail" aria-label="学习操作">
          {!active && due > 0 && (
            <Link
              className="button button-primary"
              to={`/review${demo ? '/demo' : ''}`}
            >
              先复习到期词（{due}）
            </Link>
          )}
          <h2>
            {active
              ? session.phase === 'introduce'
                ? '先在心里回想中文。'
                : session.phase === 'question'
                  ? '按当前问题选择。'
                  : '核对后，再迈一步。'
              : remaining.length
                ? '准备好这一小组。'
                : '当前可用新词已完成。'}
          </h2>
          {active && session.phase === 'introduce' && (
            <>
              <p>翻面学习后开始基础测验，也可直接测试当前词汇。</p>
              <Button
                disabled={busy || !session.hasRevealed}
                onClick={() => {
                  void send({ type: 'quiz' })
                }}
              >
                开始基础测验
              </Button>
              {!session.hasRevealed && (
                <Button
                  variant="quiet"
                  disabled={busy}
                  onClick={() => {
                    void send({ type: 'quiz', direct: true })
                  }}
                >
                  直接测试
                </Button>
              )}
            </>
          )}
          {active && session.phase === 'question' && (
            <p>每题只有一个正确选项。作答后会先显示正确答案和说明。</p>
          )}
          {active && session.phase === 'feedback' && (
            <Button
              disabled={busy}
              onClick={() => {
                void send({ type: 'next' })
              }}
            >
              继续
            </Button>
          )}
          {!active && remaining.length > 0 && (
            <Button
              variant={due ? 'secondary' : 'primary'}
              disabled={busy}
              onClick={() => {
                void send({ type: 'start' })
              }}
            >
              {session ? '学习下一组' : '开始本组学习'}
            </Button>
          )}
          {!active && !remaining.length && (
            <p>
              {stats.newWords >= data.goal
                ? '今日目标已完成。'
                : '可用词条不足每日目标，不会用未发布内容补数。'}
            </p>
          )}
          <LearningSaveStatus />
          <p className="learning-retention-note">首次学习完成 ≠ 长期记忆成功</p>
          <LearningOptions />
          <Link className="back-link" to="/">
            返回学习首页
          </Link>
        </aside>
      </div>
    </div>
  )
}
