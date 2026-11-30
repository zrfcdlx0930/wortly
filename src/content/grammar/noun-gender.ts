import type {
  GrammarPoint,
  GrammarQuestion,
} from '../../domain/grammar/catalog'
import { example, heading, paragraph, table, tip } from './lesson-blocks'

const pointId = 'noun-gender'
const reviewRef = 'v3-04b-teaching-review-pending'

export const nounGenderLesson: GrammarPoint = {
  id: pointId,
  moduleId: 'nouns',
  title: '名词词性与定冠词',
  level: 'A1',
  prerequisites: [],
  contentVersion: '1.0.0',
  reviewRef,
  sourceRefs: [
    'dreyer-schmitt-cn-2001-sec-1',
    'dreyer-schmitt-cn-2001-sec-3',
    'https://grammis.ids-mannheim.de/progr%40mm/6913',
    'https://grammis.ids-mannheim.de/systematische-grammatik/2267',
    'https://www.goethe.de/ins/de/de/prf/grm.html',
    'https://www.duden.de/rechtschreibung/See_Binnengewaesser',
    'https://www.duden.de/rechtschreibung/See_Meer',
    'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=2',
  ],
  blocks: [
    heading('一句「把门关上」，为什么要说 die Tür？'),
    paragraph(
      '中文里可以说「请关门」，门是哪一扇，常由场景告诉我们。德语在这类句子里通常要在 Tür 前加一个短词。两个人都知道说的是当前这扇门，就可以说 Mach bitte die Tür zu.（请把门关上。）die 一方面提示门是谈话双方能认出的那一扇，另一方面符合 Tür 的词性。',
    ),
    paragraph(
      '记住名词自带的词性，你就能选对冠词。以后碰到 ein、mein 或形容词词尾，它们的选择也常用到这条信息。',
    ),
    heading('先认清名词、词性和冠词'),
    paragraph(
      '名词是人、物品、地点或概念的名字，比如 Kind（孩子）、Tür（门）、Schule（学校）和 Geduld（耐心）。德语名词首字母大写。冠词通常放在名词前，也可以与形容词隔开，例如 die offene Tür（开着的门）。',
    ),
    paragraph(
      '语法里的「性」是名词的类别，有阳性、阴性和中性。物品也有语法词性，例如 der Stuhl（椅子）和 die Tür（门）。指人的词也要记实际分类，例如 das Mädchen 指女孩，语法上用中性。',
    ),
    table(
      '记单词时先记这些形式',
      ['类别', '主语形式的定冠词', '记忆示例'],
      [
        ['阳性（maskulin）', 'der', 'der Stuhl｜椅子'],
        ['阴性（feminin）', 'die', 'die Tür｜门'],
        ['中性（neutral）', 'das', 'das Fenster｜窗户'],
        ['复数（Plural）', 'die', 'die Fenster｜多扇窗户'],
      ],
    ),
    tip(
      '复数是一种数量，不是第四种词性。die Tür 是阴性单数，die Fenster 是复数。看到 die 时，连着名词和句意一起判断。',
    ),
    heading('什么时候用定冠词？'),
    paragraph(
      '听的人能确定你指的是谁或什么时，通常用定冠词。可能是刚才已经提到过，也可能是眼前指得到，或当前场景只涉及那一个。要引入一个听者还认不出的新对象时，单数可数名词常用 ein / eine。',
    ),
    example(
      'Im Flur steht eine Lampe. Die Lampe ist noch an.',
      '走廊里有一盏灯。那盏灯还亮着。',
      '第一次介绍灯，用 eine Lampe。这里还没确立是哪一盏。',
      '第二句再次提到同一盏灯，听者能辨认，所以改用定冠词。',
      'Lampe 是阴性，第二句里是主语，用 die Lampe。',
    ),
    example(
      'Das Fenster ist offen. Mach es bitte zu.',
      '窗户开着，请把它关上。',
      '说话双方都能认出当前说的是哪扇窗，所以第一句直接用定冠词。',
      'Fenster 是中性。这里一扇窗作主语，形式是 das Fenster。后面的 es 指同一扇窗。',
    ),
    paragraph(
      '提到人名、许多城市名或一般意义的物质时，经常不用冠词，例如 Lina wohnt in Bonn.（莉娜住在波恩。）和 Wir trinken Wasser.（我们喝水。）若特指桌上那杯水，就可以说 das Wasser。初学先记常见搭配，之后再系统学习没有冠词的用法。',
    ),
    heading('判断词性时先看什么？'),
    paragraph(
      '先确定词义。如果是常见复合名词，找出最后面的中心名词。中心名词告诉你整个词是什么东西，例如 Balkontür 是一种 Tür（门），所以是 die Balkontür。若不是复合词，再看是否有能辨认的构词后缀。后缀是加在词后、帮助形成新词的部分。',
    ),
    table(
      '几个可用的构词线索',
      ['线索', '常见词性', '怎么辨认'],
      [
        [
          '-ung、-heit、-keit',
          'die',
          'die Rechnung（账单）、die Freiheit（自由）、die Möglichkeit（可能性）',
        ],
        [
          '指小的 -chen、-lein',
          'das',
          'das Hündchen（小狗）、das Büchlein（小册子）',
        ],
        [
          '表示星期或月份的名称',
          'der',
          'der Dienstag（周二）、der April（四月）',
        ],
        [
          '只看到字母 -e',
          '先查词典',
          'die Tasche、der Käse、das Ende 都以 -e 结尾',
        ],
      ],
    ),
    example(
      'Die Balkontür ist zu. Das Mädchen wartet im Flur.',
      '阳台门关着。那个女孩在走廊里等。',
      'Balkontür 的最后一个组成词是 die Tür。虽然 der Balkon 本身是阳性，整扇门仍用 die。',
      'Mädchen 中的 -chen 是构词后缀，这个名词按中性记作 das Mädchen。',
    ),
    tip(
      '线索和词义都不能确定时，查词典并一起记「冠词 ＋ 名词 ＋ 复数」。例如 der Schlüssel（钥匙），复数是 die Schlüssel。拼写相同而词义不同也要分开查，如 der See（湖）和 die See（海）。',
    ),
    heading('词性固定，为什么 der 有时变成 den？'),
    paragraph(
      '「格」表示一组词在句中担任的角色，或它怎样和前面的词搭配。主语是和动词在人称、单复数上搭配的词或词组，例如「这支笔在这里」中的「这支笔」。主语用第一格。很多受动作直接影响的对象，如「拿这支笔」里的笔，用第四格。mit（和、用）后面用第三格。第二格常用来表示所属。',
    ),
    table(
      '定冠词如何随格与单复数变化',
      ['格', '阳性', '阴性', '中性', '复数'],
      [
        ['第一格 · 主语', 'der', 'die', 'das', 'die'],
        ['第四格 · 常见直接宾语', 'den', 'die', 'das', 'die'],
        ['第三格 · 如 mit 后', 'dem', 'der', 'dem', 'den'],
        ['第二格 · 如表示所属', 'des', 'der', 'des', 'der'],
      ],
    ),
    example(
      'Der Stift liegt hier. Ich nehme den Stift.',
      '这支笔在这里。我拿这支笔。',
      '第一句在说笔的位置。der Stift 是阳性单数，作主语。',
      '第二句我拿的仍是同一支笔，但 Stift 成了动作 nehmen 的直接对象，用第四格。',
      '查阳性第四格得到 den。改变的是冠词形式，Stift 的词性一直是阳性。',
    ),
    example(
      'Mara spricht mit der Nachbarin.',
      '玛拉在和那位女邻居说话。',
      '词典形式是 die Nachbarin，名词是阴性单数。',
      '这里是 mit 后的第三格，所以用 der Nachbarin。不能仅凭碰到 der 就认作阳性。',
    ),
    paragraph(
      '本节先掌握第一格、阳性第四格和 mit 后的例子。第二格供查表，其他格的搭配在后续课中展开。看到 im、am、zum 等组合时，也可能遇到合在一起的冠词，例如 im = in + dem。',
    ),
    heading('三个容易错的判断'),
    table(
      '看看是哪里判错了',
      ['常见错误', '怎么改', '错在哪里'],
      [
        [
          '把 das Mädchen 说成 die Mädchen（指一个女孩）',
          '主语用 das Mädchen',
          '根据人的性别猜了词性。die Mädchen 可以表示复数。',
        ],
        [
          '在 Ich nehme ___ Stift. 里填 der',
          '填 den',
          '只背了词典形式，没看 Stift 是动作的直接对象。',
        ],
        [
          '见到 die Bücher 就把 Buch 记成阴性',
          '记 das Buch，复数 die Bücher',
          '把复数冠词当成了单数词性。',
        ],
      ],
    ),
    heading('总结与分步练习'),
    paragraph(
      '先看名词和它的词义，再判断是一个还是多个。词性不确定时用可靠线索或查词典。表达时再判断听者能否认出对象，以及名词在句里用哪个格。最后选冠词。',
    ),
    paragraph(
      '先做本课的十道分步题：辨认词性与复数，接着用构词线索，最后在具体句子里选对形式。熟悉后，用 Der / Die / Das 专项巩固词典形式。',
    ),
  ],
}

