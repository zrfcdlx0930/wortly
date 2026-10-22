import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { FlipCardSurface } from './FlipCardSurface'

function Harness({
  disabled = false,
  changed = () => {},
}: {
  disabled?: boolean
  changed?: () => void
}) {
  const [back, setBack] = useState(false)
  const flip = () => {
    changed()
    setBack((value) => !value)
  }
  return (
    <FlipCardSurface
      front={<p>正面内容</p>}
      reverse={
        <>
          <p>背面释义</p>
          <details>
            <summary>展开语法</summary>
            <p>语法说明</p>
          </details>
          <button type="button">朗读</button>
        </>
      }
      flipped={back}
      disabled={disabled}
      onFlip={flip}
      label="测试词卡"
      contentId="test-face"
      className="test-card"
    >
      <button type="button" disabled={disabled} onClick={flip}>
        翻卡
      </button>
      <details>
        <summary>来源说明</summary>
        <a href="#source">来源链接</a>
      </details>
    </FlipCardSurface>
  )
}
describe('3D展示层交互边界', () => {
  it('点击内容、键盘翻卡保持焦点，隐藏面不出现在可访问树', async () => {
    const user = userEvent.setup(),
      changed = vi.fn()
    render(<Harness changed={changed} />)
    expect(
      screen.queryByRole('group', { name: '词卡背面' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByText('正面内容'))
    expect(changed).toHaveBeenCalledOnce()
    expect(screen.getByRole('group', { name: '词卡背面' })).toBeVisible()
    const flip = screen.getByRole('button', { name: '翻卡' })
    flip.focus()
    await user.keyboard(' ')
    expect(changed).toHaveBeenCalledTimes(2)
    expect(flip).toHaveFocus()
    expect(
      screen.queryByRole('group', { name: '词卡背面' }),
    ).not.toBeInTheDocument()
  })
  it('朗读、语法、来源链接不误翻，展开状态保留', async () => {
    const user = userEvent.setup(),
      changed = vi.fn()
    render(<Harness changed={changed} />)
    await user.click(screen.getByRole('button', { name: '翻卡' }))
    await user.click(screen.getByRole('button', { name: '朗读' }))
    await user.click(screen.getByText('展开语法'))
    await user.click(screen.getByText('语法说明'))
    await user.click(screen.getByText('来源说明'))
    await user.click(screen.getByRole('link', { name: '来源链接' }))
    expect(changed).toHaveBeenCalledOnce()
    expect(screen.getByText('展开语法').closest('details')).toHaveAttribute(
      'open',
    )
  })
  it('拖动或滚动手势不当成点击，禁用时不翻卡', () => {
    const changed = vi.fn()
    const view = render(<Harness changed={changed} />)
    const card = screen.getByRole('article')
    fireEvent(
      card,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }),
    )
    fireEvent(
      card,
      new MouseEvent('pointermove', { bubbles: true, clientX: 0, clientY: 60 }),
    )
    fireEvent.click(card)
    expect(changed).not.toHaveBeenCalled()
    view.rerender(<Harness disabled changed={changed} />)
    fireEvent.click(card)
    expect(changed).not.toHaveBeenCalled()
  })
  it('外部受控翻面不反向发事件，不存在动画API时直接安全显示', () => {
    const changed = vi.fn()
    const content = (back: boolean) => (
      <FlipCardSurface
        front="正面"
        reverse="背面"
        flipped={back}
        disabled={false}
        onFlip={changed}
        label="测试词卡"
        contentId="faces"
        className="test-card"
      >
        固定操作
      </FlipCardSurface>
    )
    const view = render(content(false))
    view.rerender(content(true))
    expect(screen.getByRole('group', { name: '词卡背面' })).toBeVisible()
    expect(
      screen.queryByRole('group', { name: '词卡正面' }),
    ).not.toBeInTheDocument()
    expect(changed).not.toHaveBeenCalled()
  })
})
