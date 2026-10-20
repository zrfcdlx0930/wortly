import { StrictMode } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { IDBFactory } from 'fake-indexeddb'
import { describe, it, expect, vi } from 'vitest'
import { LearningProvider } from '../learning/LearningProvider'
import {
  IndexedLearningRepository,
  learningDatabaseNames,
} from '../../storage/learning-repository'
import type { LearningState } from '../../domain/learning/model'
import { noteDimensionResult } from '../../domain/review/state'
import { reviewFixture, testNow } from '../../../tests/review-fixture'
import ReviewPage from './ReviewPage'

async function prepared(weak = false) {
  const factory = new IDBFactory(),
    { state, pool } = reviewFixture()
  if (weak) {
    noteDimensionResult(
      state,
      pool[0]!.id,
      'gender',
      false,
      'previous-learning',
      testNow.toISOString(),
    )
    state.progress[pool[0]!.id]!.dimensions.gender = {
      attempts: 1,
      correct: 0,
      wrong: 1,
      retryAttempts: 0,
    }
  }
  const repo = new IndexedLearningRepository('demo', factory)
  await repo.load()
  // 只写本测试专用内存数据库，不改应用词库和真实浏览器记录。
  await new Promise<void>((resolve, reject) => {
    const r = factory.open(learningDatabaseNames.demo)
    r.onsuccess = () => {
      const db = r.result,
        tx = db.transaction('state', 'readwrite')
      tx.objectStore('state').put(state, 'root')
      tx.oncomplete = () => {
        db.close()
        resolve()
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
    r.onerror = () => reject(r.error)
  })
  return { factory, repo, pool, state }
}
function openPage(
  context: Awaited<ReturnType<typeof prepared>>,
  mode: 'review' | 'reinforce' = 'review',
  clock = () => new Date(testNow),
) {
  return render(
    <StrictMode>
      <MemoryRouter>
        <LearningProvider
          scope="demo"
          repository={context.repo}
          pool={context.pool}
          clock={clock}
        >
          <ReviewPage mode={mode} />
        </LearningProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}
async function reveal() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: '开始到期复习' }))
  expect(screen.queryByRole('button', { name: /Good/ })).not.toBeInTheDocument()
  await user.click(await screen.findByRole('button', { name: '翻卡查看释义' }))
  await screen.findByRole('button', { name: /Good/ })
  return user
}
describe('复习与强化界面通过真实事务保存', () => {
  it('翻面不评分，双击Good只提交一次，重新挂载恢复已评分状态', async () => {
    const context = await prepared()
    const view = openPage(context)
    await reveal()
    expect((await context.repo.load()).reviewLogs).toHaveLength(0)
    const execute = vi.spyOn(context.repo, 'execute')
    const button = screen.getByRole('button', { name: /Good/ })
    act(() => {
      button.click()
      button.click()
    })
    await screen.findByText('已记录Good，本次只更新一次调度。')
    expect(
      execute.mock.calls.filter(([c]) => c.type === 'review-rate'),
    ).toHaveLength(1)
    const saved = await context.repo.load()
    expect(saved.reviewLogs).toHaveLength(1)
    expect(saved.memoryCards[saved.reviewSession!.wordIds[0]!]!.card.reps).toBe(
      1,
    )
    view.unmount()
    context.repo.close()
    context.repo = new IndexedLearningRepository('demo', context.factory)
    openPage(context)
    await screen.findByText('已记录Good，本次只更新一次调度。')
    expect(
      screen.queryByRole('button', { name: /Good/ }),
    ).not.toBeInTheDocument()
    expect(await context.repo.load()).toEqual(saved)
    context.repo.close()
  })
  it('评分保存失败仍停留翻面状态，重试才产生一条调度', async () => {
    const context = await prepared()
    openPage(context)
    const user = await reveal()
    vi.spyOn(context.repo, 'execute').mockRejectedValueOnce(
      new Error('模拟评分事务失败'),
    )
    await user.click(screen.getByRole('button', { name: /Hard/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '模拟评分事务失败',
    )
    expect((await context.repo.load()).reviewLogs).toHaveLength(0)
    expect(
      screen.queryByText('已记录Hard，本次只更新一次调度。'),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Hard/ }))
    await screen.findByText('已记录Hard，本次只更新一次调度。')
    expect((await context.repo.load()).reviewLogs).toHaveLength(1)
    context.repo.close()
  })
  it('暂停保留回忆步骤，恢复后才可评分', async () => {
    const context = await prepared()
    openPage(context)
    const user = await reveal()
    const cards = structuredClone((await context.repo.load()).memoryCards)
    await user.click(screen.getByRole('button', { name: '暂停本组，保留进度' }))
    await screen.findByRole('heading', { name: '本组已暂停，进度已保存。' })
    expect((await context.repo.load()).memoryCards).toEqual(cards)
    expect(
      screen.getByRole('link', { name: '跳过积压，继续新词' }),
    ).toHaveAttribute('href', '/learn/demo')
    await user.click(screen.getByRole('button', { name: '恢复已保存会话' }))
    await screen.findByRole('button', { name: /Good/ })
    expect((await context.repo.load()).reviewLogs).toHaveLength(0)
    context.repo.close()
  })
  it('强化两次不同会话成功才解除，FSRS卡片完全不变', async () => {
    const context = await prepared(true)
    openPage(context, 'reinforce')
    const user = userEvent.setup()
    const id = context.pool[0]!.id,
      cards = structuredClone((await context.repo.load()).memoryCards)
    await user.click(
      await screen.findByRole('button', { name: '开始薄弱点强化' }),
    )
    await user.click(await screen.findByRole('button', { name: 'der（阳性）' }))
    await screen.findByRole('heading', { name: '此维度回答正确。' })
    expect((await context.repo.load()).weakness[id]!.gender!.active).toBe(true)
    await user.click(screen.getByRole('button', { name: '继续强化' }))
    await user.click(
      await screen.findByRole('button', { name: '再进行一次独立强化' }),
    )
    await user.click(await screen.findByRole('button', { name: 'der（阳性）' }))
    await waitFor(async () =>
      expect((await context.repo.load()).weakness[id]!.gender!.active).toBe(
        false,
      ),
    )
    expect((await context.repo.load()).memoryCards).toEqual(cards)
    expect((await context.repo.load()).reviewLogs).toHaveLength(0)
    context.repo.close()
  })
  it('注入时钟倒退时显示警告且不评分，校准后恢复', async () => {
    const context = await prepared()
    let clockValue = new Date(testNow)
    openPage(context, 'review', () => new Date(clockValue))
    await reveal()
    const before: LearningState = await context.repo.load()
    clockValue = new Date('2026-10-20T08:00:00Z')
    fireEvent.focus(window)
    await screen.findByRole('alert')
    expect(screen.getByRole('button', { name: /Good/ })).toBeDisabled()
    expect(await context.repo.load()).toEqual(before)
    clockValue = new Date(testNow)
    fireEvent.focus(window)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Good/ })).toBeEnabled(),
    )
    context.repo.close()
  })
})
