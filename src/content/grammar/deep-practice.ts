import type { GrammarQuestion } from '../../domain/grammar/catalog'

function question(
  point: 'present-conjugation' | 'adjective-endings',
  id: string,
  prompt: string,
  explanation: string,
) {
  return {
    id: `depth-${id}`,
    version: '1.0.0',
    primaryPointId: point,
    relatedPointIds: [],
    level: point === 'present-conjugation' ? ('A1' as const) : ('A2' as const),
    prompt,
    explanation,
    reviewRef: 'v3-04b-original-pending-review',
  }
}

type ChoiceRow = [
  id: string,
  prompt: string,
  options: string[],
  correct: number,
  explanation: string,
]
type FillRow = [id: string, prompt: string, answer: string, explanation: string]

const verbRecognition: ChoiceRow[] = [
  [
    'verb-plural',
    'Lea und Ben ___ in Bonn.（wohnen）',
    ['wohnt', 'wohnst', 'wohnen'],
    2,
    'Lea und Ben 是复数主语，相当于 sie，所以加 -en。wohnt 可跟单数 Lea 搭配。',
  ],
  [
    'verb-polite',
    '对一位顾客用敬称：Wo ___ Sie?（wohnen）',
    ['wohnst', 'wohnen', 'wohnt'],
    1,
    '礼貌称呼 Sie 即使只指一位，仍与 -en 形式搭配。wohnst 要配 du。',
  ],
  [
    'verb-three',
    'Mila fragt zwei Freunde: „___ ihr heute Fußball?“（spielen）',
    ['Spielt', 'Spielst', 'Spielen'],
    0,
    'ihr 是非正式称呼多个人，spiel- 加 -t。这是一般问句，动词放句首并大写。',
  ],
]
const verbProduction: FillRow[] = [
  [
    'verb-learn-du',
    'Du ___ jeden Abend Deutsch.（lernen）',
    'lernst',
    '主语 du 对应 -st，lern- + -st 得 lernst。',
  ],
  [
    'verb-pronoun',
    'Mia ist neu hier. Sie ___ in unserer Straße.（wohnen）',
    'wohnt',
    'Sie 承接前句的 Mia，指「她」。所以用 -t，不能因为句首的 S 大写就当作敬称。',
  ],
  [
    'verb-d-stem',
    'Ihr ___ sehr leise.（reden）',
    'redet',
    '主语是 ihr。red- 末尾有 d，标准形式在 -t 前加 e，得到 redet。',
  ],
  [
    'verb-s-stem',
    'Du ___ morgen nach Wien.（reisen）',
    'reist',
    'reis- 末尾已有 s，du 形式只再加 -t，避免重叠出另一个 s。',
  ],
  [
    'verb-eln',
    'Wir ___ alte Fotos.（sammeln）',
    'sammeln',
    '主语 wir。sammeln 去掉末尾 -n 得 sammel-，再加 -n。ich sammle 的缩减不用于 wir。',
  ],
  [
    'verb-vowel',
    'Am Samstag ___ du mit dem Bus.（fahren）',
    'fährst',
    'fahren 的 du 形式用变过元音的 fähr-，再加 -st。句首时间不影响主语 du。',
  ],
  [
    'verb-sein',
    'Wir ___ heute im Café.（sein）',
    'sind',
    'sein 要单独记人称变化。wir 用 sind，ist 用于第三人称单数。',
  ],
  [
    'verb-haben',
    'Nora ___ morgen Zeit.（haben）',
    'hat',
    'Nora 相当于 sie（她），用 haben 的第三人称单数形式 hat。',
  ],
]

