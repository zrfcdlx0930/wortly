import { Arrival } from '../achievement/Arrival'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle } from '@phosphor-icons/react'
import { BackLink, Button, PageHeading, Progress } from '../../components/ui'
import { dimensionNames } from '../../domain/learning/model'
import type { Dimension } from '../../domain/learning/model'
import { activeFlow, reviewSummary } from '../../domain/review/queries'
import { ratings } from '../../domain/review/model'
import { useLearning } from '../learning/context'
import {
  LearningOptions,
  LearningSaveStatus,
  LearningStorageStatus,
} from '../learning/LearningStatus'
import { WordCard } from '../lexicon/WordCard'
import { formatReviewTime } from './format'

export default function ReviewPage({
  mode = 'review',
}: {
  mode?: 'review' | 'reinforce'
}) {
  const [arrival, setArrival] = useState<{
    mode: typeof mode
    revision: number
  }>()
  if (arrival && arrival.mode !== mode) setArrival(undefined)
  const {
    data,
    pool,
    scope,
    day,
    now,
    ready,
    error,
    busy,
    send,
    clockWarning,
  } = useLearning()
  const session =
    mode === 'review' ? data.reviewSession : data.reinforcementSession
  const focus = useRef<HTMLElement>(null)
  const phase = session?.phase,
    sequence = session?.sequence
  useEffect(() => {
    if (phase) {
      focus.current?.focus({ preventScroll: true })
      document.querySelector('main')?.scrollTo(0, 0)
    }
  }, [phase, sequence, mode])
  if (!ready || error) return <LearningStorageStatus />
  const demo = scope === 'demo',
    suffix = demo ? '/demo' : ''
  const summary = reviewSummary(data, pool, now, day)
  const blocking = activeFlow(data)
  if (blocking && blocking !== mode) {
    const target =
      blocking === 'learn'
        ? 'learn'
        : blocking === 'review'
          ? 'review'
          : 'reinforce'
    return (
      <section className="learning-empty">
        <PageHeading
          title="先继续未完成的会话"
          description="原会话和反馈已保留，完成后再安排其他任务。"
        />
        <Link className="button button-primary" to={`/${target}${suffix}`}>
          继续已保存会话
        </Link>
      </section>
    )
  }
  const start = mode === 'review' ? 'start-review' : 'start-reinforcement'
  const paused = !!session?.paused
  const available = paused
    ? 1
    : mode === 'review'
      ? summary.due
      : summary.weakTargets
  const complete = session?.phase === 'complete'
  const fresh = arrival?.revision === data.revision
  const title = mode === 'review' ? '到期复习' : '薄弱点强化'
  const review = data.reviewSession
  const reinforcement = data.reinforcementSession
  const wordId =
    mode === 'review'
      ? review?.wordIds[review.index]
      : reinforcement?.tasks[reinforcement.index]?.wordId
  const word = pool.find((entry) => entry.id === wordId)
  const weak = wordId
    ? Object.entries(data.weakness[wordId] ?? {})
        .filter(([, value]) => value?.active)
        .map(([key]) => dimensionNames[key as Dimension])
    : []
  return (
    <div className="learning-page review-page">
      <BackLink to={`/study${suffix}`}>返回今日安排，保留进度</BackLink>
      <PageHeading
        title={complete ? `本组${title}完成` : title}
        description={
          mode === 'review'
            ? `当前到期${summary.due}词 · 今日复习${summary.reviewedToday} / 建议10词`
            : '客观题只强化具体维度，不重复提交FSRS评分。'
        }
      />
      {demo && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示</span>
          使用draft夹具，模拟时间与数据不计入正式记录。
        </p>
      )}
      <LearningSaveStatus />
      {!session || complete || paused ? (
        <section
          className="learning-completion-panel demo-stage"
          ref={(node) => {
            focus.current = node
          }}
          tabIndex={-1}
          aria-label={complete ? `本组${title}完成` : title}
        >
          {complete ? (
            <Arrival
              fresh={fresh}
              milestone={fresh && mode === 'review' && summary.due === 0}
              compact={mode === 'reinforce'}
              greeting={
                mode === 'reinforce'
                  ? 'Gut geübt'
                  : summary.due === 0
                    ? 'Alles wiederholt'
                    : 'Geschafft'
              }
            >
              <h2>
                {mode === 'review'
                  ? `这组复习了 ${review!.ratings.length} 个词。${summary.due === 0 ? '当前到期词已全部复习。' : ''}`
                  : `完成了 ${reinforcement!.index} 道强化练习。`}
              </h2>
            </Arrival>
          ) : (
            <h2>
              {paused
                ? '本组已暂停，进度已保存。'
                : available
                  ? '准备好，先主动回想。'
                  : mode === 'review'
                    ? '目前没有到期复习'
                    : '目前没有可强化的薄弱目标'}
            </h2>
          )}
          {mode === 'review' ? (
            <>
              {(!complete || summary.due > 0) && (
                <p>
                  {summary.due
                    ? `还有${summary.due}个词到期，可继续更多或按自己的节奏离开。`
                    : '目前没有到期复习。未到期卡不会提前强制出题。'}
                </p>
              )}
              <p>
                下一次复习：{formatReviewTime(summary.nextDue)}（本地时间）。
              </p>
              <p>
                到期词按复习时间跨等级安排。先回忆、翻面核对，再按记忆评分。
              </p>
            </>
          ) : (
            <>
              <p>
                当前仍有{summary.weakTargets}
                项薄弱目标。至少两个不同后续会话答对，才解除弱项；同一会话最多计一次。
              </p>
              {complete && (
                <p>
                  本组额外重练{reinforcement!.extraUsed}
                  次；间隔或额度不足的错误保留，不无限重复。
                </p>
              )}
            </>
          )}
          {!pool.length && (
            <p>没有已发布内容可用于正式学习或复习。候选词仍需完成审核。</p>
          )}
          <div className="learning-actions">
            {available > 0 && (
              <Button
                disabled={busy || !!clockWarning}
                onClick={() => {
                  void send({ type: start })
                }}
              >
                {paused
                  ? '恢复已保存会话'
                  : mode === 'review'
                    ? complete
                      ? '继续复习到期词'
                      : '开始到期复习'
                    : complete
                      ? '再进行一次独立强化'
                      : '开始薄弱点强化'}
              </Button>
            )}
            <Link
              className={`button button-${available ? 'secondary' : 'primary'}`}
              to={`/learn${suffix}`}
            >
              {summary.due ? '跳过积压，继续新词' : '前往新词学习'}
            </Link>
            <Link className="button button-quiet" to={`/study${suffix}`}>
              查看今日安排
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="learning-progress">
            <span>
              {mode === 'review'
                ? `本组 ${review!.ratings.length} / ${review!.wordIds.length} 词`
                : `本组 ${reinforcement!.index + (reinforcement!.phase === 'feedback' ? 1 : 0)} / ${reinforcement!.tasks.length} 题`}
            </span>
            <Progress
              label={mode === 'review' ? '本组复习进度' : '本组强化进度'}
              value={
                mode === 'review'
                  ? review!.ratings.length
                  : reinforcement!.index +
                    (reinforcement!.phase === 'feedback' ? 1 : 0)
              }
              max={
                mode === 'review'
                  ? review!.wordIds.length
                  : reinforcement!.tasks.length
              }
            />
          </div>
          <div className="learning-layout">
            <div
              ref={(node) => {
                focus.current = node
              }}
              tabIndex={-1}
              className="demo-stage"
            >
              {mode === 'review' &&
                word &&
                (review!.phase === 'recall' ||
                  review!.phase === 'revealed') && (
                  <WordCard
                    key={`${review!.id}:${word.id}`}
                    entry={word}
                    usage={demo ? 'learning-demo' : 'learning'}
                    flipped={review!.phase === 'revealed'}
                    onFlip={() => {
                      void send({ type: 'review-flip' })
                    }}
                    disabled={busy || !!clockWarning}
                  />
                )}
              {mode === 'review' && word && review!.phase === 'rated' && (
                <section className="learning-feedback-panel correct">
                  <CheckCircle size={38} aria-hidden="true" />
                  <p className="learning-task-label">词汇等级 {word.cefr}</p>
                  <h2 lang="de">{word.lemma}</h2>
                  <p role="status">
                    已记录{review!.ratings.at(-1)!.rating}，本次只更新一次调度。
                  </p>
                  <p>
                    下一次复习：
                    {formatReviewTime(data.memoryCards[word.id]!.card.due)}
                    （本地时间）。
                  </p>
                  <p>评分已保存，刷新后仍可从这里继续。</p>
                </section>
              )}
              {mode === 'reinforce' &&
                word &&
                reinforcement!.phase === 'question' &&
                reinforcement!.question && (
                  <section className="learning-question-panel">
                    <p className="learning-task-label">
                      {dimensionNames[reinforcement!.question.dimension]} ·
                      客观强化
                    </p>
                    <h2 lang="de">{word.lemma}</h2>
                    <fieldset disabled={busy || !!clockWarning}>
                      <legend>{reinforcement!.question.prompt}</legend>
                      <div className="learning-choices">
                        {reinforcement!.question.choices.map((choice) => (
                          <Button
                            key={choice.key}
                            variant="secondary"
                            data-choice-key={choice.key}
                            onClick={() => {
                              void send({
                                type: 'reinforcement-answer',
                                choiceKey: choice.key,
                              })
                            }}
                          >
                            {choice.label}
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                  </section>
                )}
              {mode === 'reinforce' &&
                reinforcement!.phase === 'feedback' &&
                reinforcement!.feedback && (
                  <section
                    className={`learning-feedback-panel ${reinforcement!.feedback.correct ? 'correct' : 'incorrect'}`}
                  >
                    {reinforcement!.feedback.correct ? (
                      <CheckCircle size={38} aria-hidden="true" />
                    ) : (
                      <XCircle size={38} aria-hidden="true" />
                    )}
                    <h2>
                      {reinforcement!.feedback.correct
                        ? '此维度回答正确。'
                        : '再核对这个维度。'}
                    </h2>
                    <div role="status" className="learning-answer-feedback">
                      <p>你的答案：{reinforcement!.feedback.selectedLabel}</p>
                      <p>
                        正确答案：
                        <strong>{reinforcement!.feedback.correctLabel}</strong>
                      </p>
                      <p>{reinforcement!.feedback.explanation}</p>
                    </div>
                    <p>
                      独立恢复进度：
                      {data.weakness[reinforcement!.feedback.wordId]?.[
                        reinforcement!.feedback.dimension
                      ]?.successSessionIds.length ?? 0}{' '}
                      / 2。当前会话重复答对不重复累计。
                    </p>
                  </section>
                )}
            </div>
            <aside
              className="learning-rail"
              aria-label={mode === 'review' ? '复习操作' : '强化操作'}
            >
              {mode === 'review' ? (
                <>
                  <h2>
                    {review!.phase === 'recall'
                      ? '先主动回忆，再翻面。'
                      : review!.phase === 'revealed'
                        ? '按真实回忆感受评分。'
                        : '本次评分已保存。'}
                  </h2>
                  {review!.phase === 'recall' && (
                    <p>先回想中文与用法，再翻面核对，最后选择记忆评分。</p>
                  )}
                  {review!.phase === 'revealed' && (
                    <div className="rating-buttons">
                      {ratings.map((rating) => (
                        <Button
                          key={rating}
                          variant={rating === 'Good' ? 'primary' : 'secondary'}
                          disabled={busy || !!clockWarning}
                          onClick={() => {
                            void send({ type: 'review-rate', rating })
                          }}
                        >
                          <span>
                            {rating}
                            <small>
                              {rating === 'Again'
                                ? '忘记了'
                                : rating === 'Hard'
                                  ? '想起较困难'
                                  : '顺利想起'}
                            </small>
                          </span>
                        </Button>
                      ))}
                    </div>
                  )}
                  {review!.phase === 'rated' && (
                    <Button
                      disabled={busy || !!clockWarning}
                      onClick={() => {
                        void send({ type: 'review-next' }, (revision) =>
                          setArrival({ mode, revision }),
                        )
                      }}
                    >
                      {review!.index + 1 >= review!.wordIds.length
                        ? '完成本组复习'
                        : '下一个复习词'}
                    </Button>
                  )}
                  {!!weak.length && (
                    <p>
                      薄弱提示：{weak.join('、')}
                      。这些维度另做客观强化，不因本次评分自动解除。
                    </p>
                  )}
                </>
              ) : (
                <>
                  <h2>
                    {reinforcement!.phase === 'question'
                      ? '只核对当前薄弱维度。'
                      : '核对反馈后继续。'}
                  </h2>
                  <p>强化不会改动该词的FSRS卡片或到期时间。</p>
                  {reinforcement!.phase === 'feedback' && (
                    <Button
                      disabled={busy || !!clockWarning}
                      onClick={() => {
                        void send({ type: 'reinforcement-next' }, (revision) =>
                          setArrival({ mode, revision }),
                        )
                      }}
                    >
                      继续强化
                    </Button>
                  )}
                </>
              )}
              <LearningOptions />
              <Button
                variant="quiet"
                disabled={busy}
                onClick={() => {
                  void send({
                    type:
                      mode === 'review'
                        ? 'review-pause'
                        : 'reinforcement-pause',
                  })
                }}
              >
                暂停本组，保留进度
              </Button>
              <BackLink to={`/study${suffix}`}>返回今日安排</BackLink>
            </aside>
          </div>
        </>
      )}
      {(!session || complete || paused) && <LearningOptions />}
      <p className="review-time-note">
        到期按精确时间判断，每日数量按操作时本地日期统计；请保持系统时间正确。
      </p>
    </div>
  )
}
