import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Button } from '../../components/ui'
import type { GrammarQuestion } from '../../domain/grammar/catalog'
import { sentenceToken } from '../../domain/grammar/grading'
import type {
  GrammarAnswer,
  GrammarFeedback,
} from '../../domain/grammar/grading'

export function GrammarQuestionForm({
  question,
  busy,
  submit,
  label,
}: {
  question: GrammarQuestion
  busy: boolean
  submit: (answer: GrammarAnswer) => void
  label: string
}) {
  const group = useId()
  const [options, setOptions] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [ids, setIds] = useState<string[]>([])

  function move(index: number, offset: number, focused?: HTMLButtonElement) {
    const other = index + offset
    if (other < 0 || other >= ids.length) return
    const reordered = [...ids]
    ;[reordered[index], reordered[other]] = [
      reordered[other]!,
      reordered[index]!,
    ]
    setIds(reordered)
    if (focused)
      requestAnimationFrame(() => focused.focus({ preventScroll: true }))
  }
  return (
    <form
      className="grammar-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (question.kind === 'choice') {
          if (options) submit({ kind: 'choice', optionId: options })
        } else if (question.kind === 'fill') submit({ kind: 'fill', values })
        else submit({ kind: 'order', ids })
      }}
    >
      <fieldset disabled={busy}>
        <legend>{question.prompt}</legend>
        {question.kind === 'choice' && (
          <div className="learning-choices grammar-choices">
            {question.options.map((option) => (
              <label key={option.id}>
                <input
                  type="radio"
                  name={group}
                  checked={options === option.id}
                  onChange={() => setOptions(option.id)}
                />
                <span lang="de">{option.text}</span>
              </label>
            ))}
          </div>
        )}
        {question.kind === 'fill' && (
          <div className="grammar-fill">
            {question.blanks.map((blank) => (
              <label key={blank.id}>
                <span>{blank.label}</span>
                <input
                  lang="de"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={300}
                  value={values[blank.id] ?? ''}
                  onChange={(event) =>
                    setValues({
                      ...values,
                      [blank.id]: event.currentTarget.value,
                    })
                  }
                />
              </label>
            ))}
          </div>
        )}
        {question.kind === 'order' && (
          <div className="grammar-order">
            <p>点选词块组成句子。可移除词块，或用左右方向键调整位置。</p>
            <div
              className="grammar-sentence"
              aria-label="已排列的句子"
              role="group"
            >
              {ids.length === 0 && (
                <span className="muted">词块将依次出现在这里</span>
              )}
              {ids.map((id, index) => {
                const token = sentenceToken(
                  question.tokens.find((item) => item.id === id)!.text,
                  index,
                )
                return (
                  <div key={id} className="grammar-order-piece">
                    <button
                      type="button"
                      className="grammar-token"
                      aria-label={token + '，移回可用词块'}
                      onClick={() => setIds(ids.filter((item) => item !== id))}
                      onKeyDown={(event) => {
                        if (
                          event.key !== 'ArrowLeft' &&
                          event.key !== 'ArrowRight'
                        )
                          return
                        event.preventDefault()
                        move(
                          index,
                          event.key === 'ArrowLeft' ? -1 : 1,
                          event.currentTarget,
                        )
                      }}
                    >
                      <span lang="de">{token}</span>
                    </button>
                    {ids.length > 1 && (
                      <div className="grammar-order-moves">
                        <button
                          type="button"
                          aria-label={'左移 ' + token}
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowLeft size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={'右移 ' + token}
                          disabled={index === ids.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div
              className="grammar-token-bank"
              aria-label="可用词块"
              role="group"
            >
              {question.tokens
                .filter((token) => !ids.includes(token.id))
                .map((token) => (
                  <button
                    key={token.id}
                    type="button"
                    className="grammar-token"
                    onClick={() => setIds([...ids, token.id])}
                  >
                    <span lang="de">{token.text}</span>
                  </button>
                ))}
            </div>
          </div>
        )}
        <Button
          type="submit"
          disabled={busy || (question.kind === 'choice' && !options)}
        >
          {label}
        </Button>
      </fieldset>
    </form>
  )
}

export function GrammarFeedbackDetails({
  feedback,
}: {
  feedback: GrammarFeedback
}) {
  if (feedback.outcome === 'invalid')
    return <p role="alert">{feedback.message}</p>
  return (
    <div
      className={`grammar-feedback grammar-${feedback.outcome}`}
      role="status"
    >
      <strong>
        {feedback.outcome === 'correct' ? '回答正确' : '再核对一下'}
      </strong>
      {feedback.solutions.length > 0 && (
        <p>
          参考答案 <span lang="de">{feedback.solutions.join(' / ')}</span>
        </p>
      )}
      {feedback.blanks && (
        <ul>
          {feedback.blanks.map((blank) => (
            <li key={blank.id}>
              {blank.label}（{blank.correct ? '正确' : '需核对'}）
              <span lang="de">{blank.accepted.join(' / ')}</span>
            </li>
          ))}
        </ul>
      )}
      <p>{feedback.explanation}</p>
    </div>
  )
}
