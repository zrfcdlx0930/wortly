import type {
  GrammarPoint,
  GrammarQuestion,
} from '../../domain/grammar/catalog'
import { curriculumPoints } from './curriculum'

const reviewRef = 'v3-04-original-pilot'
const point = (
  id: string,
  prerequisites: string[],
  blocks: GrammarPoint['blocks'],
): GrammarPoint => {
  const reference = curriculumPoints.find((item) => item.id === id)!
  return {
    id,
    moduleId: reference.moduleId,
    title: reference.title,
    level: reference.level,
    prerequisites,
    contentVersion: '1.0.0',
    blocks,
    sourceRefs: reference.chapters.map(
      (chapter) => 'dreyer-schmitt-cn-2001-sec-' + chapter,
    ),
    reviewRef,
  }
}
const v2 = point(
  'main-clause-v2',
  ['present-conjugation'],
  [
    {
      kind: 'text',
      text: '陈述句开头可以先交代谁在做事，也可以先说何时、何地。先找变位动词，它通常占第二个句子成分。Heute Abend 虽有两个词，合在一起只占一个成分。',
    },
    {
      kind: 'table',
      columns: ['第一成分', '变位动词', '后面的成分'],
      rows: [
        ['Nora', 'arbeitet', 'morgen im Café.'],
        ['Morgen', 'arbeitet', 'Nora im Café.'],
        ['Im Café', 'arbeitet', 'Nora morgen.'],
      ],
    },
    {
      kind: 'example',
      de: 'Am Montag öffnet die Bäckerei um sieben.',
      zh: '星期一，这家面包店七点开门。',
    },
    {
      kind: 'example',
      de: 'Im Hof spielt Mila mit Leo.',
      zh: '米拉在院子里和莱奥玩。',
    },
    {
      kind: 'text',
      text: '时间或地点提到句首后，别把主语也留在变位动词前。先练陈述句，问句和从句的语序另外学习。',
    },
  ],
)
const place = point(
  'two-way-prepositions',
  [],
  [
    {
      kind: 'text',
      text: 'in、auf、neben 等介词描述空间时，先判断短语表达的是位置，还是动作带来的目的地。问 wo 用第三格，问 wohin 用第四格。',
    },
    {
      kind: 'table',
      columns: ['判断', '格', '对照短语'],
      rows: [
        ['Wo? 邮件现在在哪里？', '第三格', 'auf dem Tisch'],
        ['Wohin? 把邮件放到哪里？', '第四格', 'auf den Tisch'],
        ['Wo? 人在室内活动', '第三格', 'im Zimmer'],
        ['Wohin? 人进入室内', '第四格', 'ins Zimmer'],
      ],
    },
    {
      kind: 'example',
      de: 'Die Kinder laufen im Innenhof.',
      zh: '孩子们在内院里跑。',
    },
    {
      kind: 'example',
      de: 'Mira stellt den Korb neben die Tür.',
      zh: '米拉把篮子放到门边。',
    },
    {
      kind: 'text',
      text: '看到 laufen 等动作词也先问位置还是目的地。在一个地点内部移动仍然可以用第三格。这里练习空间用法，固定动词搭配另学。',
    },
  ],
)
const relative = point(
  'relative-nom-acc',
  ['main-clause-v2'],
  [
    {
      kind: 'text',
      text: '关系从句补充说明前面的名词。先看被说明名词的性和数，再看关系代词在自己的从句里做主语还是直接宾语。主句里该名词的格不决定关系代词的格。',
    },
    {
      kind: 'table',
      columns: ['从句角色', '阳性', '阴性', '中性', '复数'],
      rows: [
        ['主语（第一格）', 'der', 'die', 'das', 'die'],
        ['直接宾语（第四格）', 'den', 'die', 'das', 'die'],
      ],
    },
    {
      kind: 'example',
      de: 'Ich begrüße den Kollegen, der den Beamer bringt.',
      zh: '我向带来投影仪的那位同事打招呼。',
    },
    {
      kind: 'example',
      de: 'Der Techniker, den wir anrufen, arbeitet im Keller.',
      zh: '我们打电话联系的那位技术员在地下室工作。',
    },
    {
      kind: 'text',
      text: '第一句中的 Kollegen 在主句里是宾语，但同事在从句里执行 bringt，因此用 der。写作时用逗号隔开从句，变位动词收在从句末。',
    },
  ],
)
const passive = point(
  'passive-modal',
  [],
  [
    {
      kind: 'text',
      text: '公告或流程常强调某件事必须做、可以做，或者不得做。用情态动词表达义务或许可，再用过去分词和 werden 表达动作落在受事上。只讨论所做的动作时，可以省略施事。',
    },
    {
      kind: 'table',
      columns: ['句子位置或语气', '结构', '原创示例'],
      rows: [
        [
          '主句，必须',
          '变位的 müssen … 分词 + werden',
          'Das Formular muss eingereicht werden.',
        ],
        [
          '主句，不得',
          '变位的 dürfen … nicht … 分词 + werden',
          'Das Siegel darf nicht entfernt werden.',
        ],
        [
          '从句，必须',
          '… 分词 + werden + 变位的 müssen',
          '…, weil die Sensoren geprüft werden müssen.',
        ],
      ],
    },
    {
      kind: 'example',
      de: 'Das Messgerät muss vor dem Versand kalibriert werden.',
      zh: '这台测量仪必须在发货前校准。',
    },
    {
      kind: 'example',
      de: 'Wir sperren den Eingang, weil die Lampen ersetzt werden müssen.',
      zh: '我们封闭入口，因为那些灯必须更换。',
    },
    {
      kind: 'text',
      text: '主句里已经由情态动词变位，句末的 werden 保留原形。从句中把变位的情态动词放到动词组末。这里先练现在时的通知和流程。',
    },
  ],
)

