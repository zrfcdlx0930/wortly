import { describe, expect, it } from 'vitest'
import { demoReducer, initialDemoState } from './demo-machine'

describe('词卡演示状态', () => {
  it('翻卡前不能作答或跳过', () => {
    expect(
      demoReducer(initialDemoState, { type: 'answer', correct: true }),
    ).toEqual(initialDemoState)
    expect(demoReducer(initialDemoState, { type: 'next', total: 3 })).toEqual(
      initialDemoState,
    )
  })
  it('翻卡可往返切换', () => {
    const back = demoReducer(initialDemoState, { type: 'flip' })
    expect(back.face).toBe('back')
    expect(demoReducer(back, { type: 'flip' }).face).toBe('front')
  })
  it('每张词卡只接受一次反馈', () => {
    const back = demoReducer(initialDemoState, { type: 'flip' })
    const answered = demoReducer(back, { type: 'answer', correct: false })
    expect(answered.feedback).toBe('incorrect')
    expect(demoReducer(answered, { type: 'answer', correct: true })).toEqual(
      answered,
    )
  })
  it('下一张恢复正面，重复继续不会跳过', () => {
    const next = demoReducer(
      { ...initialDemoState, feedback: 'correct', face: 'back' },
      { type: 'next', total: 3 },
    )
    expect(next).toEqual({ ...initialDemoState, index: 1 })
    expect(demoReducer(next, { type: 'next', total: 3 })).toEqual(next)
  })
  it('最后一张完成后不越界，可重新开始', () => {
    const complete = demoReducer(
      { ...initialDemoState, index: 2, feedback: 'correct' },
      { type: 'next', total: 3 },
    )
    expect(complete.complete).toBe(true)
    expect(demoReducer(complete, { type: 'next', total: 3 })).toEqual(complete)
    expect(demoReducer(complete, { type: 'restart' })).toEqual(initialDemoState)
  })
})
