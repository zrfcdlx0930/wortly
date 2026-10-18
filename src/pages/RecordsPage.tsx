import { CheckCircle, Plant } from '@phosphor-icons/react'
import { InitialStateNotice, LearnLink, PageHeading } from '../components/ui'
import { initialLearningState } from '../domain/initial-learning-state'

export function RecordsPage() {
  return (
    <div className="records-page">
      <PageHeading
        title="每一步，都留下印记。"
        description="从第一词开始积累，按照自己的节奏慢慢来。"
      />
      <InitialStateNotice />
      <div className="records-layout">
        <div className="record-overview">
          <div className="record-stats">
            <section aria-labelledby="learned-title">
              <Plant size={28} aria-hidden="true" />
              <h2 id="learned-title">累计学习词汇</h2>
              <p>
                <strong>{initialLearningState.learned}</strong>
                <span>词</span>
              </p>
            </section>
            <section aria-labelledby="reviews-title">
              <CheckCircle size={28} aria-hidden="true" />
              <h2 id="reviews-title">完成复习数量</h2>
              <p>
                <strong>{initialLearningState.reviews}</strong>
                <span>次</span>
              </p>
            </section>
          </div>
          <section className="record-empty">
            <h2>第一步，还没开始。</h2>
            <p>
              正式学习功能尚未开放，现在可以先体验词卡。演示结束后，这里仍保持未开始状态。
            </p>
            <LearnLink />
          </section>
        </div>
        <section className="weakness-panel" aria-labelledby="dimensions-title">
          <h2 id="dimensions-title">薄弱维度概览</h2>
          <p className="muted">有练习记录后，再显示各维度的正确率。</p>
          <div className="dimension-list">
            {initialLearningState.dimensions.map((item) => (
              <section
                className="dimension-empty"
                key={item.name}
                aria-label={item.name}
              >
                <div className="dimension-title">
                  <h3>{item.name}</h3>
                  <span className="no-data">
                    {item.accuracy === null ? '暂无数据' : `${item.accuracy}%`}
                  </span>
                </div>
                <p>{item.hint}</p>
              </section>
            ))}
          </div>
          <p className="panel-footnote">
            没有练习记录，不计算正确率；当前也未保存正式学习数据。
          </p>
        </section>
      </div>
    </div>
  )
}
