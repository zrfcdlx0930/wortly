import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { findEntry } from '../../domain/lexicon/catalog'
import { WordCard } from './WordCard'

describe('不同词性的分层词卡', () => {
  it('名词冠词、翻面、复数、例句与语法展开收起', async () => {
    const user = userEvent.setup()
    render(<WordCard entry={findEntry('wl-0001')!} />)
    expect(screen.getByText('der')).toBeVisible()
    expect(screen.queryByText('苹果')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText('苹果')).toBeVisible()
    expect(screen.getByText('die Äpfel')).toBeVisible()
    expect(screen.getByText('苹果放在桌上。')).toBeVisible()
    const summary = screen.getByText('看看基础语法')
    await user.click(summary)
    expect(summary.closest('details')).toHaveAttribute('open')
    await user.click(summary)
    expect(summary.closest('details')).not.toHaveAttribute('open')
    await user.click(screen.getByRole('button', { name: '回到正面' }))
    expect(screen.queryByText('苹果')).not.toBeInTheDocument()
  })
  it('动词只展示动词字段，六人称变位在当前卡内', async () => {
    const user = userEvent.setup()
    render(<WordCard entry={findEntry('wl-0005')!} />)
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    await user.click(screen.getByText('看看基础语法'))
    expect(screen.getByText('lernst')).toBeVisible()
    expect(screen.getByText('wir')).toBeVisible()
    expect(screen.queryByText('复数')).not.toBeInTheDocument()
  })
  it('介词有明确格说明和双语例句', async () => {
    const user = userEvent.setup()
    render(<WordCard entry={findEntry('wl-0010')!} />)
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText(/第三格（Dativ）/)).toBeVisible()
    expect(screen.getByText('我把书放进包里。')).toBeVisible()
  })
  it('待核实复数显示理由与候选，不伪装成已审核形式', async () => {
    const user = userEvent.setup()
    render(<WordCard entry={findEntry('wl-0004')!} />)
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText('待核实', { exact: true })).toBeVisible()
    expect(screen.getByText(/不能据此宣称完全无复数/)).toBeVisible()
  })
})
