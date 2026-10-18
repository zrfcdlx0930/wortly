import { CheckCircle, Plant } from '@phosphor-icons/react'
import { DemoNotice, PageHeading, Progress } from '../components/ui'
import { demoStats } from '../domain/demo-content'

export function RecordsPage() {
  return (
    <>
      <PageHeading
        title="每一步，都留下印记。"
        description="看见自己的积累，也找到下一次练习的方向。"
      />
      <DemoNotice />
      <div className="record-stats">
        <section>
          <Plant size={28} aria-hidden="true" />
          <h2>累计学习词汇</h2>
          <p>
            <strong>{demoStats.learned}</strong>
            <span>个</span>
          </p>
        </section>
        <section>
          <CheckCircle size={28} aria-hidden="true" />
          <h2>完成复习数量</h2>
          <p>
            <strong>{demoStats.reviews}</strong>
            <span>次</span>
          </p>
        </section>
      </div>
      <section className="weakness-panel">
        <h2>再多练一点，就更稳了</h2>
        <p className="muted">薄弱维度概览 · 以下为演示正确率</p>
        <div className="dimension-list">
          {[
            {
              name: '名词词性',
              hint: '把 der、die、das 和单词一起记',
              value: 58,
            },
            { name: '名词复数', hint: '留意词尾，也留意变音', value: 67 },
            { name: '中文释义', hint: '先认出意思，再放进例句', value: 88 },
          ].map((item) => (
            <div key={item.name}>
              <div className="dimension-title">
                <h3>{item.name}</h3>
                <strong>{item.value}%</strong>
              </div>
              <Progress
                value={item.value}
                max={100}
                label={`${item.name}演示正确率`}
              />
              <p>{item.hint}</p>
            </div>
          ))}
        </div>
        <div className="panel-footnote">
          正式版本将根据你的练习结果生成记录。本页不会随词卡演示改变。
        </div>
      </section>
    </>
  )
}
