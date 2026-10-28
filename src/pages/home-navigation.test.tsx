import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'
import { LearningContext } from '../features/learning/context'
import type { LearningContextValue } from '../features/learning/context'
import { emptyLearningState } from '../domain/learning/model'
import type { LearningState } from '../domain/learning/model'
import { applyLearningCommand } from '../domain/learning/engine'
import { noteDimensionResult } from '../domain/review/state'
import {
  reviewFixture,
  reviewCommand,
  publishedReviewFixtures,
  testNow,
} from '../../tests/review-fixture'

function LocationProbe() {
  return <output aria-label="当前路径">{useLocation().pathname}</output>
}
function open(
  state = emptyLearningState('real'),
  overrides: Partial<LearningContextValue> = {},
) {
  const value: LearningContextValue = {
    data: state,
    pool: publishedReviewFixtures,
    day: '2026-10-20',
    now: testNow,
    scope: state.scope,
    ready: true,
    busy: false,
    error: null,
    message: null,
    clockWarning: null,
    send: vi.fn(),
    reload: vi.fn(),
    ...overrides,
  }
  render(
    <MemoryRouter>
      <LearningContext.Provider value={value}>
        <HomePage />
        <LocationProbe />
      </LearningContext.Provider>
    </MemoryRouter>,
  )
  return value
}
function activeState(flow: 'learn' | 'review' | 'reinforce'): LearningState {
  const fixture = reviewFixture('real')
  const pool = fixture.pool
  let state = fixture.state
  if (flow === 'reinforce')
    noteDimensionResult(
      state,
      pool[0]!.id,
      'gender',
      false,
      'earlier-session',
      testNow.toISOString(),
    )
  const type =
    flow === 'learn'
      ? 'start'
      : flow === 'review'
        ? 'start-review'
        : 'start-reinforcement'
  state = applyLearningCommand(state, reviewCommand(state, { type }), pool)
  return state
}

describe('首页入口保留原调度及只读行为', () => {
  it('新用户可开始正式学习，主题捷径直达主题，浏览不提交事件', () => {
    const value = open()
    const before = structuredClone(value.data)
    expect(screen.getByRole('link', { name: '开始学习' })).toHaveAttribute(
      'href',
      '/learn',
    )
    expect(
      screen.getByRole('link', { name: /温故，才能知新/ }),
    ).toHaveAttribute('href', '/review')
    expect(screen.queryByRole('link', { name: /演示/ })).not.toBeInTheDocument()
    const shortcuts = within(
      screen
        .getByRole('heading', { name: '从生活里，认识德语' })
        .closest('section')!,
    )
      .getAllByRole('link')
      .slice(1)
    expect(shortcuts.map((link) => link.getAttribute('href'))).toEqual([
      '/library/greetings',
      '/library/food',
      '/library/family',
    ])
    fireEvent.click(shortcuts[1]!)
    expect(screen.getByLabelText('当前路径')).toHaveTextContent('/library/food')
    expect(value.send).not.toHaveBeenCalled()
    expect(value.data).toEqual(before)
  })
  it('有到期词时主入口优先复习，仍提供跳过积压和独立复习入口', () => {
    const { state } = reviewFixture('real')
    open(state)
    expect(screen.getByRole('link', { name: '先复习到期词' })).toHaveAttribute(
      'href',
      '/review',
    )
    expect(
      screen.getByRole('link', { name: '跳过积压，继续新词' }),
    ).toHaveAttribute('href', '/learn')
    expect(
      screen.getByRole('link', { name: /温故，才能知新/ }),
    ).toHaveTextContent('待复习 3 个词')
    expect(screen.getByText(/下一次：/)).toBeVisible()
  })
  it.each([
    ['learn', '继续学习', '/learn'],
    ['review', '继续复习', '/review'],
    ['reinforce', '继续强化', '/reinforce'],
  ] as const)('未完成%s会话沿用原优先级与地址', (flow, label, href) => {
    open(activeState(flow))
    expect(screen.getByRole('link', { name: label })).toHaveAttribute(
      'href',
      href,
    )
    expect(screen.getByText('未完成会话已保存，随时继续。')).toBeVisible()
  })
  it('新词目标完成且无到期词后，仍推荐薄弱维度强化', () => {
    const { state, pool } = reviewFixture('real', 10)
    for (const memory of Object.values(state.memoryCards))
      memory.card.due = '2026-10-21T10:00:00.000Z'
    noteDimensionResult(
      state,
      pool[0]!.id,
      'gender',
      false,
      'earlier-session',
      testNow.toISOString(),
    )
    open(state)
    expect(screen.getByRole('link', { name: '强化薄弱维度' })).toHaveAttribute(
      'href',
      '/reinforce',
    )
  })
  it('无发布词条仍清楚提示空状态，不凭空生成学习记录', () => {
    const value = open(emptyLearningState('real'), { pool: [] })
    expect(
      screen.getByText('暂无已发布词条，正式入口显示空状态。'),
    ).toBeVisible()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
    expect(value.send).not.toHaveBeenCalled()
  })
  it('读取失败保留原恢复入口', () => {
    const value = open(emptyLearningState('real'), { error: '测试读取失败' })
    expect(screen.getByRole('alert')).toHaveTextContent('原记录不会被自动清空')
    fireEvent.click(screen.getByRole('button', { name: '重试读取' }))
    expect(value.reload).toHaveBeenCalledOnce()
    expect(
      screen.queryByRole('link', { name: '开始学习' }),
    ).not.toBeInTheDocument()
  })
})
