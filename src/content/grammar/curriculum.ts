import type { StudyLevel } from '../../domain/lexicon/study-levels'

type Topic = readonly [
  id: string,
  title: string,
  goal: string,
  ...chapters: number[],
]
type Module = {
  id: string
  title: string
  levels: Partial<Record<StudyLevel, readonly Topic[]>>
}

// 章节号用于回查主题。课程层级按交际任务和先修知识编排。
export const grammarCurriculum = [
  {
    id: 'nouns',
    title: '名词与冠词',
    levels: {
      A1: [
        [
          'noun-gender',
          '名词词性与定冠词',
          '用 der、die、das 连同名词记词性',
          3,
        ],
        [
          'articles-indefinite',
          '不定冠词和 kein',
          '初次介绍人或物，并否定带冠词的名词',
          3,
        ],
        [
          'noun-plural',
          '常见复数与复数冠词',
          '看懂数量变化，并用名词的已知复数',
          1,
        ],
        [
          'noun-accusative',
          '直接宾语与第四格冠词',
          '区分主语和宾语，掌握阳性的形式变化',
          1,
          14,
        ],
      ],
      A2: [
        [
          'noun-dative',
          '第三格冠词与接受者',
          '表达给谁、和谁，区分第三格和第四格',
          1,
          14,
        ],
        [
          'noun-dative-plural',
          '复数第三格名词',
          '掌握常见的词尾 -n 及无需再加的情况',
          1,
        ],
      ],
      B1: [
        [
          'noun-weak',
          '阳性弱变化名词',
          '辨认主格以外的 -n / -en，并在短句中选形',
          2,
        ],
        [
          'noun-genitive',
          '第二格名词短语',
          '用常见第二格短语表达所属或关联',
          1,
          3,
        ],
      ],
    },
  },
  {
    id: 'verbs',
    title: '动词与变位',
    levels: {
      A1: [
        ['present-conjugation', '动词现在时变位', '按人称使用规则词尾', 6],
        [
          'present-irregular',
          'sein、haben 与常见词干变化',
          '介绍状态、所有关系和日常行动',
          6,
        ],
        [
          'separable-verbs',
          '常用可分动词',
          '在主句中正确放置变位部分和前缀',
          7,
        ],
        [
          'modal-basics',
          '情态动词的基本用法',
          '表达能力、义务或意愿，保留句末原形',
          18,
        ],
      ],
      A2: [
        [
          'verb-reflexive',
          '常用反身动词',
          '选对反身代词并放入日常活动句',
          10,
          22,
        ],
        [
          'verb-object-case',
          '常用动词与宾语格',
          '比较帮助、看见和赠送等动词的宾语类型',
          14,
        ],
        [
          'inseparable-verbs',
          '不可分前缀',
          '辨认常见前缀，连接现在时和分词规则',
          8,
          9,
        ],
      ],
      B1: [
        ['verb-preposition', '动词的固定介词搭配', '按整个搭配记介词和格', 15],
        [
          'verb-infinitive',
          '带 zu 的不定式补语',
          '在合适的主语关系下使用补语结构',
          16,
        ],
      ],
      B2: [
        [
          'verb-noun-collocation',
          '常见名动词组合',
          '用中性或正式语体表达决定、影响与安排',
          62,
        ],
      ],
    },
  },
  {
    id: 'adjectives',
    title: '形容词及词尾变化',
    levels: {
      A1: [
        [
          'adjective-predicative',
          '表语形容词',
          '描述状态，辨认定语位置与表语位置',
          39,
        ],
      ],
      A2: [
        [
          'adjective-endings',
          '定语形容词词尾',
          '处理日常场景的少量定语词尾组合',
          39,
        ],
        [
          'adjective-comparison',
          '比较级和最高级',
          '比较两项或多项，使用 wie 和 als',
          31,
          40,
        ],
      ],
      B1: [
        [
          'adjective-paradigms',
          '三类定语词尾体系',
          '按冠词是否表明格性数推导常用词尾',
          39,
        ],
        [
          'adjective-case',
          '形容词作表语时的格补足语',
          '理解并使用少数高频形容词搭配',
          43,
          44,
        ],
      ],
      B2: [
        [
          'adjective-nominalized',
          '名词化的形容词与分词',
          '在说明文字中辨认名词化和相应屈折',
          41,
        ],
      ],
    },
  },
  {
    id: 'pronouns',
    title: '代词',
    levels: {
      A1: [
        [
          'pronoun-subject',
          '主格人称代词与敬称',
          '用人称代词回指人物，区分 sie 与 Sie',
          4,
        ],
        [
          'pronoun-accusative',
          '第四格人称代词',
          '用 mich、dich、ihn 等替代直接宾语',
          4,
        ],
        [
          'possessive',
          '物主限定词',
          '说明归属，选择 mein、dein、sein 等词干',
          5,
        ],
      ],
      A2: [
        [
          'pronoun-dative',
          '第三格人称代词',
          '在赠送和交流句中使用 mir、dir 等',
          4,
          14,
        ],
        [
          'pronoun-demonstrative',
          '常用指示代词和限定词',
          '在已知对象中指明这个或这一类',
          36,
        ],
        [
          'pronoun-indefinite',
          'man、jemand 和 niemand',
          '泛指人、表示有人或无人',
          37,
        ],
      ],
      B1: [
        [
          'relative-nom-acc',
          '关系代词的主格与第四格',
          '根据关系从句内的角色选择关系代词',
          35,
        ],
        [
          'relative-dat',
          '关系代词的第三格',
          '按从句动词所要求的格建立关系从句',
          35,
        ],
        [
          'pronoun-da-wo',
          '介词副词 da-/wo-',
          '用 daran、worauf 等指代事物或提问',
          15,
          44,
        ],
      ],
      B2: [
        [
          'relative-prep-genitive',
          '介词关系从句与 dessen/deren',
          '看懂复杂名词短语中的指代和所属',
          35,
        ],
      ],
    },
  },
  {
    id: 'prepositions',
    title: '介词与格',
    levels: {
      A1: [
        [
          'preposition-time',
          '日常时间介词',
          '在约定中区分 am、um、im 和常用时间表达',
          58,
          59,
          60,
        ],
        [
          'preposition-place',
          '常用地点和方向搭配',
          '问路时使用 zu、nach、bei 和入门地点搭配',
          59,
          60,
        ],
        [
          'preposition-acc',
          '常用第四格介词',
          '用 für、ohne、durch 表达用途、缺省和路径',
          58,
        ],
      ],
      A2: [
        [
          'preposition-dat',
          '常用第三格介词',
          '用 mit、aus、von、bei 描述方式、来源与位置',
          59,
        ],
        [
          'two-way-prepositions',
          '双向介词的地点与方向',
          '区分位置与目的地，按 wo / wohin 选格',
          60,
        ],
      ],
      B1: [
        [
          'preposition-duration',
          '持续时间与起点搭配',
          '区分 seit、vor、ab 及相应的时间参照',
          58,
          59,
        ],
        [
          'preposition-genitive',
          '常用第二格介词',
          '理解 wegen、trotz 和 während 后的标准书面用法',
          61,
        ],
      ],
      B2: [
        [
          'preposition-register',
          '书面介词及语体选择',
          '在消息和说明文中辨别 aufgrund、hinsichtlich 等选择',
          61,
        ],
      ],
    },
  },
  {
    id: 'tenses',
    title: '时态',
    levels: {
      A1: [
        [
          'present-time-reference',
          '现在时的时间参照',
          '借时间词表达习惯、当前或已安排的将来',
          63,
        ],
      ],
      A2: [
        [
          'perfect-auxiliary',
          '现在完成时的助动词',
          '用 haben 或 sein 讲述已发生事件',
          12,
          63,
        ],
        [
          'perfect-participle',
          '第二分词的常见构成',
          '区分规则、可分和不可分动词的分词',
          6,
          7,
          8,
          12,
        ],
        [
          'past-high-frequency',
          'sein、haben 和情态动词的过去时',
          '用 war、hatte、konnte 等交代过去的状态',
          6,
          18,
          63,
        ],
      ],
      B1: [
        [
          'past-narrative',
          '叙事中的过去时与完成时',
          '按叙述场景选择适合的常用过去表达',
          6,
          63,
        ],
        [
          'past-perfect',
          '过去完成时和先后事件',
          '在过去叙述中标出先发生的动作',
          26,
          63,
        ],
        [
          'future-one',
          '第一将来时的计划与判断',
          '辨认 werden 加原形的将来和推测用法',
          21,
        ],
      ],
      B2: [
        [
          'future-two',
          '第二将来时表达推断',
          '在语境中识别对过去事件的推测',
          21,
        ],
      ],
    },
  },
  {
    id: 'sentences',
    title: '句子与语序',
    levels: {
      A1: [
        [
          'main-clause-v2',
          '陈述句第二位与句首变化',
          '时间或地点提前时仍把变位动词放在第二个成分',
          22,
        ],
        [
          'direct-questions',
          '是非问句与疑问词问句',
          '分别构造动词居首和疑问词居首的问题',
          17,
        ],
        [
          'sentence-negation',
          'nicht 的常见位置',
          '区分否定一个成分与否定整句',
          3,
          22,
        ],
        [
          'sentence-bracket',
          '主句的动词框架',
          '把情态原形或可分前缀放到句末',
          7,
          18,
          22,
        ],
      ],
      A2: [
        [
          'coordinators',
          '常用并列连词',
          '用 und、aber、denn 连接主句而保留其语序',
          23,
        ],
        [
          'subordinate-basics',
          'weil、dass 与从句末位',
          '交代理由或转述内容时把变位动词放到从句末',
          16,
          25,
          27,
        ],
      ],
      B1: [
        [
          'subordinate-time',
          'als、wenn、bevor 的时间从句',
          '区分过去单次、重复和先后时间关系',
          26,
        ],
        [
          'subordinate-condition-concession',
          '条件与让步从句',
          '使用 wenn、falls、obwohl 表达条件和反差',
          28,
          30,
        ],
        [
          'indirect-questions',
          '间接疑问句',
          '在礼貌询问中正确使用 ob、疑问词和从句语序',
          34,
        ],
        [
          'object-order',
          '主句宾语的常见次序',
          '比较代词和名词对象共同出现时的默认语序',
          22,
        ],
      ],
      B2: [
        [
          'paired-comparison',
          'je … desto … 关联结构',
          '用成对比较说明随变化而变化的关系',
          31,
        ],
        [
          'subordinate-method-result',
          '方式与结果从句',
          '区分 indem 和 sodass 对语意及语序的要求',
          29,
          31,
        ],
      ],
    },
  },
  {
    id: 'advanced',
    title: '进阶语法',
    levels: {
      A2: [
        [
          'polite-request',
          '礼貌请求的固定表达',
          '把 könnte 和 würde 作为常用交际句式使用',
          53,
          54,
        ],
      ],
      B1: [
        [
          'passive-process',
          '过程被动的基本结构',
          '在流程描述中转移焦点到动作或受事',
          19,
        ],
        [
          'conditional-second',
          '第二虚拟式的假设用法',
          '用 wäre、hätte 或 würde 描述假设与建议',
          53,
          54,
        ],
        [
          'infinitive-purpose',
          'um … zu 与 damit',
          '按主语关系选择两种目的表达',
          32,
          33,
        ],
      ],
      B2: [
        [
          'passive-modal',
          '带情态动词的过程被动',
          '区分义务与许可，把分词和 werden 放到正确位置',
          19,
        ],
        [
          'passive-state',
          '状态被动与过程被动对照',
          '按事件或结果焦点区分 sein 与 werden',
          19,
          45,
        ],
        [
          'reported-speech',
          '第一虚拟式与间接引语',
          '辨认书面转述的来源及第一虚拟式的功能',
          55,
          56,
        ],
        [
          'participle-attributes',
          '分词定语与从句互换',
          '拆解较长定语，识别其主动或被动含义',
          46,
          47,
        ],
      ],
    },
  },
] as const satisfies readonly Module[]

export const curriculumLevels = ['A1', 'A2', 'B1', 'B2'] as const

export const curriculumPoints = grammarCurriculum.flatMap(({ id, levels }) =>
  curriculumLevels.flatMap((level) =>
    ((levels as Module['levels'])[level] ?? []).map(
      ([key, title, goal, ...chapters]) => ({
        id: key,
        moduleId: id,
        level,
        title,
        goal,
        chapters,
      }),
    ),
  ),
)

// V3-04 的历史估算。后续题量按编写规范中的复杂度确定。
export const levelPlan = {
  A1: { questions: [8, 10] },
  A2: { questions: [8, 10] },
  B1: { questions: [10, 12] },
  B2: { questions: [10, 14] },
} satisfies Record<StudyLevel, { questions: [number, number] }>
