import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui'
import {
  curriculumLevels,
  curriculumPoints,
  grammarCurriculum,
  levelPlan,
} from '../../content/grammar/curriculum'
import type { StudyLevel } from '../../domain/lexicon/study-levels'

export function GrammarCurriculum({
  available,
}: {
  available: readonly string[]
}) {
  const [level, setLevel] = useState<StudyLevel>('A1')
  const points = curriculumPoints.filter((item) => item.level === level)
  const [min, max] = levelPlan[level].questions

  return (
    <details className="learning-start-panel grammar-section grammar-curriculum">
      <summary>A1–B2 课程目录（{curriculumPoints.length} 点）</summary>
      <div
        className="grammar-actions grammar-curriculum-levels"
        role="group"
        aria-label="课程等级"
      >
        {curriculumLevels.map((item) => (
          <Button
            key={item}
            variant={level === item ? 'primary' : 'secondary'}
            aria-pressed={level === item}
            onClick={() => setLevel(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      <p>
        {level} · {points.length} 个知识点 · 每点建议 {min}–{max} 题
      </p>
      {grammarCurriculum.map((module) => {
        const rows = points.filter(({ moduleId }) => moduleId === module.id)
        if (!rows.length) return null
        return (
          <details key={level + module.id}>
            <summary>
              {module.title}（{rows.length}）
            </summary>
            <ul className="grammar-list">
              {rows.map((item) => (
                <li key={item.id}>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.goal}</p>
                  </div>
                  {available.includes(item.id) ? (
                    <Link
                      className="button button-secondary"
                      to={'/grammar/demo/' + item.id}
                    >
                      查看样本
                    </Link>
                  ) : item.id === 'noun-gender' ? (
                    <Link className="button button-secondary" to="/gender/demo">
                      进入词性训练
                    </Link>
                  ) : (
                    <span className="muted">规划中</span>
                  )}
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </details>
  )
}
