import { useReducer, useRef } from 'react'
import {
  ArrowClockwise,
  ArrowRight,
  Check,
  CheckCircle,
  Minus,
  Sparkle,
} from '@phosphor-icons/react'
import { BackLink, Button, DemoNotice, Progress } from '../../components/ui'
import { exampleWords } from '../../domain/demo-content'
import { demoReducer, initialDemoState } from './demo-machine'

export function DemoPage() {
  const [state, dispatch] = useReducer(demoReducer, initialDemoState)
  const focusRef = useRef<HTMLDivElement>(null)
  const word = exampleWords[state.index]!
  const completed = state.complete ? exampleWords.length : state.index

  function moveNext() {
    dispatch({ type: 'next', total: exampleWords.length })
    focusRef.current?.focus()
  }

  return (
    <>
      <BackLink />
      <div className="demo-heading">
        <h1>词卡交互演示</h1>
        <span>
          {completed} / {exampleWords.length}
        </span>
      </div>
      <Progress
        value={completed}
        max={exampleWords.length}
        label="词卡演示进度"
      />
      <DemoNotice>
        3 个示例词，仅验证交互。退出或刷新会重置，不保存学习结果。
      </DemoNotice>
      <div className="demo-stage" ref={focusRef} tabIndex={-1}>
        {state.complete ? (
          <section className="completion">
            <span className="completion-mark">
              <CheckCircle size={58} weight="duotone" aria-hidden="true" />
            </span>
            <h2>一小步，完成了！</h2>
            <p>
              你体验了 3 张示例词卡。
              <br />
              这次演示不会计入正式学习记录。
            </p>
            <Button onClick={() => dispatch({ type: 'restart' })}>
              <ArrowClockwise size={20} aria-hidden="true" />
              再体验一次
            </Button>
            <BackLink />
          </section>
        ) : (
          <>
            <article
              className={`word-card ${state.feedback ? `feedback-${state.feedback}` : ''}`}
              aria-label={`示例词卡 ${state.index + 1}`}
            >
              <div className="word-card-meta">
                <span>示例 {String(state.index + 1).padStart(2, '0')}</span>
                <span>名词 · A1 示例</span>
              </div>
              <div className="word-identity" lang="de">
                <span className="article">{word.article}</span>
                <h2>{word.word}</h2>
              </div>
              {state.face === 'front' ? (
                <div className="card-front" key={`front-${state.index}`}>
                  <p>你还记得它的意思吗？</p>
                  <span>把冠词和单词，一起记住。</span>
                </div>
              ) : (
                <div className="card-back" key={`back-${state.index}`}>
                  <h3>{word.translation}</h3>
                  <p className="plural">
                    <span>复数</span>
                    <strong lang="de">{word.plural}</strong>
                  </p>
                  <div className="example">
                    <p lang="de">{word.example}</p>
                    <p>{word.exampleTranslation}</p>
                  </div>
                  <details className="grammar">
                    <summary>看看基础语法</summary>
                    <div className="grammar-body">
                      <p>{word.grammar}</p>
                    </div>
                  </details>
                </div>
              )}
              <Button
                className="flip-button"
                variant="quiet"
                onClick={() => dispatch({ type: 'flip' })}
              >
                <ArrowClockwise size={18} aria-hidden="true" />
                {state.face === 'front' ? '翻卡查看释义' : '收起释义'}
              </Button>
            </article>
            <div className="answer-area">
              {!state.feedback ? (
                <>
                  <p className="answer-hint">
                    {state.face === 'front'
                      ? '先回想一下，再翻卡确认'
                      : '回想刚才，你记住了吗？'}
                  </p>
                  <div className="answer-buttons">
                    <Button
                      variant="secondary"
                      disabled={state.face === 'front'}
                      onClick={() =>
                        dispatch({ type: 'answer', correct: false })
                      }
                    >
                      <Minus size={20} aria-hidden="true" />
                      还没记住
                    </Button>
                    <Button
                      disabled={state.face === 'front'}
                      onClick={() =>
                        dispatch({ type: 'answer', correct: true })
                      }
                    >
                      <Check size={20} aria-hidden="true" />
                      记住了
                    </Button>
                  </div>
                </>
              ) : (
                <div className={`feedback-box ${state.feedback}`}>
                  <div role="status">
                    <strong>
                      {state.feedback === 'correct' ? (
                        <>
                          <CheckCircle size={21} aria-hidden="true" />
                          答对了，继续保持！
                        </>
                      ) : (
                        <>
                          <ArrowClockwise size={21} aria-hidden="true" />
                          没关系，再看一遍。
                        </>
                      )}
                    </strong>
                    <p>
                      {state.feedback === 'correct'
                        ? '试着把它放进一句日常表达里。'
                        : `一起记：${word.article} ${word.word}，${word.translation}。`}
                    </p>
                  </div>
                  <Button onClick={moveNext}>
                    {state.index === exampleWords.length - 1
                      ? '完成演示'
                      : '下一个词'}
                    <ArrowRight size={20} aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
            <p className="demo-bottom-note">
              <Sparkle size={16} aria-hidden="true" />
              记不住，也是学习的一部分。
            </p>
          </>
        )}
      </div>
    </>
  )
}
