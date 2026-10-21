import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { IndexedLearningRepository } from '../../storage/learning-repository'
import { demoLearningFixtures } from '../learning/catalog'
import { LearningProvider } from '../learning/LearningProvider'
import { useLearning } from '../learning/context'
import { reviewCommand } from '../../../tests/review-fixture'
import { BackupPanel } from './BackupPanel'

function Goal() {
  return <p>当前目标{useLearning().data.goal}</p>
}
describe('备份恢复预览与确认', () => {
  it('预览和取消不写入，确认后才完整恢复；重复点击不重复覆盖', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory()),
      original = await repo.exportBackup(demoLearningFixtures),
      state = await repo.load()
    await repo.execute(
      reviewCommand(state, { type: 'set-goal', goal: 20 }),
      demoLearningFixtures,
    )
    render(
      <MemoryRouter>
        <LearningProvider scope="demo" repository={repo}>
          <BackupPanel />
          <Goal />
        </LearningProvider>
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    await screen.findByText('当前目标20')
    const file = new File([JSON.stringify(original)], 'demo.json', {
      type: 'application/json',
    })
    await user.upload(screen.getByLabelText('选择JSON备份'), file)
    await screen.findByRole('region', { name: '备份恢复预览' })
    expect(screen.getByRole('button', { name: '确认完整恢复' })).toBeDisabled()
    expect((await repo.load()).goal).toBe(20)
    await user.click(screen.getByRole('button', { name: '取消恢复' }))
    expect((await repo.load()).goal).toBe(20)
    await user.upload(screen.getByLabelText('选择JSON备份'), file)
    await screen.findByRole('region', { name: '备份恢复预览' })
    await user.click(
      screen.getByLabelText('我确认用此备份完整覆盖当前模式的数据'),
    )
    const before = (await repo.load()).revision
    await user.dblClick(screen.getByRole('button', { name: '确认完整恢复' }))
    await waitFor(() => expect(screen.getByText('当前目标10')).toBeVisible())
    expect((await repo.load()).revision).toBe(before + 1)
    repo.close()
  })
  it('错误文件与跨模式文件拒绝，不出现确认按钮、不破坏记录', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory()),
      before = await repo.readSnapshot()
    const real = new IndexedLearningRepository('real', new IDBFactory()),
      wrong = await real.exportBackup([])
    render(
      <MemoryRouter>
        <LearningProvider scope="demo" repository={repo}>
          <BackupPanel />
        </LearningProvider>
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    await waitFor(() =>
      expect(screen.getByLabelText('选择JSON备份')).toBeEnabled(),
    )
    await user.upload(
      screen.getByLabelText('选择JSON备份'),
      new File(['not json'], 'broken.json', { type: 'application/json' }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('JSON')
    await user.upload(
      screen.getByLabelText('选择JSON备份'),
      new File([JSON.stringify(wrong)], 'real.json', {
        type: 'application/json',
      }),
    )
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('模式'),
    )
    expect(
      screen.queryByRole('button', { name: '确认完整恢复' }),
    ).not.toBeInTheDocument()
    expect(await repo.readSnapshot()).toEqual(before)
    repo.close()
    real.close()
  })
})
