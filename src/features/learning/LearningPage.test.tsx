import { StrictMode } from 'react'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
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
import { recordSummary } from '../../domain/learning/records'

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
  it('直接测试不泄露冠词或释义，双击只进入一次；错误纠正仍保留首次评分', async () => {
    const repository = new IndexedLearningRepository('demo', new IDBFactory())
    openPage(repository)
    const user = userEvent.setup()
    await user.click(
      await screen.findByRole('button', { name: '开始本组学习' }),
    )
    const direct = await screen.findByRole('button', { name: '直接测试' })
    await waitFor(() => expect(direct).toBeEnabled())
    expect(screen.getByRole('button', { name: '开始基础测验' })).toBeDisabled()
    expect(
      screen.queryByRole('heading', { name: '苹果' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '朗读德语：der Apfel' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '朗读德语：Apfel' }),
    ).toBeVisible()
    const execute = vi.spyOn(repository, 'execute')
    act(() => {
      direct.click()
      direct.click()
    })
    await screen.findByRole('button', { name: '苹果' })
    const beforeAnswer = await repository.readSnapshot()
    expect(beforeAnswer.state.session!.hasRevealed).toBe(false)
    expect(beforeAnswer.events.filter((e) => e.type === 'flip')).toHaveLength(0)
    expect(execute.mock.calls.filter(([c]) => c.type === 'quiz')).toHaveLength(
      1,
    )
    expect(beforeAnswer.state.memoryCards).toEqual({})
    await user.click(screen.getByRole('button', { name: '书' }))
    const group = within(
      await screen.findByRole('group', { name: '立即再选一次' }),
    )
    const wrong = await repository.readSnapshot()
    await user.click(group.getByRole('button', { name: '苹果' }))
    expect(group.getByRole('status')).toHaveTextContent('这次答对了')
    expect(await repository.readSnapshot()).toEqual(wrong)
    expect(recordSummary(wrong)).toMatchObject({
      attempts: 1,
      correct: 0,
      accuracy: 0,
    })
    repository.close()
  })

  it('未翻卡检测的题目与事件可备份恢复，旧的无direct标记记录也可继续', async () => {
    const repository = new IndexedLearningRepository('demo', new IDBFactory())
    openPage(repository)
    const user = userEvent.setup()
    await user.click(
      await screen.findByRole('button', { name: '开始本组学习' }),
    )
    const button = await screen.findByRole('button', { name: '直接测试' })
    await waitFor(() => expect(button).toBeEnabled())
    await user.click(button)
    await screen.findByRole('button', { name: '苹果' })
    const before = await repository.readSnapshot()
    const backup = await repository.exportBackup(
      demoLearningFixtures,
      testClock(),
    )
    const restored = new IndexedLearningRepository('demo', new IDBFactory())
    const empty = await restored.load()
    await restored.restoreBackup(backup, demoLearningFixtures, empty.revision)
    expect((await restored.readSnapshot()).state.session).toEqual(
      before.state.session,
    )
    const normal = new IndexedLearningRepository('demo', new IDBFactory())
    for (const [i, intent] of [
      { type: 'start', sessionId: 'normal-backup' },
      { type: 'flip' },
      { type: 'quiz' },
    ].entries()) {
      const state = await normal.load()
      await normal.execute(
        {
          ...intent,
          id: `normal-backup-${i}`,
          scope: 'demo',
          expectedRevision: state.revision,
          at: testClock().toISOString(),
          day: '2026-10-20',
        } as LearningCommand,
        demoLearningFixtures,
      )
    }
    const oldBackup = await normal.exportBackup(
      demoLearningFixtures,
      testClock(),
    )
    const oldTarget = new IndexedLearningRepository('demo', new IDBFactory())
    const oldEmpty = await oldTarget.load()
    await oldTarget.restoreBackup(
      oldBackup,
      demoLearningFixtures,
      oldEmpty.revision,
    )
    expect((await oldTarget.readSnapshot()).state.session).toEqual(
      oldBackup.payload.state.session,
    )
    expect(
      oldBackup.payload.events.find((e) => e.type === 'quiz')!.command,
    ).not.toHaveProperty('direct')
    repository.close()
    restored.close()
    oldTarget.close()
    normal.close()
  })

  it('首次答错后可立即纠正，继续后评分与首次学习记录保留原始结果', async () => {
    const repository = new IndexedLearningRepository('demo', new IDBFactory())
    openPage(repository)
    const user = await firstQuestion()
    const question = (await repository.load()).session!.question!
    const wrong = question.choices.find((c) => c.key !== question.correctKey)!
    const correct = question.choices.find((c) => c.key === question.correctKey)!
    await user.click(await screen.findByRole('button', { name: wrong.label }))
    await screen.findByRole('heading', { name: '再核对一遍。' })
    const original = await repository.readSnapshot()
    const execute = vi.spyOn(repository, 'execute')
    const retry = within(screen.getByRole('group', { name: '立即再选一次' }))
    await user.click(retry.getByRole('button', { name: wrong.label }))
    expect(retry.getByRole('status')).toHaveTextContent('还没选对，再试一次。')
    const correctButton = retry.getByRole('button', {
      name: correct.label,
    })
    act(() => {
      correctButton.click()
      correctButton.click()
    })
    expect(retry.getByRole('status')).toHaveTextContent('这次答对了。')
    expect(correctButton).toBeDisabled()
    expect(
      screen.getByRole('heading', { name: '纠正成功，可以继续。' }),
    ).toBeVisible()
    expect(
      screen.queryByRole('heading', { name: '再核对一遍。' }),
    ).not.toBeInTheDocument()
    expect(retry.getByRole('status')).toHaveTextContent('首次答错记录保留')
    expect(await repository.readSnapshot()).toEqual(original)
    expect(execute).not.toHaveBeenCalled()
    expect(recordSummary(original)).toMatchObject({
      attempts: 1,
      correct: 0,
      accuracy: 0,
    })
    await user.click(screen.getByRole('button', { name: '继续' }))
    await waitFor(() =>
      expect(
        screen.queryByRole('group', { name: '立即再选一次' }),
      ).not.toBeInTheDocument(),
    )
    await user.click(await screen.findByRole('button', { name: 'der（阳性）' }))
    await screen.findByRole('heading', { name: '回答正确，继续核对。' })
    await user.click(screen.getByRole('button', { name: '继续' }))
    await screen.findByRole('button', { name: '翻卡查看释义' })
    const saved = await repository.readSnapshot()
    expect(recordSummary(saved)).toMatchObject({
      attempts: 2,
      correct: 1,
      accuracy: 50,
      learned: 1,
      reviews: 0,
    })
    expect(dimensionTotals(saved.state).meaning).toMatchObject({
      attempts: 1,
      wrong: 1,
      correct: 0,
    })
    expect(saved.state.memoryCards['fixture-wl-0001']!.card.reps).toBe(0)
    expect(saved.state.reviewLogs).toEqual(original.state.reviewLogs)
    expect(
      saved.events.filter((event) => event.type === 'answer'),
    ).toHaveLength(2)
    repository.close()
  })

  it('刷新仍恢复首次错误，键盘可纠正，也可不纠正而直接继续', async () => {
    const factory = new IDBFactory()
    const repository = new IndexedLearningRepository('demo', factory)
    const view = openPage(repository)
    const user = await firstQuestion()
    const question = (await repository.load()).session!.question!
    const wrong = question.choices.find((c) => c.key !== question.correctKey)!
    const correct = question.choices.find((c) => c.key === question.correctKey)!
    await user.click(await screen.findByRole('button', { name: wrong.label }))
    await screen.findByRole('group', { name: '立即再选一次' })
    const retry = within(screen.getByRole('group', { name: '立即再选一次' }))
    await waitFor(() =>
      expect(retry.getByRole('button', { name: correct.label })).toBeEnabled(),
    )
    retry.getByRole('button', { name: correct.label }).focus()
    await user.keyboard('{Enter}')
    expect(retry.getByRole('status')).toHaveTextContent('这次答对了。')
    const saved = await repository.readSnapshot()
    view.unmount()
    repository.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    openPage(reopened)
    await screen.findByRole('group', { name: '立即再选一次' })
    expect(screen.queryByText(/这次答对了。/)).not.toBeInTheDocument()
    expect(await reopened.readSnapshot()).toEqual(saved)
    await user.click(screen.getByRole('button', { name: '继续' }))
    expect(
      await screen.findByRole('button', { name: 'der（阳性）' }),
    ).toBeEnabled()
    reopened.close()
  })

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
    expect(screen.getByText(/正确答案：/)).toHaveTextContent('der（阳性）')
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
