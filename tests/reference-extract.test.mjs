import { describe, it, expect } from 'vitest'
import { extractObservations } from '../scripts/extract-reference-observations.mjs'
const target = {
  id: 'wl-0001',
  lemma: '测试',
  pos: 'verb',
  source: 'wiktionary',
  url: 'https://de.wiktionary.org/wiki/test',
}
const page = (lines) =>
  `测试\nciteturn1view0 Source: open({"ref_id":"${target.url}"}); Total lines: 300\n${lines}`
describe('外部片段提取信任边界（合成测试文本）', () => {
  it('标题不能确认目标词身份时，不能拼接成该词的事实', () => {
    const [record] = extractObservations(
      page(
        'L170: | Singular | Plural\nL179: Nominativ | der Apfel | die Äpfel',
      ).replace('测试\n', '其他词\n'),
      [{ ...target, pos: 'noun' }],
      null,
    )
    expect(record.facts).toEqual({})
  })
  it('只截取现在时，并保留sprichst中的ich，过去时不得混入', () => {
    const [r] = extractObservations(
      page(
        'L100: Infinitiv Präsens | Infinitiv Perfekt\nL142: Präsens\nL148: 2. Person Singular | du sprichst | du sprechest\nL155: Präteritum\nL160: 1. Person Singular | ich sprach | ich spräche',
      ),
      [target],
      '2026-10-22T00:00:00Z',
    )
    expect(r.facts['present.du']).toEqual(['sprichst'])
    expect(r.facts['present.ich']).toBeUndefined()
  })
  it('古旧变体不妨碍提取实际现代主形式', () => {
    const [r] = extractObservations(
      page(
        'L142: Präsens\nL150: 2. Person Singular | du machst ,\nL151: veraltet: du machest | du machest',
      ),
      [target],
      null,
    )
    expect(r.facts['present.du']).toEqual(['machst'])
  })
  it('复数依表头，多个单数列不能混作复数', () => {
    const [r] = extractObservations(
      page(
        'L170: | Singular 1 | Singular 2 | Plural\nL179: Nominativ | der Monat | das Monat | die Monate',
      ),
      [{ ...target, pos: 'noun' }],
      null,
    )
    expect(r.facts.plural).toBe('die Monate')
  })
  it('没有明确时态标题、访问失败或不匹配URL均不得补事实', () => {
    expect(
      extractObservations(
        page('L150: 2. Person Singular | du testest | du testest'),
        [target],
        null,
      )[0].facts,
    ).toEqual({})
    expect(
      extractObservations(page('L0: Failed to fetch'), [target], null)[0]
        .status,
    ).toBe('failed')
    expect(
      extractObservations(
        page('L150: Präsens'),
        [{ ...target, url: 'https://example.invalid' }],
        null,
      ),
    ).toEqual([])
  })
})
