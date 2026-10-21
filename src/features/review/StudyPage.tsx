import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/ui'
import { useLearning } from '../learning/context'
import {
  LearningOptions,
  LearningSaveStatus,
  LearningStorageStatus,
} from '../learning/LearningStatus'
import { dailyPlan } from '../../domain/learning/engine'
import {
  activeFlow,
  recommendedFlow,
  reviewSummary,
} from '../../domain/review/queries'
import { formatReviewTime } from './format'

export default function StudyPage() {
  const { data, pool, scope, day, now, ready, error } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const suffix = scope === 'demo' ? '/demo' : ''
  const summary = reviewSummary(data, pool, now, day)
  const plan = dailyPlan(data, pool, day)
  const remaining = plan.wordIds.filter(
    (id) => !data.progress[id]?.firstCompletedAt,
  ).length
  const recommended = recommendedFlow(data, pool, now)
  const unfinished = activeFlow(data)
  const href = {
    learn: `/learn${suffix}`,
    review: `/review${suffix}`,
    reinforce: `/reinforce${suffix}`,
  }
  const names = {
    learn: '新词学习',
    review: '到期复习',
    reinforce: '薄弱点强化',
  }
  return (
    <div className="learning-page study-page">
      <Link className="back-link" to="/">
        返回学习首页
      </Link>
      <PageHeading
        title={scope === 'demo' ? '隔离复习与强化演示' : '今天，按节奏巩固。'}
        description="先处理到期复习，再学新词，最后强化具体薄弱维度。"
      />
      {scope === 'demo' && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示</span>
          候选夹具和模拟时钟仅保存在独立演示库，不计入正式记录。
        </p>
      )}
      <section className="learning-start-panel">
        <dl className="completion-facts">
          <div>
            <dt>当前到期</dt>
            <dd>
              {summary.due}
              <span>词</span>
            </dd>
          </div>
          <div>
            <dt>今日复习</dt>
            <dd>
              {summary.reviewedToday}
              <span>/ 建议10词</span>
            </dd>
          </div>
          <div>
            <dt>薄弱目标</dt>
            <dd>
              {summary.weakTargets}
              <span>项</span>
            </dd>
          </div>
        </dl>
        <p>下一次复习：{formatReviewTime(summary.nextDue)}（本地时间）。</p>
        {recommended ? (
          <>
            <h2 className="study-next-title">
              {unfinished ? '继续已保存的会话' : `建议先${names[recommended]}`}
            </h2>
            <Link className="button button-primary" to={href[recommended]}>
              {unfinished
                ? `继续${names[recommended]}`
                : `进入${names[recommended]}`}
            </Link>
          </>
        ) : (
          <>
            <h2 className="study-next-title">
              {pool.length ? '当前安排已完成。' : '暂无已发布词条'}
            </h2>
            <p>
              {pool.length
                ? '没有到期或待学内容时无需反复练习，可按下一次复习时间回来。'
                : '候选词尚未发布。正式学习与复习不会使用未发布内容。'}
            </p>
          </>
        )}
        <div className="study-links">
          {scope === 'demo' && (
            <>
              <Link className="back-link" to="/settings/demo">
                演示备份与设置
              </Link>
              <Link className="back-link" to="/records/demo">
                演示学习记录
              </Link>
            </>
          )}
          <Link className="button button-secondary" to={href.review}>
            查看到期复习
          </Link>
          <Link className="button button-secondary" to={href.learn}>
            {summary.due
              ? '跳过积压，继续新词'
              : `新词学习（本日剩余${remaining}词）`}
          </Link>
          <Link className="button button-secondary" to={href.reinforce}>
            查看薄弱点强化
          </Link>
          {data.reviewSession?.paused && (
            <Link className="button button-quiet" to={href.review}>
              恢复已保存复习
            </Link>
          )}
          {data.reinforcementSession?.paused && (
            <Link className="button button-quiet" to={href.reinforce}>
              恢复已保存强化
            </Link>
          )}
        </div>
        <p>
          复习建议量是每天10个不同词，可继续更多，也可跳过积压。整体回忆评分与客观题错误维度分别记录。
        </p>
        {summary.unavailable > 0 && (
          <p>
            另有{summary.unavailable}
            张历史卡因当前词条版本或发布状态不符暂不可复习，原记录保留。
          </p>
        )}
        <LearningSaveStatus />
      </section>
      <LearningOptions />
      {scope === 'real' && (
        <Link className="back-link" to="/study/demo">
          进入隔离复习演示
        </Link>
      )}
    </div>
  )
}
