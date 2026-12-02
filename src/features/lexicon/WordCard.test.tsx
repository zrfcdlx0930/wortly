import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { findEntry } from '../../domain/lexicon/catalog'
import { exampleSetSchema } from '../../domain/lexicon/example-sets'
import pilot from '../../content/lexicon/v3-pilot.json'
import { WordCard } from './WordCard'

describe('均衡候选词库新增动词', () => {
  it.each([
    {
      id: 'wl-0201',
      lemma: 'fahren',
      forms: ['fahre', 'fährst', 'fährt', 'fahren', 'fahrt', 'fahren'],
    },
    {
      id: 'wl-0231',
      lemma: 'aufstehen',
      forms: [
        'stehe auf',
        'stehst auf',
        'steht auf',
        'stehen auf',
        'steht auf',
        'stehen auf',
      ],
    },
    {
      id: 'wl-0239',
      lemma: 'können',
      forms: ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'],
    },
  ])(
    '新增动词 $lemma / 显示实际六人称，不混入名词字段',
    async ({ id, lemma, forms }) => {
      const user = userEvent.setup()
      render(<WordCard entry={findEntry(id)!} />)
      expect(screen.getByRole('heading', { name: lemma })).toBeVisible()
      await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
      await user.click(screen.getByText('看看基础语法'))
      expect(
        [...document.querySelectorAll('.conjugation-grid dd')].map(
          (node) => node.textContent,
        ),
      ).toEqual(forms)
      expect(
        screen.queryByText('复数', { exact: true }),
      ).not.toBeInTheDocument()
      expect(screen.getAllByText('published').length).toBeGreaterThan(0)
    },
  )
})

describe('不同词性的分层词卡', () => {
  it('双例句由浅到深，各自紧跟译文和朗读入口，独立于原词条', async () => {
    const exampleSet = exampleSetSchema.parse(pilot.samples[0]?.exampleSet)
    const entry = findEntry(exampleSet.wordId)!
    const user = userEvent.setup()
    const { rerender } = render(
      <WordCard entry={entry} exampleSet={exampleSet} />,
    )
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    const section = screen.getByRole('region', { name: '例句 · Beispiele' })
    expect(
      within(section)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(
      [exampleSet.basic, exampleSet.advanced].map(
        ({ de }) => `朗读德语：${de}`,
      ),
    )
    for (const { de, zh } of [exampleSet.basic, exampleSet.advanced])
      expect(
        within(section).getByText(de).nextElementSibling,
      ).toHaveTextContent(zh)
    expect(section).not.toHaveTextContent(/基础例句|进阶例句/)
    rerender(<WordCard entry={entry} />)
    expect(within(section).getAllByRole('button')).toHaveLength(1)
    expect(
      within(section).queryByText(exampleSet.advanced.de),
    ).not.toBeInTheDocument()
  })

  it.each(['preview', 'learning', 'learning-demo'] as const)(
    '%s词卡正反面均在德语词旁提供独立朗读入口',
    async (usage) => {
      const user = userEvent.setup()
      render(<WordCard entry={findEntry('wl-0004')!} usage={usage} />)
      const button = screen.getByRole('button', {
        name: '朗读德语：das Wasser',
      })
      expect(button.closest('.word-heading-row')).toContainElement(
        screen.getByRole('heading', { name: 'Wasser' }),
      )
      await user.click(button)
      expect(screen.getByRole('article')).toHaveAttribute('data-face', 'front')
      await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
      expect(
        screen.getByRole('button', { name: '朗读德语：das Wasser' }),
      ).toBeVisible()
      expect(screen.getByRole('article')).toHaveAttribute('data-face', 'back')
    },
  )
  it('名词冠词、翻面、复数、例句与语法展开收起', async () => {
    const user = userEvent.setup()
    render(<WordCard entry={findEntry('wl-0001')!} />)
    const front = within(screen.getByRole('group', { name: '词卡正面' }))
    expect(front.getByText('published')).toBeVisible()
    expect(front.getByText('der')).toBeVisible()
    expect(screen.getByText('苹果')).not.toBeVisible()
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText('苹果')).toBeVisible()
    expect(screen.getByText('die Äpfel')).toBeVisible()
    expect(screen.getByText('苹果在桌子上。')).toBeVisible()
    const summary = screen.getByText('看看基础语法')
    await user.click(summary)
    expect(summary.closest('details')).toHaveAttribute('open')
    await user.click(summary)
    expect(summary.closest('details')).not.toHaveAttribute('open')
    await user.click(screen.getByRole('button', { name: '回到正面' }))
    expect(screen.getByText('苹果')).not.toBeVisible()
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
  it('A1日常义先显示，特殊复数仅存审核资料且待核状态不被确认', async () => {
    const user = userEvent.setup()
    render(<WordCard entry={findEntry('wl-0004')!} />)
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText('日常表示『水』时通常不用复数')).toBeVisible()
    expect(screen.queryByText(/Wässer/)).not.toBeInTheDocument()
    const summary = screen.getByText('复数教学范围与待核说明')
    await user.click(summary)
    expect(screen.getByText('不适用', { exact: true })).toBeVisible()
    expect(screen.getByText(/特殊用法保留内部审核记录/)).toBeVisible()
    expect(screen.queryByText(/Wässer/)).not.toBeInTheDocument()
    await user.click(summary)
    expect(screen.getByText(/特殊用法保留内部审核记录/)).not.toBeVisible()
  })
  it('没有展示提示的待核字段仍使用原来的安全显示', async () => {
    const user = userEvent.setup()
    const entry = structuredClone(findEntry('wl-0004')!)
    if (entry.partOfSpeech !== 'noun') throw new Error('Wasser应为名词')
    delete entry.grammar.pluralDisplayNote
    entry.grammar.plural = {
      state: 'pending-verification',
      reason: '合成待核字段，仅测试安全显示',
    }
    entry.review = { status: 'draft', pendingChecks: ['合成安全夹具'] }
    render(<WordCard entry={entry} />)
    await user.click(screen.getByRole('button', { name: '翻卡查看释义' }))
    expect(screen.getByText('待核实', { exact: true })).toBeVisible()
    expect(screen.getByText(/合成待核字段/)).toBeVisible()
  })
})
