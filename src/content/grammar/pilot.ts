const verb = 'present-conjugation'
const adjective = 'adjective-endings'
const sample = 'v3-03-pilot-original'
const point = (
  id: string,
  moduleId: string,
  title: string,
  level: 'A1' | 'A2',
) => ({
  id,
  moduleId,
  title,
  level,
  prerequisites: [],
  contentVersion: '1.0.0',
  sourceRefs: [],
  reviewRef: sample,
})
const question = (
  id: string,
  primaryPointId: string,
  prompt: string,
  explanation: string,
) => ({
  id,
  version: '1.0.0',
  primaryPointId,
  relatedPointIds: [],
  level: primaryPointId === verb ? 'A1' : 'A2',
  prompt,
  explanation,
  reviewRef: sample,
})
const tokens = (items: Record<string, string>) =>
  Object.entries(items).map(([id, text]) => ({ id, text }))

// 原创验收样题，等级和语言内容待人工审核。
export const grammarPilot = {
  points: [
    {
      ...point(verb, 'verbs', '动词现在时变位', 'A1'),
      blocks: [
        {
          kind: 'text',
          text: '德语规则动词现在时按主语改变词尾。以 lernen 为例，去掉 -en 得到词干 lern-，再根据人称添加词尾。',
        },
        {
          kind: 'table',
          columns: ['主语', '词尾', 'lernen 的变位'],
          rows: [
            ['ich', '-e', 'lerne'],
            ['du', '-st', 'lernst'],
            ['er / sie / es', '-t', 'lernt'],
            ['wir / sie / Sie', '-en', 'lernen'],
            ['ihr', '-t', 'lernt'],
          ],
        },
        {
          kind: 'example',
          de: 'Heute lerne ich mit Mila.',
          zh: '今天我和米拉一起学习。',
        },
        {
          kind: 'text',
          text: '陈述句的变位动词通常占第二个句子成分的位置。把时间成分提前时，动词仍在第二位。',
        },
      ],
    },
    {
      ...point(adjective, 'adjectives', '定语形容词词尾', 'A2'),
      blocks: [
        {
          kind: 'text',
          text: '形容词放在名词前时，词尾会随冠词、格、性和数变化。这组先练几种常见搭配。',
        },
        {
          kind: 'table',
          columns: ['搭配', '词尾', '示例'],
          rows: [
            ['einem + 第三格', '-en', 'mit einem neuen Fahrrad'],
            ['无冠词 + 复数第四格', '-e', 'frische Äpfel kaufen'],
            ['无冠词 + 中性第四格', '-es', 'frisches Brot kaufen'],
          ],
        },
        {
          kind: 'example',
          de: 'Wir kaufen rotes Gemüse und frische Äpfel.',
          zh: '我们买红色蔬菜和新鲜的苹果。',
        },
        {
          kind: 'text',
          text: '形容词放在 sein 等动词后作表语时，不加这里练习的定语词尾，例如 Das Fahrrad ist neu.',
        },
      ],
    },
  ],
  questions: [
    {
      ...question(
        'verb-choice',
        verb,
        'Lena ___ heute Deutsch.（lernen）',
        'Lena 相当于第三人称单数 sie。lernen 去掉 -en 后加 -t，得到 lernt。',
      ),
      kind: 'choice',
      options: tokens({ a: 'lernst', b: 'lernt', c: 'lernen' }),
      correctOptionId: 'b',
    },
    {
      ...question(
        'verb-fill',
        verb,
        'Ich (1) ___ Deutsch und wir (2) ___ zusammen.（lernen）',
        'ich 用 -e，wir 用 -en，因此填 lerne 和 lernen。',
      ),
      kind: 'fill',
      blanks: [
        { id: 'ich', label: '第 1 空 · Ich', accepted: ['lerne'] },
        { id: 'wir', label: '第 2 空 · wir', accepted: ['lernen'] },
      ],
    },
    {
      ...question(
        'verb-order',
        verb,
        '用词块表达「今天我学习德语」。',
        'Heute 和 Ich 都可以占第一位，lerne 都是第二个句子成分。此题句末标点已给出。',
      ),
      kind: 'order',
      tokens: tokens({
        deutsch: 'Deutsch.',
        verb: 'lerne',
        today: 'heute',
        subject: 'ich',
      }),
      acceptedOrders: [
        ['today', 'verb', 'subject', 'deutsch'],
        ['subject', 'verb', 'today', 'deutsch'],
      ],
      equivalentTokens: [],
    },
    {
      ...question(
        'verb-repeat',
        verb,
        '按「我今天学习，你今天也学习」的顺序排列，主语开头。',
        'ich 跟 lerne，du 跟 lernst。两个 heute 表面形式相同，可以互换相同词块。',
      ),
      kind: 'order',
      tokens: tokens({
        also: 'auch',
        du: 'du',
        timea: 'heute',
        ich: 'Ich',
        end: '.',
        lerne: 'lerne',
        und: 'und',
        lernst: 'lernst',
        timeb: 'heute',
      }),
      acceptedOrders: [
        [
          'ich',
          'lerne',
          'timea',
          'und',
          'du',
          'lernst',
          'timeb',
          'also',
          'end',
        ],
      ],
      equivalentTokens: [['timea', 'timeb']],
    },
    {
      ...question(
        'adjective-choice',
        adjective,
        'Er fährt mit einem ___ Fahrrad.（neu）',
        'mit 要求第三格。中性名词 Fahrrad 前有 einem，形容词用 -en，得到 neuen。',
      ),
      kind: 'choice',
      options: tokens({ a: 'neues', b: 'neue', c: 'neuen' }),
      correctOptionId: 'c',
    },
    {
      ...question(
        'adjective-fill',
        adjective,
        'Wir kaufen (1) ___ Äpfel und (2) ___ Brot. 第 1 空用 frisch 或 rot，第 2 空用 frisch 或 dunkel。',
        'Äpfel 是无冠词复数第四格，形容词加 -e。Brot 是无冠词中性第四格，形容词加 -es。dunkel 的这一变形写作 dunkles。',
      ),
      kind: 'fill',
      blanks: [
        {
          id: 'apples',
          label: '第 1 空 · Äpfel',
          accepted: ['frische', 'rote'],
        },
        {
          id: 'bread',
          label: '第 2 空 · Brot',
          accepted: ['frisches', 'dunkles'],
        },
      ],
    },
    {
      ...question(
        'adjective-order',
        adjective,
        '按「我今天买新鲜苹果」的顺序排列，以 ich 开头。',
        'frische 修饰复数第四格名词 Äpfel，所以放在名词前。kaufen 随 ich 变为 kaufe。',
      ),
      kind: 'order',
      tokens: tokens({
        apples: 'Äpfel',
        adjective: 'frische',
        subject: 'Ich',
        verb: 'kaufe',
        today: 'heute',
        end: '.',
      }),
      acceptedOrders: [
        ['subject', 'verb', 'today', 'adjective', 'apples', 'end'],
      ],
      equivalentTokens: [],
    },
    {
      ...question(
        'adjective-dative',
        adjective,
        'Sie spielt mit einem ___ Hund.（klein）',
        'mit 后用第三格。einem Hund 中形容词加 -en，写作 kleinen。',
      ),
      kind: 'fill',
      blanks: [{ id: 'dog', label: 'Hund 前的形容词', accepted: ['kleinen'] }],
    },
  ],
}
