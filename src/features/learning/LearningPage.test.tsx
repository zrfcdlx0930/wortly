import { StrictMode } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it, vi } from 'vitest'
import { LearningProvider } from './LearningProvider'
import LearningPage from './LearningPage'
import { demoLearningFixtures } from './catalog'
import { IndexedLearningRepository } from '../../storage/learning-repository'
import type { LearningRepository } from '../../storage/learning-repository'
import { emptyLearningState } from '../../domain/learning/model'
import type {
  LearningCommand,
  LearningIntent,
} from '../../domain/learning/model'
import { dimensionTotals } from '../../domain/learning/engine'

// 固定时钟仅用于组件测试，不是实际学习或人工审核时间。
const testClock = () => new Date('2026-10-20T09:00:00Z')
function openPage(repository: LearningRepository) {
  return render(
    <StrictMode>
      <MemoryRouter>
        <LearningProvider
          scope="demo"
          repository={repository}
          pool={demoLearningFixtures}
          clock={testClock}
        >
          <LearningPage />
        </LearningProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}
async function firstQuestion() {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: '开始本组学习' }))
  await user.click(await screen.findByRole('button', { name: '翻卡查看释义' }))
  await waitFor(() =>
    expect(screen.getByRole('button', { name: '开始基础测验' })).toBeEnabled(),
  )
  await user.click(screen.getByRole('button', { name: '开始基础测验' }))
  return user
}
describe('学习页面与存储解耦', () => {
  it('完成页默认折叠明细，展开收起不写学习事件，下一组仍保留已完成记录', async () => {
    const repository = new IndexedLearningRepository('demo', new IDBFactory())
    let sequence = 0
    const advance = async (intent: LearningIntent) => {
      const current = await repository.load()
      await repository.execute(
        {
          ...intent,
          id: `component-completion-${sequence++}`,
          scope: 'demo',
          expectedRevision: current.revision,
          day: '2026-10-20',
          at: testClock().toISOString(),
          ...(intent.type === 'start'
            ? { sessionId: 'component-completion' }
            : {}),
        } as LearningCommand,
        demoLearningFixtures,
      )
    }
    await advance({ type: 'start' })
    for (let guard = 0; guard < 150; guard++) {
      const state = await repository.load()
      if (state.session!.phase === 'complete') break
      if (state.session!.phase === 'introduce') {
        await advance({ type: 'flip' })
        await advance({ type: 'quiz' })
      } else if (state.session!.phase === 'question') {
        await advance({
          type: 'answer',
          choiceKey: state.session!.question!.correctKey,
        })
      } else await advance({ type: 'next' })
    }
    const saved = await repository.load()
    expect(saved.session!.phase).toBe('complete')
    const execute = vi.spyOn(repository, 'execute')
    const view = openPage(repository)
    const user = userEvent.setup()
    await screen.findByRole('heading', { name: '本组首次学习完成' })
    expect(screen.getByRole('button', { name: '学习下一组' })).toBeEnabled()
    expect(
      screen.getByRole('heading', { name: '演示答题记录', hidden: true }),
    ).not.toBeVisible()
    const disclosure = view.container.querySelector(
      '.completion-details > summary',
    )!
    await user.click(disclosure)
    expect(screen.getByRole('heading', { name: '演示答题记录' })).toBeVisible()
    await user.click(disclosure)
    expect(execute).not.toHaveBeenCalled()
    expect(await repository.load()).toEqual(saved)
    await user.click(screen.getByRole('button', { name: '学习下一组' }))
    await screen.findByRole('button', { name: '翻卡查看释义' })
    const next = await repository.load()
    expect(
      Object.values(next.progress).filter((word) => word.firstCompletedAt),
    ).toHaveLength(5)
    expect(next.session!.id).not.toBe(saved.session!.id)
    repository.close()
  })
  it('双击只提交一次；词义对而性别错，重新挂载仍恢复原反馈', async () => {
    const factory = new IDBFactory()
    const repository = new IndexedLearningRepository('demo', factory)
    const view = openPage(repository)
    const user = await firstQuestion()
    const answer = await screen.findByRole('button', {
      name: '苹果',
    })
    const execute = vi.spyOn(repository, 'execute')
    act(() => {
      answer.click()
      answer.click()
    })
    await screen.findByRole('heading', { name: '回答正确，继续核对。' })
    expect(
      execute.mock.calls.filter(([command]) => command.type === 'answer'),
    ).toHaveLength(1)
    expect(dimensionTotals(await repository.load()).meaning.attempts).toBe(1)
    await user.click(screen.getByRole('button', { name: '继续' }))
    await user.click(await screen.findByRole('button', { name: 'das（中性）' }))
    await screen.findByRole('heading', { name: '再核对一遍。' })
    expect(dimensionTotals(await repository.load()).gender.wrong).toBe(1)
    view.unmount()
    repository.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    openPage(reopened)
    await screen.findByRole('heading', { name: '再核对一遍。' })
    expect(screen.getByText('der（阳性）', { exact: true })).toBeVisible()
    expect(dimensionTotals(await reopened.load()).meaning.attempts).toBe(1)
    reopened.close()
  })
  it('保存失败停留当前题，不伪装成完成；重试才保存答案', async () => {
    const repository = new IndexedLearningRepository('demo', new IDBFactory())
    openPage(repository)
    const user = await firstQuestion()
    vi.spyOn(repository, 'execute').mockRejectedValueOnce(
      new Error('模拟保存失败，本次变更未提交。'),
    )
    await user.click(await screen.findByRole('button', { name: '苹果' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('模拟保存失败')
    expect(
      screen.queryByRole('heading', { name: '回答正确，继续核对。' }),
    ).not.toBeInTheDocument()
    expect(dimensionTotals(await repository.load()).meaning.attempts).toBe(0)
    await user.click(screen.getByRole('button', { name: '苹果' }))
    await screen.findByRole('heading', { name: '回答正确，继续核对。' })
    expect(dimensionTotals(await repository.load()).meaning.attempts).toBe(1)
    repository.close()
  })
  it('读取失败明确显示错误，恢复读取后才展示学习入口', async () => {
    let fails = true
    const repository: LearningRepository = {
      load: async () => {
        if (fails) throw new Error('模拟本地记录读取失败')
        return emptyLearningState('demo')
      },
      execute: async () => ({
        status: 'noop',
        state: emptyLearningState('demo'),
      }),
    }
    openPage(repository)
    await screen.findByRole('heading', { name: '本地进度暂时无法读取' })
    expect(
      screen.queryByRole('button', { name: '开始本组学习' }),
    ).not.toBeInTheDocument()
    fails = false
    fireEvent.click(screen.getByRole('button', { name: '重试读取' }))
    expect(
      await screen.findByRole('button', { name: '开始本组学习' }),
    ).toBeEnabled()
  })
})
