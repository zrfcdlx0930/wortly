import type { GrammarPoint } from '../../domain/grammar/catalog'

type Block = GrammarPoint['blocks'][number]
const heading = (text: string): Block => ({ kind: 'heading', text })
const paragraph = (text: string): Block => ({ kind: 'text', text })
const example = (de: string, zh: string, ...steps: string[]): Block => ({
  kind: 'example',
  de,
  zh,
  steps,
})
const table = (title: string, columns: string[], rows: string[][]): Block => ({
  kind: 'table',
  title,
  columns,
  rows,
})

const caseColumns = ['格', '阳性', '阴性', '中性', '复数']

// 讲解单独升级。旧题保留原 ID、版本和判分载荷。
export const deepLessons: Record<
  string,
  Pick<GrammarPoint, 'blocks' | 'sourceRefs'>
> = {
  'present-conjugation': {
    sourceRefs: ['https://grammis.ids-mannheim.de/progr%40mm/4070'],
    blocks: [
      heading('先找出谁在做这件事'),
      paragraph(
        '中文里的「我学」「你学」「她学」都用同一个「学」。德语里换了主语，动词的样子往往也要跟着变。词典里的 lernen 是原形，句子里的 lerne、lernst、lernt 是按主语选出的形式。这一步就叫变位。',
      ),
      paragraph(
        '现在时可以说正在发生的事、习惯和一般事实。句子里有明确的将来时间时，也能用它说安排，例如 Morgen spiele ich Tennis.（我明天打网球。）',
      ),
      heading('三步拼出规则动词'),
      paragraph(
        '第一步，找主语，判断是第几人称、单数还是复数。姓名或单数名词可先换成 er、sie 或 es；两个人并列可换成 sie。第二步，去掉原形结尾的 -en，找到词干。第三步，按主语加词尾。',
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
        'lernen 去掉 -en 得到 lern-；ich 对应 -e，所以是 lerne。',
        'Heute 放到句首后，变位动词仍占陈述句的第二个成分位置，主语 ich 跟在它后面。',
      ),
      example(
        'Lea und Ben wohnen in Bonn.',
        '莱娅和本住在波恩。',
        'Lea und Ben 是两个人组成的一个主语，可以换成「他们」sie。',
        'wohn- 加 -en 得到 wohnen。「莱娅住在波恩」只有一个人，要用 wohnt。',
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
            '如 sammeln，去掉 -n 得词干；ich 的常见标准形式省掉词干中的 e',
            'ich sammle、wir sammeln',
          ],
          [
            '部分动词会换词干元音',
            '常见于 du 与 er/sie/es；其他人称通常用原词干',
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
      heading('遇到相似形式时怎么判'),
      paragraph(
        'sie 在句中既可指「她」，也可指「他们」。Mia lernt. → Sie lernt. 是一个人；Mia und Ali lernen. → Sie lernen. 是两个人。礼貌称呼 Sie 始终大写，哪怕只称呼一位，也用 Sie lernen。句首的 Sie 本来就大写，仍要靠语境判断含义。',
      ),
      paragraph(
        '把 heute 提前，不会改变变位。Ich lerne heute. 和 Heute lerne ich. 的主语都是 ich。ihr lernt 中的 -t 也和 er lernt 一样，动词形式相同并不表示主语相同。',
      ),
      heading('做题前快速回顾'),
      paragraph(
        '先找主语，再找词干，然后加人称词尾，最后检查拼写或特殊词干。练习从认主语和补词尾开始，再在问句、时间开头的句子和真实对话里选出正确形式。',
      ),
    ],
  },
  'adjective-endings': {
    sourceRefs: ['https://grammis.ids-mannheim.de/kontrastive-grammatik/3627'],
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
      heading('先判格、性和数，再看前面的词'),
      paragraph(
        '① 找格。第一格多作主语，第四格多作直接宾语；有介词时按该介词在这个用法里要求的格，例如 mit 用第三格。第二格可表示所属。不要只靠中文译文猜格，也要记具体动词或介词的搭配。',
      ),
      paragraph(
        '② 找性和数。单数先想词典里的 der、die 或 das，分别对应阳性、阴性、中性；复数直接看复数列。③ 看形容词前是哪一类：定冠词、ein 类词，还是无冠词。最后用「格的行 × 性数的列」找词尾。',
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
        'ein 在阳性第一格和中性第一、四格没有显性的词尾，形容词补上 -er 或 -es，比如 ein neuer Mantel、ein neues Fahrrad。有标记的 einen、einem 等后面按表使用 -e 或 -en。ein 没有复数；复数列用于 meine、keine 等同类词。',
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
      heading('逐步推导三个生活例句'),
      example(
        'Der rote Schal hängt an der Tür.',
        '红围巾挂在门上。',
        '整个 der rote Schal 是主语，第一格。Schal 是阳性单数。',
        '用了定冠词 der，查定冠词表的第一格阳性，rot + -e 得 rote。',
      ),
      example(
        'Ich nehme einen roten Schal.',
        '我要一条红围巾。',
        'nehmen 的直接宾语是「一条红围巾」，用第四格；Schal 是阳性单数。',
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
        'Brot 是中性单数，用 -es；Äpfel 是复数，用 -e。',
      ),
      heading('词干变化和常见误判'),
      paragraph(
        '个别形容词加词尾时，词干拼写也会变化，例如 hoch → hohe，dunkel → dunkle。先按表决定词尾，再检查拼写。rosa、lila 等颜色词常可保持原形，例如 ein rosa Schal；若要练普通词尾，可以用 rosafarben 一类可变格形式。',
      ),
      paragraph(
        '同一个名词换限定词，词尾也可能换：das frische Brot、ein frisches Brot、frisches Brot。不要因为 Brot 一直是中性，就一律填 -es。另一组易错对比：mit frischem Brot 用第三格 -em，frisches Brot kaufen 用第四格 -es。',
      ),
      paragraph(
        '第三格复数还有名词自己的变化。mit frischen Äpfeln 中 frischen 的 -en 属于形容词，Äpfeln 的 -n 属于名词。两处分别判断。',
      ),
      heading('做题前快速回顾'),
      paragraph(
        '先确认形容词在名词前，再判格、性和数，最后查对应的冠词类型。练习从辨认表语与定语开始，再换冠词、换格和换数，最后在购物、出行和用餐语境里混合判断。',
      ),
    ],
  },
}