const adjectiveRecognition: ChoiceRow[] = [
  [
    'adj-predicate',
    'Der Schal ist ___.（rot）',
    ['roter', 'rot', 'rote'],
    1,
    'rot 在 ist 后作表语，保留原形。der rote Schal 中在名词前，才加定语词尾。',
  ],
  [
    'adj-def-nom',
    '___ hängt an der Tür.（这条红围巾）',
    ['Der roter Schal', 'Der roten Schal', 'Der rote Schal'],
    2,
    '围巾是主语；der Schal 是阳性单数。定冠词后第一格阳性用 -e。',
  ],
  [
    'adj-indef-nom',
    '___ liegt auf dem Stuhl.（一件新外套）',
    ['Ein neuer Mantel', 'Ein neue Mantel', 'Ein neuen Mantel'],
    0,
    'Mantel 是阳性单数，这里作第一格主语。ein 没有显性词尾，由 neuer 的 -er 补上。',
  ],
  [
    'adj-bare-nom',
    '___ schmeckt gut.（新鲜面包）',
    ['Frische Brot', 'Frischem Brot', 'Frisches Brot'],
    2,
    'Brot 是中性，作第一格主语。没有冠词，中性第一格由 frisches 的 -es 标记。',
  ],
  [
    'adj-def-acc',
    'Ich kaufe ___.（这个旧柜子）',
    ['den alte Schrank', 'den alten Schrank', 'den alter Schrank'],
    1,
    '阳性单数 Schrank 是直接宾语，定冠词为 den。第四格阳性按弱变化添 -en。',
  ],
  [
    'adj-indef-acc-fem',
    'Ich suche ___.（一件轻便的夹克）',
    ['eine leichten Jacke', 'eine leichter Jacke', 'eine leichte Jacke'],
    2,
    'Jacke 是阴性单数，在 suchen 后作第四格宾语。eine 后阴性第四格用 -e。',
  ],
  [
    'adj-poss-plural',
    '___ stehen vor der Tür.（我的新鞋）',
    ['Meine neuen Schuhe', 'Meine neue Schuhe', 'Meine neuer Schuhe'],
    0,
    '复数 Schuhe 作主语。meine 已带标记，形容词词尾是 -en。',
  ],
]
const adjectiveProduction: FillRow[] = [
  [
    'adj-bare-fem',
    'Ich trinke ___ Milch.（warm）',
    'warme',
    'Milch 是阴性单数，作直接宾语，第四格无冠词取 -e。',
  ],
  [
    'adj-def-nom-pl',
    'Die ___ Bücher liegen hier.（neu）',
    'neuen',
    'Bücher 是复数；die 已标记复数第一格，所以 neu 后加 -en。',
  ],
  [
    'adj-indef-nom-n',
    'Ein ___ Licht brennt im Flur.（hell）',
    'helles',
    'Licht 是中性，作主语。ein 没有显性词尾，形容词用 -es。',
  ],
  [
    'adj-indef-acc-m',
    'Ich brauche einen ___ Regenschirm.（klein）',
    'kleinen',
    'Regenschirm 是阳性，brauchen 的直接宾语用第四格。einen 后加 -en。',
  ],
  [
    'adj-def-dat-f',
    'Wir sprechen mit der ___ Lehrerin.（neu）',
    'neuen',
    'mit 要求第三格；阴性的定冠词在第三格是 der，后面的形容词加 -en。',
  ],
  [
    'adj-bare-dat-f',
    'Der Kuchen schmeckt mit ___ Sahne besonders gut.（frisch）',
    'frischer',
    'mit 要求第三格。阴性 Sahne 前没有冠词，由形容词的 -er 标记。',
  ],
  [
    'adj-bare-dat-n',
    'Tee schmeckt mit ___ Wasser besser.（weich）',
    'weichem',
    'mit 要求第三格，Wasser 是中性，且没有冠词，应加 -em。',
  ],
  [
    'adj-bare-dat-pl',
    'Der Teller ist mit ___ Äpfeln dekoriert.（rot）',
    'roten',
    'mit 后是第三格复数，无冠词时形容词也用 -en。Äpfeln 的 -n 是名词自己的第三格变化。',
  ],
  [
    'adj-def-gen',
    'Die Farbe des ___ Sofas gefällt mir.（neu）',
    'neuen',
    'des Sofas 表示归属，是有定冠词的中性第二格。定冠词后形容词加 -en。',
  ],
  [
    'adj-bare-gen-n',
    'Der Duft ___ Brotes erfüllt die Küche.（frisch）',
    'frischen',
    'Brotes 是无冠词的中性第二格。这个格子取 -en，第二格标记还体现在名词的 -es。',
  ],
  [
    'adj-hoch',
    'Das Fenster hat einen ___ Rahmen.（hoch）',
    'hohen',
    'Rahmen 阳性第四格，einen 后取 -en；hoch 加词尾时用词干 hoh-。',
  ],
  [
    'adj-dunkel',
    'Sie trägt eine ___ Jacke.（dunkel）',
    'dunkle',
    'Jacke 是阴性第四格，eine 后取 -e；dunkel 在这个常用形式里用 dunkl-。',
  ],
]

const verb = 'present-conjugation'
const adjective = 'adjective-endings'
const banks = [
  { point: verb, choices: verbRecognition, fills: verbProduction },
  {
    point: adjective,
    choices: adjectiveRecognition,
    fills: adjectiveProduction,
  },
] as const

export const deepPractice: GrammarQuestion[] = [
  ...banks.flatMap(({ point, choices, fills }): GrammarQuestion[] => [
    ...choices.map(
      ([id, prompt, labels, correct, explanation]): GrammarQuestion => ({
        ...question(point, id, prompt, explanation),
        kind: 'choice',
        options: labels.map((text, index) => ({
          id: `option-${index + 1}`,
          text,
        })),
        correctOptionId: `option-${correct + 1}`,
      }),
    ),
    ...fills.map(([id, prompt, answer, explanation]): GrammarQuestion => ({
      ...question(point, id, prompt, explanation),
      kind: 'fill',
      blanks: [{ id: 'form', label: '填写完整词形', accepted: [answer] }],
    })),
  ]),
  {
    ...question(
      verb,
      'verb-time-first',
      '把「你明天在咖啡馆等」排成陈述句，以 Morgen 开头。',
      'Morgen 占第一位，变位动词 wartest 占第二位，主语是 du。warten 的 du 形式在 -st 前加 e。',
    ),
    kind: 'order',
    tokens: [
      { id: 'place', text: 'im Café.' },
      { id: 'subject', text: 'du' },
      { id: 'time', text: 'morgen' },
      { id: 'verb', text: 'wartest' },
    ],
    acceptedOrders: [['time', 'verb', 'subject', 'place']],
    equivalentTokens: [],
  },
  {
    ...question(
      adjective,
      'adj-no-article-order',
      '排成「今天我们喝温牛奶」。以 Heute 开头。',
      'Heute 之后先放变位动词 trinken，再放主语 wir。Milch 是阴性单数、第四格且无冠词，应是 warme Milch。',
    ),
    kind: 'order',
    tokens: [
      { id: 'subject', text: 'wir' },
      { id: 'noun', text: 'Milch.' },
      { id: 'adjective', text: 'warme' },
      { id: 'time', text: 'heute' },
      { id: 'verb', text: 'trinken' },
    ],
    acceptedOrders: [['time', 'verb', 'subject', 'adjective', 'noun']],
    equivalentTokens: [],
  },
]