const base = {
  primaryPointId: pointId,
  level: 'A1' as const,
  version: '1.0.0',
  relatedPointIds: [],
  reviewRef,
}

export const nounGenderPractice: GrammarQuestion[] = [
  ...(
    [
      [
        'identify-neuter',
        '「这扇窗开着」：___ Fenster ist offen.（窗户是中性名词）',
        ['Die', 'Das', 'Der'],
        1,
        'Fenster 是中性单数，这里作主语，所以用 das。句首首字母大写。',
      ],
      [
        'recognize-plural',
        'Die Tassen sind sauber.（这些杯子是干净的。）这里的 Die 表示什么？',
        ['只表示阴性单数', '表示复数主语', '表示中性单数'],
        1,
        'Tassen 是 Tasse 的复数，sind 也与复数主语一致。这里 die 是复数定冠词。',
      ],
      [
        'known-object',
        '你们正在一个房间里，听者知道你指哪个窗户。「请把那扇窗关上」：Mach bitte ___ Fenster zu.',
        ['ein', 'die', 'das'],
        2,
        '听者能辨认那扇窗，用定冠词。Fenster 在这里是中性第四格，形式和第一格一样，都是 das。',
      ],
      [
        'compound',
        '选择正确的词典形式。已知 der Balkon（阳台）和 die Tür（门）。',
        ['die Balkontür', 'das Balkontür', 'der Balkontür'],
        0,
        'Balkontür 是一种门，中心名词是最后的 Tür，所以整词用 die。',
      ],
      [
        'same-spelling',
        'See 在下面这句指「湖」。哪一项正确？ ___ See liegt hinter dem Dorf.',
        ['Das', 'Die', 'Der'],
        2,
        '湖是 der See，海是 die See。这里先按词义选名词，再用阳性单数的主语形式 Der。',
      ],
    ] as const
  ).map(([id, prompt, options, correct, explanation]): GrammarQuestion => ({
    ...base,
    id: 'noun-article-' + id,
    prompt,
    explanation,
    kind: 'choice',
    options: options.map((text, index) => ({
      id: 'option-' + (index + 1),
      text,
    })),
    correctOptionId: 'option-' + (correct + 1),
  })),
  ...(
    [
      [
        'suffix',
        'Wo ist ___ Rechnung?（那张账单在哪里？填定冠词。）',
        'die',
        'Rechnung 的 -ung 是构词后缀，这个名词是阴性。Rechnung 是问句主语，所以用 die。',
      ],
      [
        'accusative',
        'Der Rucksack steht hier. Ich hole ___ Rucksack.（我去拿这个背包。填定冠词。）',
        'den',
        'Rucksack 是阳性单数，在第二句是 hole 的直接对象，用第四格 den。',
      ],
      [
        'dative',
        'Mira telefoniert mit ___ Lehrerin.（米拉在和那位女老师打电话。填定冠词。）',
        'der',
        'Lehrerin 是阴性单数。mit 后用第三格，阴性第三格的定冠词是 der。',
      ],
      [
        'known-plural',
        'Auf dem Tisch stehen zwei Gläser. ___ Gläser sind leer.（那些杯子是空的。填定冠词。）',
        'Die',
        '第二句继续谈刚刚提到的杯子，用定冠词。Gläser 是复数主语，所以在句首写 Die。',
      ],
    ] as const
  ).map(([id, prompt, answer, explanation]): GrammarQuestion => ({
    ...base,
    id: 'noun-article-' + id,
    prompt,
    explanation,
    kind: 'fill',
    blanks: [
      { id: 'article', label: '填写定冠词，留意大小写', accepted: [answer] },
    ],
  })),
  {
    ...base,
    id: 'noun-article-order',
    kind: 'order',
    prompt: '排成「这把钥匙在这里」。让表示钥匙的短语作句首主语。',
    explanation:
      'Schlüssel 是阳性单数。作主语时定冠词用 der，并紧跟名词组成 Der Schlüssel。liegt 放在这个句子成分之后。',
    tokens: [
      { id: 'place', text: 'hier.' },
      { id: 'verb', text: 'liegt' },
      { id: 'article', text: 'der' },
      { id: 'noun', text: 'Schlüssel' },
    ],
    acceptedOrders: [['article', 'noun', 'verb', 'place']],
    equivalentTokens: [],
  },
]
