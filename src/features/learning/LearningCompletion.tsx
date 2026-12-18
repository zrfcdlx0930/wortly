import type { RefObject } from 'react'
import { Arrival } from '../achievement/Arrival'
import { ArrowRight } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { BackLink, Button, PageHeading, Progress } from '../../components/ui'
import { dimensionTotals } from '../../domain/learning/engine'
import type { LearningState } from '../../domain/learning/model'
import { useLearning } from './context'
import { DimensionStats } from './DimensionStats'
import {
  LearningOptions,
  LearningSaveStatus,
  StudyLevelSelector,
} from './LearningStatus'
import { reviewSummary } from '../../domain/review/queries'

export function LearningCompletion({
  session,
  completed,
  today,
  remaining,
  headingRef,
  fresh,
}: {
  session: NonNullable<LearningState['session']>
  completed: number
  today: number
  remaining: number
  fresh: boolean
  headingRef: RefObject<HTMLHeadingElement | null>
}) {
  const { data, pool, day, now, scope, busy, send } = useLearning()
  const due = reviewSummary(data, pool, now, day).due
  const demo = scope === 'demo'
  const groupToday = session.wordIds.filter(
    (id) => data.progress[id]?.firstCompletedDay === day,
  ).length
  const milestone =
    fresh && today >= data.goal && today - groupToday < data.goal
  const greeting = milestone
    ? 'Ziel erreicht'
    : ['Geschafft', 'Gut gemacht', 'Weiter so'][(data.groups.length - 1) % 3]!
  const scores = dimensionTotals(data)
  const attempts = Object.values(scores).reduce(
    (sum, score) => sum + score.attempts,
    0,
  )
  return (
    <div className="learning-page learning-complete-page">
      <BackLink to="/">返回首页，保留进度</BackLink>
      <PageHeading
        title="本组首次学习完成"
        description={`今日首次学习 ${today} / ${data.goal} 词`}
      >
        <StudyLevelSelector startGroup />
      </PageHeading>
      {demo && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示</span>
          只写入独立演示库，不计入正式学习记录。
        </p>
      )}
      <section className="learning-completion-panel">
        <Arrival fresh={fresh} milestone={milestone} greeting={greeting}>
          <h2 ref={headingRef} tabIndex={-1}>
            {milestone
              ? `今天学了 ${today} 个新词，目标达成。`
              : `这组 ${completed} 个新词，学完第一遍了。`}
          </h2>
        </Arrival>
        <div className="completion-overview">
          <div>
            <ul className="arrival-words" lang="de" aria-label="本组新词">
              {session.wordIds.map((id) => {
                // 旧组可保留已下架的词条，回看只列出版本一致的原词。
                const word = pool.find(
                  (entry) =>
                    entry.id === id &&
                    entry.contentVersion === session.versions[id],
                )
                if (!word) return null
                const article =
                  word.partOfSpeech === 'noun' ? word.grammar.article : null
                return (
                  <li key={id}>
                    {article?.state === 'provided' && (
                      <small>{article.value} </small>
                    )}
                    {word.lemma}
                  </li>
                )
              })}
            </ul>
            <div className="learning-progress">
              <span>
                本组 {completed} / {session.wordIds.length} 词 · 额外练习{' '}
                {session.extraUsed} 张
              </span>
              <Progress
                value={completed}
                max={session.wordIds.length}
                label="本组首次学习进度"
              />
            </div>
          </div>
          <div className="completion-next">
            {due > 0 && (
              <Link
                className="button button-primary"
                to={`/review${demo ? '/demo' : ''}`}
              >
                先复习到期词（{due}）
              </Link>
            )}
            <h3>
              {remaining
                ? '想再学一组吗？'
                : today >= data.goal
                  ? '今天的新词学完了，歇一会儿吧。'
                  : '当前等级没有待学的新词。'}
            </h3>
            {remaining ? (
              <Button
                variant={due ? 'secondary' : 'primary'}
                disabled={busy}
                onClick={() => {
                  void send({ type: 'start' })
                }}
              >
                学习下一组
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            ) : (
              <BackLink />
            )}
            <Link className="completion-secondary" to="/records">
              {demo ? '查看正式记录（不含演示）' : '查看学习记录'}
            </Link>
            <LearningSaveStatus />
          </div>
        </div>
        {session.deferredMistakes > 0 && (
          <p className="completion-pending">
            还有{session.deferredMistakes}
            个错误维度未在本组重练，已保留记录。本组不再增加重复。
          </p>
        )}
        <details className="completion-details">
          <summary>
            查看详细答题统计
            <span>
              {demo ? '演示' : '本机'}累计 {attempts} 次答题
            </span>
          </summary>
          <div className="completion-details-body">
            <h3>{demo ? '演示答题记录' : '本机答题记录'}</h3>
            <DimensionStats scores={scores} />
          </div>
        </details>
        <p className="arrival-note">
          首次完成不代表长期掌握。下次复习时，试着先回想词义。
        </p>
      </section>
      <LearningOptions />
    </div>
  )
}
