import { useId } from 'react'
import { GlideSelect } from '../../components/GlideSelect'
import {
  defaultStudyLevel,
  studyLevels,
} from '../../domain/lexicon/study-levels'
import type { StudyLevel } from '../../domain/lexicon/study-levels'
import { previewStudyLevels } from './catalog'
import { useLearning } from './context'

const levelLabels: Record<StudyLevel, string> = {
  A1: '基础入门',
  A2: '初级进阶',
  B1: '独立表达',
  B2: '中高级应用',
}

const levelOptions = studyLevels.map((level) => ({
  value: level,
  prefix: level,
  label: levelLabels[level],
}))

export function StudyLevelSelector({
  startGroup = false,
}: {
  startGroup?: boolean
}) {
  const { scope, snapshot, busy, send } = useLearning()
  const id = useId()

  if (scope === 'demo' && !previewStudyLevels) return null
  return (
    <div className="study-level-control">
      <label id={`${id}-label`} className="field-label" htmlFor={id}>
        学习等级
      </label>
      <GlideSelect
        id={id}
        value={snapshot?.selectedLevel ?? defaultStudyLevel}
        options={levelOptions}
        disabled={busy}
        onChange={(level) =>
          void send({ type: 'set-level', level, startGroup })
        }
        compact
      />
    </div>
  )
}