type QuestionPayload = GrammarQuestion extends infer Q
  ? Q extends GrammarQuestion
    ? Omit<
        Q,
        | 'id'
        | 'version'
        | 'primaryPointId'
        | 'relatedPointIds'
        | 'level'
        | 'reviewRef'
      >
    : never
  : never
const question = (
  point: GrammarPoint,
  id: string,
  payload: QuestionPayload,
): GrammarQuestion => ({
  id,
  version: '1.0.0',
  primaryPointId: point.id,
  relatedPointIds: [],
  level: point.level,
  reviewRef,
  ...payload,
})
const words = (list: Record<string, string>) =>
  Object.entries(list).map(([id, text]) => ({ id, text }))

// 仅供隔离预览，讲解、例句和练习独立创作，等待语言与教学审核。
export const grammarCurriculumPilot = {
  points: [v2, place, relative, passive],
  questions: [
    question(v2, 'v2-choice', {
      kind: 'choice',
      prompt: '哪一句以时间成分开头，并保持正确的陈述句语序？',
      options: words({
        a: 'Am Dienstag fährt Jana nach Bonn.',
        b: 'Am Dienstag Jana fährt nach Bonn.',
        c: 'Am Dienstag nach Bonn Jana fährt.',
      }),
      correctOptionId: 'a',
      explanation:
        'Am Dienstag 合在一起占第一位。fährt 在第二位，主语 Jana 排在后面。',
    }),
    question(v2, 'v2-fill', {
      kind: 'fill',
      prompt: 'Am Nachmittag ___ Paul im Laden.（用 arbeiten 的现在时）',
      blanks: [{ id: 'verb', label: '变位动词', accepted: ['arbeitet'] }],
      explanation:
        'Paul 是第三人称单数，arbeiten 用 arbeitet。开头的 Am Nachmittag 只占一个成分。',
    }),
    question(v2, 'v2-order', {
      kind: 'order',
      prompt: '用词块表达「今晚我们做汤」。主语或时间成分均可放在句首。',
      tokens: words({
        soup: 'Suppe.',
        cook: 'kochen',
        time: 'heute Abend',
        we: 'wir',
      }),
      acceptedOrders: [
        ['time', 'cook', 'we', 'soup'],
        ['we', 'cook', 'time', 'soup'],
      ],
      equivalentTokens: [],
      explanation:
        'Heute Abend 与 Wir 都可以作为第一成分，kochen 在两个答案中都居第二位。',
    }),
    question(place, 'two-way-choice', {
      kind: 'choice',
      prompt: '「猫在椅子下面睡觉」哪一句使用了正确的格？',
      options: words({
        a: 'Die Katze schläft unter den Stuhl.',
        b: 'Die Katze schläft unter dem Stuhl.',
        c: 'Die Katze schläft unter der Stuhl.',
      }),
      correctOptionId: 'b',
      explanation: '睡觉发生在椅子下面，回答 Wo?，用第三格 dem Stuhl。',
    }),
    question(place, 'two-way-fill', {
      kind: 'fill',
      prompt:
        'Der Koffer steht neben (1) ___ Regal. Ich stelle ihn neben (2) ___ Fenster.',
      blanks: [
        { id: 'area', label: '第 1 空 · Regal 前的定冠词', accepted: ['dem'] },
        {
          id: 'target',
          label: '第 2 空 · Fenster 前的定冠词',
          accepted: ['das'],
        },
      ],
      explanation:
        '第一句描述已有位置，Regal 用第三格 dem。第二句描述放置的目标，Fenster 用第四格 das。',
    }),
    question(place, 'two-way-order', {
      kind: 'order',
      prompt: '组成「明天莱娅把篮子放到门边」，以时间成分开头。',
      tokens: words({
        basket: 'den Korb',
        lana: 'Lea',
        time: 'morgen',
        place: 'neben die Tür.',
        verb: 'stellt',
      }),
      acceptedOrders: [['time', 'verb', 'lana', 'basket', 'place']],
      equivalentTokens: [],
      explanation:
        'neben die Tür 是放置的目标，用第四格。Morgen 在句首，stellt 在第二位。',
    }),
    question(relative, 'relative-choice', {
      kind: 'choice',
      prompt:
        'Der Nachbar, ___ uns den Schlüssel bringt, wohnt im Erdgeschoss.',
      options: words({ a: 'den', b: 'dem', c: 'der' }),
      correctOptionId: 'c',
      explanation: '邻居在关系从句里执行 bringt，是阳性第一格主语，用 der。',
    }),
    question(relative, 'relative-fill', {
      kind: 'fill',
      prompt:
        'Der Fotograf, (1) ___ du gestern getroffen hast, kennt den Musiker, (2) ___ morgen auftritt.',
      blanks: [
        { id: 'object', label: '第 1 空 · Fotograf', accepted: ['den'] },
        { id: 'subject', label: '第 2 空 · Musiker', accepted: ['der'] },
      ],
      explanation:
        '摄影师是 du getroffen hast 的直接宾语，用 den。音乐家在自己的从句里是主语，用 der。',
    }),
    question(relative, 'relative-order', {
      kind: 'order',
      prompt:
        '组成「我昨天打电话联系的司机现在到了」，从句用 ich 紧接关系代词。',
      tokens: words({
        now: 'jetzt da.',
        driver: 'Der Fahrer,',
        relative: 'den',
        i: 'ich',
        yesterday: 'gestern',
        called: 'angerufen',
        have: 'habe,',
        is: 'ist',
      }),
      acceptedOrders: [
        ['driver', 'relative', 'i', 'yesterday', 'called', 'have', 'is', 'now'],
      ],
      equivalentTokens: [],
      explanation:
        'der Fahrer 在主句里是主语，但在从句里作 angerufen 的宾语，所以选 den。从句的变位动词 habe 在逗号前。',
    }),
    question(passive, 'modal-passive-choice', {
      kind: 'choice',
      prompt:
        'Das defekte Messgerät ___ vor dem Versand geprüft werden.（表达必须）',
      options: words({ a: 'darf', b: 'muss', c: 'hat' }),
      correctOptionId: 'b',
      explanation:
        '义务用 muss；geprüft werden 是过程被动的不定式。darf 表达许可，含义不同。',
    }),
    question(passive, 'modal-passive-fill', {
      kind: 'fill',
      prompt:
        'Die Tür bleibt zu, weil das Schloss ausgetauscht (1) ___ (2) ___.（用 müssen 表达义务）',
      blanks: [
        { id: 'infinitive', label: '第 1 空 · 被动原形', accepted: ['werden'] },
        { id: 'modal', label: '第 2 空 · 变位情态动词', accepted: ['muss'] },
      ],
      explanation:
        '从句中使用 ausgetauscht werden muss。das Schloss 是单数，情态动词用 muss。',
    }),
    question(passive, 'modal-passive-order', {
      kind: 'order',
      prompt: '组成「表格必须在星期五前提交」。时间或主语均可放在句首。',
      tokens: words({
        done: 'eingereicht',
        document: 'das Formular',
        deadline: 'bis Freitag',
        modal: 'muss',
        auxiliary: 'werden.',
      }),
      acceptedOrders: [
        ['deadline', 'modal', 'document', 'done', 'auxiliary'],
        ['document', 'modal', 'deadline', 'done', 'auxiliary'],
      ],
      equivalentTokens: [],
      explanation:
        '两种开头都保留 muss 的第二位，以及句末的 eingereicht werden。',
    }),
  ],
}
