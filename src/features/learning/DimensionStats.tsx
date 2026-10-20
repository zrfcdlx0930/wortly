import {
  dimensionNames,
  dimensions as allDimensions,
} from '../../domain/learning/model'
import type { Dimension, DimensionScore } from '../../domain/learning/model'

const hints: Record<Dimension, string> = {
  gender: '把 der、die、das 和单词一起记',
  plural: '留意词尾，也留意变音',
  meaning: '先认出意思，再放进例句',
  present: '结合人称回想基础现在时',
  case: '结合义项和例句核对支配格',
}
export function DimensionStats({
  scores,
  dimensions = allDimensions,
  weaknessCounts,
}: {
  scores: Record<Dimension, DimensionScore>
  dimensions?: readonly Dimension[]
  weaknessCounts?: Partial<Record<Dimension, number>>
}) {
  return (
    <div className="dimension-list">
      {dimensions.map((dimension) => {
        const score = scores[dimension]
        return (
          <section
            className="dimension-empty"
            key={dimension}
            aria-label={dimensionNames[dimension]}
          >
            <div className="dimension-title">
              <h3>{dimensionNames[dimension]}</h3>
              <span className="no-data">
                {score.attempts
                  ? `${Math.round((score.correct / score.attempts) * 100)}%`
                  : '暂无数据'}
              </span>
            </div>
            <p>
              {score.attempts
                ? `答题${score.attempts}次 · 错误${score.wrong}次 · 短期重练${score.retryAttempts}次`
                : hints[dimension]}
            </p>
            {!!weaknessCounts?.[dimension] && (
              <p className="dimension-weak-note">
                {weaknessCounts[dimension]}个词待强化 · 需两个独立后续会话成功
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}
