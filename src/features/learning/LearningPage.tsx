import { useEffect, useRef } from 'react'
import { CheckCircle, XCircle, ArrowLeft } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Button, PageHeading, Progress } from '../../components/ui'
import {
  dailyPlan,
  dimensionTotals,
  learningStats,
} from '../../domain/learning/engine'
import { dimensionNames } from '../../domain/learning/model'
import { WordCard } from '../lexicon/WordCard'
import { useLearning } from './context'
import {
  GoalSelector,
  LearningSaveStatus,
  LearningStorageStatus,
} from './LearningStatus'
import { DimensionStats } from './DimensionStats'

export default function LearningPage() {
  const { data, scope, pool, day, ready, error, busy, send } = useLearning()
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
  const stats = learningStats(data, day)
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
  const title =
    session?.phase === 'complete'
      ? '本组首次学习完成'
      : demo
        ? '隔离学习演示'
        : '今天，认识几个新词。'
  if (!pool.length)
    return (
      <section className="learning-empty">
        <PageHeading
          title="还没有已发布词条"
          description="现有10个候选仍为draft，暂时无法生成正式新词计划。"
        />
        <p>
          正式学习只接受published内容。候选预览和开发演示均不会写入正式学习统计。
        </p>
        <div className="learning-actions">
          <Link className="button button-primary" to="/learn/demo">
            进入隔离学习演示
          </Link>
          <Link className="button button-secondary" to="/library">
            查看候选词库
          </Link>
        </div>
        <Link className="back-link" to="/">
          返回学习首页
        </Link>
      </section>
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
                名词首次覆盖词义与冠词性别，复数先展示、后续抽查。没有合适间隔的错误会保留，不立即反复出题。
              </p>
            </section>
          )}
          {active && word && session.phase === 'introduce' && (
            <WordCard
              key={`${session.id}:${word.id}`}
              entry={word}
              usage={demo ? 'learning-demo' : 'learning'}
              flipped={session.back}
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
              <section className="learning-question-panel">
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
                        {choice.label}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              </section>
            )}
          {active && session.phase === 'feedback' && session.feedback && (
            <section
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
              <div role="status">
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
            </section>
          )}
          {session?.phase === 'complete' && (
            <section className="learning-completion-panel">
              <CheckCircle size={44} aria-hidden="true" />
              <h2 ref={stepHeading} tabIndex={-1}>
                这组{session.wordIds.length}个新词，走完第一遍了。
              </h2>
              <p>
                额外练习{session.extraUsed}张；已保存今日{stats.newWords}
                词首次完成记录。
              </p>
              {session.deferredMistakes > 0 && (
                <p>
                  还有{session.deferredMistakes}
                  个错误维度未在本组重练，已保留记录。本组不再增加重复。
                </p>
              )}
              <p>首次完成不代表长期掌握，正式间隔复习将在后续阶段加入。</p>
              <h3>{demo ? '演示答题记录' : '本机答题记录'}</h3>
              <DimensionStats scores={dimensionTotals(data)} />
            </section>
          )}
        </div>
        <aside className="learning-rail" aria-label="学习操作">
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
              <p>翻面后可以回到正面回想；核对过词卡，才进入基础测验。</p>
              <Button
                disabled={busy || !session.hasRevealed}
                onClick={() => {
                  void send({ type: 'quiz' })
                }}
              >
                开始基础测验
              </Button>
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
          <GoalSelector id={`${scope}-learning-goal`} />
          <p className="learning-storage-note">
            每次操作提交后自动保存，可关闭或刷新后继续。
            {demo
              ? '这里的目标和进度也仅属于演示。'
              : '只保存在当前浏览器，无云同步。'}
          </p>
          {demo && (
            <Button
              variant="quiet"
              disabled={busy}
              onClick={() => {
                void send({ type: 'reset-demo' })
              }}
            >
              重置演示进度
            </Button>
          )}
          <Link className="back-link" to="/">
            返回学习首页
          </Link>
        </aside>
      </div>
    </div>
  )
}
