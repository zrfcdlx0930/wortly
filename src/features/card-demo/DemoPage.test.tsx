import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { DemoPage } from './DemoPage'

describe('词卡可操作样板', () => {
  it('翻卡、显示释义、展开语法并给出错误反馈', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <DemoPage />
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: /^记住了$/ })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText('die Äpfel')).toBeVisible()
    await user.click(screen.getByText('看看基础语法'))
    expect(
      screen.getByText(/Apfel 是阳性名词/).closest('details'),
    ).toHaveAttribute('open')
    await user.click(screen.getByRole('button', { name: '还没记住' }))
    expect(screen.getByRole('status')).toHaveTextContent('没关系，再看一遍')
    await user.click(screen.getByRole('button', { name: '下一个词' }))
    expect(screen.getByRole('heading', { name: 'Buch' })).toBeVisible()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '1',
    )
  })

  it('完成三张示例后可重新开始', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <DemoPage />
      </MemoryRouter>,
    )
    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
      await user.click(screen.getByRole('button', { name: /^记住了$/ }))
      await user.click(
        screen.getByRole('button', { name: i === 2 ? '完成演示' : '下一个词' }),
      )
    }
    expect(
      screen.getByRole('heading', { name: '一小步，完成了！' }),
    ).toBeVisible()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '3',
    )
    await user.click(screen.getByRole('button', { name: '再体验一次' }))
    expect(screen.getByRole('heading', { name: 'Apfel' })).toBeVisible()
  })
})
