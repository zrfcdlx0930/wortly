import { StrictMode } from 'react'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { IDBFactory } from 'fake-indexeddb'
import { describe, it, expect, vi } from 'vitest'
import { LearningProvider } from '../learning/LearningProvider'
import { IndexedLearningRepository } from '../../storage/learning-repository'
import GenderPage from './GenderPage'
import { useLearning } from '../learning/context'
import type { LearningSnapshot } from '../../domain/backup/model'
import { demoLearningFixtures } from '../learning/catalog'

function open(repo: IndexedLearningRepository) {
  return render(
    <StrictMode>
      <MemoryRouter>
        <LearningProvider scope="demo" repository={repo}>
          <GenderPage />
        </LearningProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}
describe('词性专项页面', () => {
  it('学习revision相同时，晚返回的旧词性快照不能覆盖新训练', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory())
    function Reload() {
      const { reload } = useLearning()
      return (
        <button
          onClick={() => {
            void reload()
          }}
        >
          重新读取
        </button>
      )
    }
    render(
      <MemoryRouter>
        <LearningProvider scope="demo" repository={repo}>
          <GenderPage />
          <Reload />
        </LearningProvider>
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    const start = await screen.findByRole('button', { name: '开始词性训练' })
    await waitFor(() => expect(start).toBeEnabled())
    const old = await repo.readSnapshot()
    await repo.executeGender(
      {
        type: 'start',
        scope: 'demo',
        sessionId: 'another-page',
        mode: 'normal',
        expectedRevision: 0,
        at: '2026-11-02T12:00:00.000Z',
      },
      demoLearningFixtures,
    )
    const fresh = await repo.readSnapshot()
    let finish!: (snapshot: LearningSnapshot) => void
    const delayed = new Promise<LearningSnapshot>((resolve) => {
      finish = resolve
    })
    const read = vi
      .spyOn(repo, 'readSnapshot')
      .mockReturnValueOnce(delayed)
      .mockResolvedValueOnce(fresh)
    await user.click(screen.getByRole('button', { name: '重新读取' }))
    await waitFor(() => expect(read).toHaveBeenCalledTimes(1))
    await user.click(screen.getByRole('button', { name: '重新读取' }))
    await screen.findByRole('heading', { name: 'Apfel' })
    await act(async () => {
      finish(old)
    })
    expect(screen.getByRole('heading', { name: 'Apfel' })).toBeVisible()
    expect(
      screen.queryByRole('button', { name: '开始词性训练' }),
    ).not.toBeInTheDocument()
    repo.close()
  })
  it('不泄露冠词，第一次错误写入一次，重复点击不计分，重新挂载恢复原反馈', async () => {
    const factory = new IDBFactory(),
      repo = new IndexedLearningRepository('demo', factory),
      view = open(repo),
      user = userEvent.setup()
    const start = await screen.findByRole('button', { name: '开始词性训练' })
    await waitFor(() => expect(start).toBeEnabled())
    await user.click(start)
    await screen.findByRole('heading', { name: 'Apfel' })
    expect(screen.getByText('苹果')).toBeVisible()
    expect(screen.queryByText(/正确冠词/)).not.toBeInTheDocument()
    const choice = screen.getByRole('button', { name: 'das' })
    await waitFor(() => expect(choice).toBeEnabled())
    act(() => {
      choice.click()
      choice.click()
    })
    await screen.findByRole('heading', { name: '这次选错了' })
    expect(screen.getByRole('status')).toHaveTextContent('正确冠词：der Apfel')
    const saved = await repo.readSnapshot()
    expect(saved.gender!.events).toHaveLength(1)
    expect(saved.state.progress).toEqual({})
    expect(saved.state.memoryCards).toEqual({})
    expect(saved.events).toEqual([])
    view.unmount()
    repo.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    open(reopened)
    await screen.findByRole('heading', { name: '这次选错了' })
    expect((await reopened.readSnapshot()).gender).toEqual(saved.gender)
    await user.click(screen.getByRole('button', { name: '下一题' }))
    await screen.findByRole('heading', { name: 'Buch' })
    expect((await reopened.readSnapshot()).gender!.events).toHaveLength(1)
    reopened.close()
  })
  it('一轮真实结果及错选列表，强化入口复用错误记录；无错题有清楚空状态', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory())
    open(repo)
    const user = userEvent.setup(),
      start = await screen.findByRole('button', { name: '开始词性训练' })
    expect(screen.getByText('暂无词性弱项，可以开始正常训练。')).toBeVisible()
    expect(screen.getByRole('button', { name: '强化弱项' })).toBeDisabled()
    await waitFor(() => expect(start).toBeEnabled())
    await user.click(start)
    for (let index = 0; index < 4; index++) {
      const button = await screen.findByRole('button', {
        name: index === 0 ? 'die' : 'das',
      })
      await waitFor(() => expect(button).toBeEnabled())
      await user.click(button)
      await screen.findByRole('button', {
        name: index === 3 ? '查看训练结果' : '下一题',
      })
      await user.click(
        screen.getByRole('button', {
          name: index === 3 ? '查看训练结果' : '下一题',
        }),
      )
    }
    await screen.findByRole('heading', { name: '本轮词性训练完成' })
    expect(screen.getByRole('status')).toHaveTextContent(
      '共4题 · 首次答对3题 · 正确率75%',
    )
    expect(screen.getByText(/你的选择/)).toHaveTextContent('die → 正确 der')
    const weak = screen.getByRole('button', { name: '强化弱项（1词）' })
    await waitFor(() => expect(weak).toBeEnabled())
    await user.click(weak)
    const fieldset = await screen.findByRole('group', {
      name: '选择这个名词的冠词',
    })
    expect(within(fieldset).getAllByRole('button')).toHaveLength(3)
    expect(screen.getByText('弱项强化')).toBeVisible()
    expect((await repo.readSnapshot()).gender!.session!.mode).toBe('weak')
    repo.close()
  })
})
