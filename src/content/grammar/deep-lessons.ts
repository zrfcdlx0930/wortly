import type { GrammarPoint } from '../../domain/grammar/catalog'

import { example, heading, paragraph, table, tip } from './lesson-blocks'

const caseColumns = ['格', '阳性', '阴性', '中性', '复数']

// 讲解单独升级。旧题保留原 ID、版本和判分载荷。
export const deepLessons: Record<
  string,
  Pick<GrammarPoint, 'blocks' | 'sourceRefs'>
> = {
  'present-conjugation': {
    sourceRefs: [
      'dreyer-schmitt-cn-2001-sec-6',
      'dreyer-schmitt-cn-2001-sec-22',
      'https://grammis.ids-mannheim.de/progr%40mm/4070',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=1',
    ],
    blocks: [
      heading('一句话里，谁决定动词的写法？'),
      paragraph(
        '中文里的「我学」「你学」「她学」都用同一个「学」。德语里换了主语，动词的样子往往也要跟着变。词典里的 lernen 是原形，句子里的 lerne、lernst、lernt 是按主语选出的形式。这一步就叫变位。',
      ),
      paragraph(
        '现在时可以说正在发生的事、习惯和一般事实。句子里有明确的将来时间时，也能用它说安排，例如 Morgen spiele ich Tennis.（我明天打网球。）',
      ),
      heading('先认识主语、人称和词干'),
      paragraph(
        '主语是与动词在人称和单复数上搭配的一组词。它可以是人名，也可以是物品或一个代词。人称用来区分说话的人（ich、wir）、听话的人（du、ihr）和被提到的人或事物（er、sie、es，复数 sie）。敬称 Sie 用下面表格最后一行。',
      ),
      example(
        'Das Gerät blinkt. Die Geräte blinken.',
        '这台设备在闪。几台设备都在闪。',
        'Das Gerät 是一台设备，可用 es 指代，动词用 blinkt。',
        'Die Geräte 是几台设备，可用复数 sie 指代，动词用 blinken。数量变了，词尾也跟着变。',
      ),
      paragraph(
        '词典采用动词原形，例如 spielen。词干是拼接人称词尾的起点，多数原形去掉 -en 就能找到，例如 spiel-。少数原形只去掉 -n，例如 sammeln 得 sammel-。',
      ),
      heading('三步拼出规则动词'),
      paragraph(
        '第一步，找主语，判断是第几人称、单数还是复数。姓名或单数名词可先换成 er、sie 或 es，两个人并列可换成复数 sie。第二步，找出词干。第三步，按主语在表中选词尾，再检查是否有特殊变化。',
      ),
      table(
        'lernen 的六组人称变化',
        ['主语', '加什么', '拼出的形式'],
        [
          ['ich（我）', '-e', 'lerne'],
          ['du（你）', '-st', 'lernst'],
          ['er / sie / es（他／她／它）', '-t', 'lernt'],
          ['wir（我们）', '-en', 'lernen'],
          ['ihr（你们）', '-t', 'lernt'],
          ['sie / Sie（他们／您、您们）', '-en', 'lernen'],
        ],
      ),
      example(
        'Heute lerne ich mit Mila.',
        '今天我和米拉一起学习。',
        'Heute 是时间，mit Mila 表示和谁一起。真正的主语是 ich。',
        'lernen 去掉 -en 得到 lern-。ich 对应 -e，所以是 lerne。',
        'Heute 放到句首后，变位动词仍占陈述句的第二个成分位置，主语 ich 跟在它后面。',
      ),
      example(
        'Lea und Ben wohnen in Bonn.',
        '莱娅和本住在波恩。',
        'Lea und Ben 是两个人组成的一个主语，可以换成「他们」sie。',
        'wohn- 加 -en 得到 wohnen。「莱娅住在波恩」只有一个人，要用 wohnt。',
      ),
      heading('先把动词变对，再放到句中'),
      table(
        '同一个主语 ich，动词形式不变',
        ['句型', '例句', '看哪里'],
        [
          ['陈述', 'Ich lerne heute Deutsch.', 'Ich 占第一位，lerne 占第二位'],
          [
            '时间在句首',
            'Am Montag lerne ich Deutsch.',
            'Am Montag 作为一整个时间成分占第一位',
          ],
          [
            '一般问句',
            'Lerne ich heute Deutsch?',
            '动词在句首，可用「是／否」回答',
          ],
          [
            '常见疑问词问句',
            'Wann lerne ich Deutsch?',
            'Wann 占第一位，动词占第二位',
          ],
        ],
      ),
      tip(
        '第二位指第二个句子成分。Am Montag 有两个单词，但整体回答「什么时候」，算一个成分。提到天气时即使找不到行动者，也可以用 es 作语法主语，例如 Es regnet.（下雨了。）',
      ),
      heading('常见的拼写和词干变化'),
      table(
        '标准书面语中的常见形式',
        ['先看什么', '怎么变', '例子'],
        [
          [
            '部分规则词干结尾为 -t 或 -d',
            'du、er/sie/es、ihr 的词尾前多一个 e，方便读出相邻的辅音',
            'du arbeitest、sie redet、ihr wartet',
          ],
          [
            '词干结尾为 s、ss、ß、z、x 等',
            'du 的词尾用 -t，避免再叠一个 s 音',
            'du reist、du tanzt',
          ],
          [
            '原形以 -eln 结尾',
            '如 sammeln，去掉 -n 得词干。ich 的常见标准形式省掉词干中的 e',
            'ich sammle、wir sammeln',
          ],
          [
            '部分动词会换词干元音',
            '常见于 du 与 er/sie/es。其他人称通常用原词干',
            'du fährst、er liest、ihr fahrt',
          ],
        ],
      ),
      example(
        'Arbeitest du heute im Café?',
        '你今天在咖啡馆上班吗？',
        '这是可用「是／否」回答的问题，变位动词放在句首。主语还是 du。',
        'arbeit- 以 -t 收尾，这里用 -est，拼成 arbeitest。',
      ),
      paragraph(
        '读到 fahren 一类词时，连 du fährst、er fährt 一起记。不能靠第一个元音猜所有动词的变化，例如 sagen 的 du sagst 不换元音。sein 和 haben 也常用，宜整组记忆。',
      ),
      table(
        '两个高频动词',
        ['主语', 'sein（是）', 'haben（有）'],
        [
          ['ich', 'bin', 'habe'],
          ['du', 'bist', 'hast'],
          ['er / sie / es', 'ist', 'hat'],
          ['wir', 'sind', 'haben'],
          ['ihr', 'seid', 'habt'],
          ['sie / Sie', 'sind', 'haben'],
        ],
      ),
      example(
        'Fährst du mit dem Bus? Ja, aber meine Freunde fahren mit dem Zug.',
        '你坐公交吗？是的，不过我朋友们坐火车。',
        '第一句主语是 du。fahren 在 du 下用变过元音的 fähr-，再加 -st。',
        '第二句主语是复数 meine Freunde，用 fahr- 加 -en。先判断主语，再决定要不要变词干。',
      ),
      heading('遇到相似形式时怎么判'),
      paragraph(
        'sie 在句中既可指「她」，也可指「他们」。Mia lernt. → Sie lernt. 是一个人。Mia und Ali lernen. → Sie lernen. 是两个人。礼貌称呼 Sie 始终大写，哪怕只称呼一位，也用 Sie lernen。句首的 Sie 本来就大写，仍要靠语境判断含义。',
      ),
      paragraph(
        '把 heute 提前，不会改变变位。Ich lerne heute. 和 Heute lerne ich. 的主语都是 ich。ihr lernt 中的 -t 也和 er lernt 一样，动词形式相同并不表示主语相同。',
      ),
      table(
        '用错时回到哪一步',
        ['写成了什么', '正确形式', '先检查什么'],
        [
          ['Du lernt heute.', 'Du lernst heute.', 'du 是「你」，用 -st'],
          [
            'Morgen ich lerne.',
            'Morgen lerne ich.',
            '变位正确，位置要调到第二个成分',
          ],
          [
            'Du arbeitst hier.',
            'Du arbeitest hier.',
            '规则词干 arbeit- 的尾部需要 -est',
          ],
          ['Ihr fährt morgen.', 'Ihr fahrt morgen.', 'ihr 用原词干 fahr-'],
        ],
      ),
      heading('做题前快速回顾'),
      paragraph(
        '先找主语，再找词干，然后加人称词尾。检查拼写和特殊词干，最后把变过的动词放到正确位置。做练习时，先找出题目中的主语，再读出完整句子，核对用的是哪条规则。',
      ),
    ],
  },
  'adjective-endings': {
    sourceRefs: [
      'dreyer-schmitt-cn-2001-sec-39',
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/3627',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    blocks: [
      heading('为什么 neu 有时变成 neues？'),
      paragraph(
        'Das Fahrrad ist neu. 是「自行车是新的」，neu 在 ist 后描述它。ein neues Fahrrad 则是「一辆新自行车」，neu 放到名词前修饰 Fahrrad，成了定语，需要加词尾。本讲就练买东西、描述物品和补充地点时怎样选这个词尾。',
      ),
      example(
        'Das Fahrrad ist neu. Ich kaufe ein neues Fahrrad.',
        '这辆自行车是新的。我买一辆新自行车。',
        '第一句用 ist 把物品和特征连起来，neu 是表语，用原形。',
        '第二句的 neues 在 Fahrrad 前，是定语。先圈出整个名词短语 ein neues Fahrrad，再判断它在句中的角色。',
      ),
      heading('认清要查表的三个信息'),
      table(
        '三个问题决定查哪一格',
        ['要找什么', '它是什么意思', '例子'],
        [
          [
            '格',
            '这组词在句中的角色，或前面的动词、介词要求它用什么形式',
            'mit dem Mantel 中 mit 要求第三格',
          ],
          [
            '性与数',
            '单数名词自带的类别，以及这里是一个还是多个',
            'der Mantel 是阳性单数。die Mäntel 是复数',
          ],
          [
            '冠词类型',
            '形容词前面的词是否起冠词作用，属于哪类',
            'der Mantel、mein Mantel、warmes Wasser',
          ],
        ],
      ),
      heading('先判格、性和数，再看前面的词'),
      paragraph(
        '① 找格。第一格多作主语，许多动作的直接对象用第四格，例如 kaufen（购买）的对象。介词是 mit（和、用）这类放在名词前表示关系的词。它也可以决定格，例如 mit 后用第三格。第二格可表示所属。不要只靠中文译文猜格，也要记具体动词或介词的搭配。',
      ),
      paragraph(
        '② 找性和数。单数先想词典里的 der、die 或 das，分别对应阳性、阴性、中性；复数直接看复数列。③ 看形容词前是哪一类：定冠词、ein 类词，还是无冠词。最后用「格的行 × 性数的列」找词尾。',
      ),
      tip(
        '冠词长得一样时，也要先按句子判断格。die Tasche 既可作第一格主语，也可作第四格宾语。例如 Die Tasche ist hier.（包在这里。）和 Ich nehme die Tasche.（我拿这个包。）不能只靠 die 反推它在句里做什么。',
      ),
      table('定冠词后（弱变化）', caseColumns, [
        ['第一格', '-e', '-e', '-e', '-en'],
        ['第四格', '-en', '-e', '-e', '-en'],
        ['第三格', '-en', '-en', '-en', '-en'],
        ['第二格', '-en', '-en', '-en', '-en'],
      ]),
      paragraph(
        'der、die、das 以及 den、dem 等已经提供了冠词标记，形容词只在上表的五个格子用 -e，其余用 -en。dieser 一类在本讲所用的形式按同一张表。',
      ),
      table('ein 类词后（常称混合变化）', caseColumns, [
        ['第一格', '-er', '-e', '-es', '-en'],
        ['第四格', '-en', '-e', '-es', '-en'],
        ['第三格', '-en', '-en', '-en', '-en'],
        ['第二格', '-en', '-en', '-en', '-en'],
      ]),
      paragraph(
        'ein 在阳性第一格和中性第一、四格没有显性的词尾，形容词补上 -er 或 -es，比如 ein neuer Mantel、ein neues Fahrrad。有标记的 einen、einem 等后面按表使用 -e 或 -en。ein 本身没有复数。复数列用于 meine、keine 等同类词，例如 meine neuen Hefte。',
      ),
      table('无冠词（强变化）', caseColumns, [
        ['第一格', '-er', '-e', '-es', '-e'],
        ['第四格', '-en', '-e', '-es', '-e'],
        ['第三格', '-em', '-er', '-em', '-en'],
        ['第二格', '-en', '-er', '-en', '-er'],
      ]),
      paragraph(
        '前面没有冠词时，形容词往往承担冠词的标记作用，例如 mit warmem Wasser 的 -em 对照 mit dem Wasser。阳性和中性第二格是特别要记的两格：形容词用 -en，所属标记常体现在名词的 -(e)s 上，例如 der Duft frischen Brotes（新鲜面包的香气）。',
      ),
      heading('三个短语，为什么词尾不同？'),
      example(
        'Der warme Tee ist fertig. Ein warmer Tee hilft mir. Mit warmem Tee geht es mir besser.',
        '热茶泡好了。喝杯热茶对我有帮助。喝了热茶，我感觉好一些。',
        'Tee 都是阳性单数。前两句是主语，用第一格。der 已提供阳性标记，warm 加 -e。ein 的形式没有标记，warm 加 -er。',
        '第三句 mit 要求第三格。这里前面没有冠词，由 warm 的 -em 提供标记。',
      ),
      paragraph(
        '弱、混合、强是查表时用的名称。它们描述冠词和形容词怎样分担标记：定冠词已提供信息时，形容词通常只需 -e 或 -en。ein 类有些格子没有明显标记。无冠词时多由形容词提供，阳性和中性第二格的 -en 要单独记。',
      ),
      heading('用同一套步骤读生活例句'),
      example(
        'Der rote Schal hängt an der Tür.',
        '红围巾挂在门上。',
        '整个 der rote Schal 是主语，第一格。Schal 是阳性单数。',
        '用了定冠词 der，查定冠词表的第一格阳性，rot + -e 得 rote。',
      ),
      example(
        'Ich nehme einen roten Schal.',
        '我要一条红围巾。',
        'nehmen 的直接对象是「一条红围巾」，用第四格。Schal 是阳性单数。',
        'ein 类的阳性第四格是 einen。它已有 -en 标记，rot 也按表加 -en。',
      ),
      example(
        'Wir fahren mit einem neuen Fahrrad durch den Park.',
        '我们骑着一辆新自行车穿过公园。',
        'mit 要求第三格，Fahrrad 是中性单数，所以用 einem。',
        'ein 类表的第三格中性是 -en，得到 neu + en = neuen。',
      ),
      example(
        'Zum Frühstück essen wir frisches Brot und frische Äpfel.',
        '早餐我们吃新鲜面包和新鲜苹果。',
        'Brot 和 Äpfel 都是 essen 的直接宾语，都是第四格，前面都没有冠词。',
        'Brot 是中性单数，用 -es。Äpfel 是复数，用 -e。',
      ),
      heading('词干变化和常见误判'),
      paragraph(
        '个别形容词加词尾时，词干拼写也会变化，例如 hoch → hohe，dunkel → dunkle。先按表决定词尾，再检查拼写。rosa、lila 等颜色词常可保持原形，例如 ein rosa Schal；若要练普通词尾，可以用 rosafarben 一类可变格形式。',
      ),
      paragraph(
        '同一个名词换限定词，词尾也可能换：das frische Brot、ein frisches Brot、frisches Brot。不要因为 Brot 一直是中性，就一律填 -es。另一组易错对比：mit frischem Brot 用第三格 -em，frisches Brot kaufen 用第四格 -es。',
      ),
      table(
        '常见错误与改法',
        ['容易写错', '改成', '少看了哪一步'],
        [
          [
            'Das Fahrrad ist neues.',
            'Das Fahrrad ist neu.',
            '在 ist 后直接描述物品，用表语原形',
          ],
          [
            'ein neue Fahrrad',
            'ein neues Fahrrad',
            '中性单数第一格或第四格的 ein 本身无标记',
          ],
          [
            'mit dem gutem Wasser',
            'mit dem guten Wasser',
            '定冠词在前，形容词查弱变化第三格',
          ],
          [
            'zwei neuen Hefte 作主语',
            'zwei neue Hefte',
            'zwei 表数量，后面形容词按无冠词的复数第一格变化',
          ],
        ],
      ),
      paragraph(
        '第三格复数还有名词自己的变化。mit frischen Äpfeln 中 frischen 的 -en 属于形容词，Äpfeln 的 -n 属于名词。两处分别判断。',
      ),
      heading('做题前快速回顾'),
      paragraph(
        '先确认形容词在名词前修饰它，再判格、性和数，最后按冠词类型查表。练习时先写出整段名词短语，再说出自己选了哪行哪列。能解释为什么用新词尾，再换冠词或场景复做一次。',
      ),
    ],
  },
}
