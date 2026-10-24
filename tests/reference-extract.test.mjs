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
  it('片段仅见in的一个格时不冒充完整支配格，检索无匹配不冒充网络失败', () => {
    const item = { ...target, lemma: 'in', pos: 'preposition' }
    const [record] = extractObservations(
      page('L55: # in\nL100: mit Dativ; räumlich').replace('测试\n', 'in\n'),
      [item],
      null,
    )
    expect(record.facts.governs).toBeUndefined()
    expect(record.facts['governs.observedCases']).toEqual(['dative'])
    expect(
      extractObservations(page('L0: No matching text found'), [target], null)[0]
        .status,
    ).toBe('no-matching-excerpt')
  })
  it('Duden名词列表按主格列及格顺序读取，不拿属格当复数', () => {
    const lines =
      'L75: ### Deklination\nL78: * Nominativ\nL79: * Akkusativ\nL80: * Dativ\nL81: * Genitiv\nL82: \nL83: * Singular\nL84: * das Buch\nL90: * Nominativ\nL91: * Akkusativ\nL92: * Dativ\nL93: * Genitiv\nL95: * Plural\nL96: * die Bücher'
    expect(
      extractObservations(page(lines), [{ ...target, pos: 'noun' }], null)[0]
        .facts,
    ).toMatchObject({ article: 'das', gender: 'neuter', plural: 'die Bücher' })
    expect(
      extractObservations(
        page(lines.replace('L90: * Nominativ', 'L90: * Genitiv')),
        [{ ...target, pos: 'noun' }],
        null,
      )[0].facts.plural,
    ).toBeUndefined()
  })
  it('Duden直陈式列表需明确六人称顺序，不能取虚拟式或错序表头', () => {
    const text =
      'L75: ### Indikativ\nL78: * ich\nL79: * du\nL80: * er/sie/es\nL81: * wir\nL82: * ihr\nL83: * sie\nL85: * Präsens\nL86: * lerne\nL87: * lernst\nL88: * lernt\nL89: * lernen\nL90: * lernt\nL91: * lernen\nL170: ### Konjunktiv I\nL180: * Präsens\nL181: * lernest'
    const [record] = extractObservations(page(text), [target], null)
    expect(record.facts['present.du']).toBe('lernst')
    expect(record.facts['present.sieSie']).toBe('lernen')
    expect(
      extractObservations(
        page(text.replace('* ich', '* du')),
        [target],
        null,
      )[0].facts['present.du'],
    ).toBeUndefined()
  })
  it('解析网页编号链接和Duden明确复数，不猜测方括号专业变体', () => {
    const [wiki] = extractObservations(
      page(
        'L170: | 【1†Singular】 | 【2†Plural】\nL179: 【3†Nominativ】 | das Buch | die 【4†Bücher】',
      ),
      [{ ...target, pos: 'noun' }],
      null,
    )
    expect(wiki.facts.plural).toBe('die Bücher')
    const [duden] = extractObservations(
      page(
        'L55: # 测试, das\nL78: Substantiv, neutrum\nL160: das Buch; Genitiv: des Buches, Plural: die Bücher',
      ),
      [{ ...target, pos: 'noun' }],
      null,
    )
    expect(duden.facts.plural).toBe('die Bücher')
    const [special] = extractObservations(
      page(
        'L160: die Milch; Genitiv: der Milch, Plural: (Fachsprache:) die Milche[n]',
      ),
      [{ ...target, pos: 'noun' }],
      null,
    )
    expect(special.facts.plural).toBeUndefined()
  })
  it('find使用已保存的工具引用时仍绑定原始URL，不接受其他引用', () => {
    const input = page(
      'L170: | Singular | Plural\nL179: Nominativ | das Buch | die Bücher',
    ).replace(target.url, 'turn7view0')
    const [record] = extractObservations(
      input,
      [{ ...target, pos: 'noun', toolReferences: ['turn7view0'] }],
      null,
    )
    expect(record.requestedUrl).toBe(target.url)
    expect(record.facts.plural).toBe('die Bücher')
    expect(
      extractObservations(input, [{ ...target, pos: 'noun' }], null),
    ).toEqual([])
  })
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
