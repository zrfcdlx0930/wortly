import { entrySchema } from '../../domain/lexicon/schema'

// 本机验收用样本，等级、释义和例句均待审核。
export function levelPreviewFixtures() {
  const entries = entrySchema.array().parse(
    [
      {
        id: 'wl-9001',
        lemma: 'pünktlich',
        cefr: 'A2',
        meaningsZh: ['准时的'],
        examples: [
          { de: 'Der Zug ist heute pünktlich.', zh: '火车今天很准时。' },
        ],
        usage: '形容人或交通工具按约定时间到达。',
      },
      {
        id: 'wl-9002',
        lemma: 'zuverlässig',
        cefr: 'B1',
        meaningsZh: ['可靠的'],
        examples: [
          { de: 'Mein Kollege ist sehr zuverlässig.', zh: '我的同事很可靠。' },
        ],
        usage: '常用来描述可以信赖的人。',
      },
      {
        id: 'wl-9003',
        lemma: 'nachvollziehbar',
        cefr: 'B2',
        meaningsZh: ['可以理解的'],
        examples: [
          {
            de: 'Ihre Entscheidung ist für mich nachvollziehbar.',
            zh: '我能理解她的决定。',
          },
        ],
        usage: '表示可以理解一个人的理由或决策。',
      },
    ].map(({ usage, ...entry }) => ({
      ...entry,
      partOfSpeech: 'adjective',
      themeId: 'hobbies',
      contentVersion: '0.1.0',
      grammar: { usage: { state: 'provided', value: usage } },
      origin: {
        kind: 'ai-generated',
        tool: 'Codex',
        createdAt: '2026-11-29T11:31:00Z',
      },
      sources: [
        {
          type: 'ai-draft',
          title: 'V3-02 本机隔离验收样本',
          use: 'original-draft',
          license: {
            status: 'pending',
            note: '仅供本机隔离验收，未获得正式发布授权。',
          },
        },
      ],
      review: { status: 'draft', pendingChecks: ['等级与语言内容待核对'] },
    })),
  )
  return entries.map((entry) => ({ ...entry, id: `fixture-${entry.id}` }))
}
