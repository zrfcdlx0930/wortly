import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'
import { RecordsPage } from './RecordsPage'
import { LibraryPage } from './LibraryPage'

// 这里只检查初始界面；真实IndexedDB/恢复由存储测试与Chromium单独验证。
vi.mock('../features/learning/context', async () => {
  const { emptyLearningState } = await import('../domain/learning/model')
  return {
    useLearning: () => ({
      data: emptyLearningState('real'),
      pool: [],
      scope: 'real',
      day: '2026-10-20',
      now: new Date('2026-10-20T10:00:00Z'),
      clockWarning: null,
      ready: true,
      busy: false,
      error: null,
      message: null,
      send: vi.fn(),
      reload: vi.fn(),
    }),
  }
})

describe('阶段 01 默认未开始状态', () => {
  it('记录汇总为零，未采集的正确率保持缺失而不是百分比', () => {
    render(
      <MemoryRouter>
        <RecordsPage />
      </MemoryRouter>,
    )
    for (const label of ['累计学习词汇', '完成复习数量']) {
      expect(
        within(screen.getByRole('region', { name: label })).getByText('0'),
      ).toBeVisible()
    }
    expect(screen.getAllByText('暂无数据')).toHaveLength(3)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByText(/\d+%/)).not.toBeInTheDocument()
    expect(screen.getByText(/当前尚无正式学习记录/)).toBeVisible()
  })
  it('首页没有已完成日期或虚构待复习词数', () => {
    const { container } = render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )
    expect(screen.getByText(/今日尚未开始/)).toBeVisible()
    expect(screen.getByLabelText('连续学习未开始')).toHaveTextContent(
      '连续 0 天',
    )
    expect(container.querySelectorAll('.day-dot.done')).toHaveLength(0)
    expect(
      screen.queryByRole('link', { name: '体验词卡演示' }),
    ).not.toBeInTheDocument()
    expect(container.querySelector('a[href$="/demo"]')).toBeNull()
    expect(container.querySelector('.home-review strong')).toHaveTextContent(
      '0',
    )
  })
  it('八个主题展示实际候选与发布数量，不虚构学习进度', () => {
    render(
      <MemoryRouter>
        <LibraryPage />
      </MemoryRouter>,
    )
    expect(
      within(screen.getByRole('list', { name: '主题目录' })).getAllByRole(
        'listitem',
      ),
    ).toHaveLength(8)
    const food = screen.getByRole('link', { name: /吃点什么/ })
    expect(food).toHaveAttribute('href', '/library/food')
    expect(food).toHaveTextContent('10 词')
    expect(within(food).getByLabelText('10 个已发布词条')).toBeVisible()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
})
