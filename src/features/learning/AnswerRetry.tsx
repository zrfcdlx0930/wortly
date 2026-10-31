import { useState } from 'react'
import { CheckCircle, XCircle } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import type { LearningQuestion } from '../../domain/learning/model'

// 首次答案已由原事务保存；现场纠正只改变显示，不发送学习或FSRS命令。
export function AnswerRetry({
  question,
  disabled,
}: {
  question: LearningQuestion
  disabled: boolean
}) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const correct = selectedKey === question.correctKey
  return (
    <fieldset className="answer-retry" disabled={disabled || correct}>
      <legend>立即再选一次</legend>
      <p>{question.prompt}</p>
      <p
        role="status"
        className={`answer-retry-result ${correct ? 'correct' : 'incorrect'}`}
      >
        {selectedKey !== null &&
          (correct ? (
            <CheckCircle size={22} aria-hidden="true" />
          ) : (
            <XCircle size={22} aria-hidden="true" />
          ))}
        {selectedKey === null
          ? '首次答错已记录；这里可立即纠正，不改变评分。'
          : correct
            ? '这次答对了。首次答错记录保留，可继续学习。'
            : '还没选对，再试一次。首次答错记录保留。'}
      </p>
      <div className="learning-choices">
        {question.choices.map((choice) => (
          <Button
            key={choice.key}
            variant="secondary"
            aria-pressed={selectedKey === choice.key}
            onClick={() => setSelectedKey(choice.key)}
          >
            {choice.label}
          </Button>
        ))}
      </div>
    </fieldset>
  )
}
