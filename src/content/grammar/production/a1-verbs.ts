import { unit } from './unit'

export default [
  unit(
    'present-irregular',
    [
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=1',
      'https://grammis.ids-mannheim.de/progr%40mm/4070',
    ],
    {
      start:
        '报名时会说你是谁、有没有时间、日常怎样出行。sein（是、处于）和 haben（有）特别常用，但不能照着 lernen 的词尾机械拼。另一些动词只在部分人称换词干，例如 lesen 的 liest。',
      rule: 'sein 和 haben 按整组记。lesen 一类现在时词干变化常集中在 du 和 er／sie／es 的单数。人称词尾仍有作用，不能从 du liest 得出 wir liest。词典中同一个字母相同，也不能据此判断所有动词都变音。',
      chart: [
        '三组现在时',
        ['主语', 'sein', 'haben', 'lesen'],
        [
          ['ich', 'bin', 'habe', 'lese'],
          ['du', 'bist', 'hast', 'liest'],
          ['er / sie / es', 'ist', 'hat', 'liest'],
          ['wir', 'sind', 'haben', 'lesen'],
          ['ihr', 'seid', 'habt', 'lest'],
          ['sie / Sie', 'sind', 'haben', 'lesen'],
        ],
      ],
      method:
        '先找主语，对人名可先换成相应代词。看到 sein 或 haben 直接查人称行。其他动词若已学会元音变化，只在需要的两个人称换词干，再加正确词尾。lesen 的副词位置不影响主语和形式。',
      examples: [
        [
          'Ich bin neu hier. Habt ihr heute Zeit?',
          '我是新来的。你们今天有空吗？',
          'ich 对应 bin。',
          '问一群熟人用 ihr，haben 对应 habt。一般问句把 Habt 放句首。',
        ],
        [
          'Mara liest den Plan, aber wir lesen die Nachricht.',
          '玛拉读计划，但我们读消息。',
          'Mara 是第三人称单数，lesen 变成 liest。',
          'wir 是复数，保留 lesen。',
        ],
        [
          'Fährst du heute? Nein, wir fahren morgen.',
          '你今天去吗？不，我们明天去。',
          'fahren 的 du 形式是 fährst。',
          '复数 wir 用 fahren，时间词不是选择词干的条件。',
        ],
      ],
      pitfalls:
        'ihr seid 最后是 d。seit 则是另一个词，常译作「自从」。礼貌 Sie 即使只对一位也用 Sie sind、Sie haben。看见 Sie 位于句首，先判断是敬称、她，还是他们。fahren 换 ä，sagen 不换。',
      recap:
        'sein、haben 直接按人称查。其他有变化的动词先判断是不是 du 或第三人称单数，再决定换词干。',
    },
    [
      [
        'c01',
        '您是新来的吗？用敬称。___ Sie neu hier?',
        'Sind',
        'Bist',
        'Ist',
        '敬称 Sie 配 sind，疑问句句首大写。',
      ],
      [
        'c02',
        '选择你们有。',
        'ihr habt',
        'ihr haben',
        'ihr hat',
        'ihr 的 haben 形式是 habt。',
      ],
      [
        'c03',
        '哪一句表示「他读报」？',
        'Er liest die Zeitung.',
        'Er lest die Zeitung.',
        'Er lesen die Zeitung.',
        '第三人称单数用 liest。',
      ],
      ['f04', 'Ich ___ noch müde.（sein）', 'bin', 'ich 对应 bin。'],
      ['f05', 'Du ___ heute frei.（sein）', 'bist', 'du 对应 bist。'],
      [
        'f06',
        'Ihr ___ schon im Bus.（sein）',
        'seid',
        'ihr 的 sein 形式写 seid。',
      ],
      [
        'f07',
        'Das Kind ___ einen Ball.（haben）',
        'hat',
        'Das Kind 是第三人称单数，用 hat。',
      ],
      [
        'f08',
        'Du ___ doch eine Minute.（haben）',
        'hast',
        'du 的 haben 形式为 hast。',
      ],
      [
        'f09',
        'Am Freitag ___ Lea nach Köln.（fahren）',
        'fährt',
        'Lea 是单数，相当于 sie，词干换成 fähr-。',
      ],
      [
        'f10',
        'Und ihr? Wann ___ ihr nach Köln?（fahren）',
        'fahrt',
        'ihr 用原词干 fahr-，词尾 -t。',
      ],
      [
        'f11',
        'Paul ___ mit seiner Schwester.（sprechen）',
        'spricht',
        'Paul 是单数，sprechen 的 e 变 i，再用 -t。',
      ],
      [
        'f12',
        'Wir ___ gleich mit der Ärztin.（sprechen）',
        'sprechen',
        'wir 的形式保留 sprech- 和 -en。',
      ],
      [
        'c13',
        '哪一项是正确的日程回复？',
        'Wir haben morgen Zeit.',
        'Wir hat morgen Zeit.',
        'Wir habt morgen Zeit.',
        '主语 wir，使用 haben。',
      ],
      [
        'o14',
        '以 Morgen 开头排成「我们明天在家」，地点放句末。',
        ['morgen', 'sind', 'wir', 'zu Hause.'],
        'Morgen 占第一位，wir 的 sein 形式 sind 放第二位。',
      ],
    ],
  ),
  unit(
    'separable-verbs',
    [
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=3',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        '同样是 gehen，ausgehen 可以说出门消遣，weggehen 是离开。德语用前缀改变动词意思，其中有些前缀在普通主句会跑到结束处。听到 Ich rufe dich … 时，句尾的 an 才把动作确定为打电话。',
      rule: '把词典里的 anrufen、aufstehen 等记成一个词。独立的陈述主句用现在时时，变位的部分占第二个句子成分，可分前缀通常在右侧。是非问句的变位部分在第一位。与情态动词同用时，可分动词整词以原形放到后面。',
      chart: [
        '同一个动词如何摆放',
        ['场景', '变位部分', '末端'],
        [
          ['陈述句', 'Ich stehe um sieben', 'auf.'],
          ['是非问句', 'Stehst du um sieben', 'auf?'],
          ['带情态动词', 'Ich muss um sieben', 'aufstehen.'],
        ],
      ],
      method:
        '先从词典确认是不是可分动词，重音常能提供线索但不作为唯一判断。再找本句哪个动词负责变位。只有可分动词自己负责独立主句的变位时，才按本课拆前缀。变位时只改相应的词干部分，前缀不随人称变。',
      examples: [
        [
          'Am Samstag kauft Yun für die Woche ein.',
          '小云周六买一周所需的东西。',
          '词典里的 einkaufen 负责变位，Yun 是第三人称单数，kaufen 变 kauft。',
          'Am Samstag 是完整时间成分，kauft 接在它后，ein 在右侧。',
        ],
        [
          'Rufst du mich nach der Arbeit an?',
          '你下班后给我打电话吗？',
          '是非问句先放 rufst。',
          '词典形式 anrufen 的 an 在末端，du 是主语。',
        ],
        [
          'Heute kann ich meine Nachbarin anrufen.',
          '今天我可以给我的邻居打电话。',
          '变位的是 kann。',
          'anrufen 整体保留原形，不能写 kann … rufen an。',
        ],
      ],
      pitfalls:
        '稍后学到 weil 一类从句时，经常看到 weil ich anrufe，变位动词移到从句末并重新写在一起。不可分动词如 besuchen 从来不写成 suche … be。遇到会因重音或意思变化的同形动词时，本课先查词条。',
      recap:
        '看词条有没有可分标记，再找本句负责变位的动词。自己变位时拆，跟情态动词用整词原形。',
    },
    [
      [
        'c01',
        '「我七点起床」，按普通主句。',
        'Ich stehe um sieben auf.',
        'Ich aufstehe um sieben.',
        'Ich stehe um sieben aufstehen.',
        '普通句中 stehe 在前，末端用 auf。',
      ],
      [
        'c02',
        '哪一句使用了情态动词和正确原形？',
        'Wir können heute einkaufen.',
        'Wir können heute kaufen ein.',
        'Wir einkaufen können heute.',
        'können 负责变位，einkaufen 保持原形。',
      ],
      [
        'c03',
        'Ich besuche Mia. 该拆 be 吗？',
        '不拆，besuchen 不可分',
        '拆为 suche … be',
        '拆为 suche … an',
        'be- 通常是不分开的前缀。',
      ],
      [
        'f04',
        'Nora macht das Fenster ___.（zumachen，关上）',
        'zu',
        'zumachen 自身变位时把 zu 放到右侧。',
      ],
      [
        'f05',
        'Der Bus fährt um neun ___.（abfahren）',
        'ab',
        'abfahren 拆为 fährt … ab。',
      ],
      [
        'f06',
        'Wann ___ dein Zug an?（ankommen）',
        'kommt',
        '主语 dein Zug 是单数，kommen 变 kommt。',
      ],
      [
        'f07',
        'Ich hole dich am Rathaus ___.（abholen）',
        'ab',
        'holen 负责变位，ab 是可分前缀。',
      ],
      [
        'f08',
        'Samira will dich später ___.（zurückrufen）',
        'zurückrufen',
        'will 已经变位，zurückrufen 用整词原形。',
      ],
      [
        'f09',
        'Heute ___ wir das Licht aus.（ausmachen）',
        'machen',
        '主语 wir，用 machen；aus 已给。',
      ],
      [
        'f10',
        '___ ihr morgen mit?（mitkommen；写句首动词）',
        'Kommt',
        '是非问句用 ihr 对应的 Kommt 打头。',
      ],
      [
        'c11',
        '哪一句是以 weil 开头的正确片段？',
        'weil sie morgen anruft',
        'weil sie morgen ruft an',
        'weil sie an ruft morgen',
        'weil 从句动词在末，可分前缀和变位部分一起写。',
      ],
      [
        'o12',
        '以 Heute 开头排成「今天我八点起床」，时间短语放在 ich 之后。',
        ['heute', 'stehe', 'ich', 'um acht', 'auf.'],
        'stehe 占第二个成分，auf 在右侧。',
      ],
      [
        'o13',
        '排一般问句「你们明天来接我吗？」用 ihr，把 mich 放在 morgen 前。',
        ['holt', 'ihr', 'mich', 'morgen', 'ab?'],
        '一般问句变位动词 Holt 在首位，ab 在右侧。',
      ],
    ],
  ),
  unit(
    'modal-basics',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=4',
    ],
    {
      start:
        '想说「会游泳」「必须学习」或「可以在这里停车」，都在给一个动作加条件。德语通常用两个动词，一项说明能力、许可、必要或意愿，另一项说要做的动作。',
      rule: '情态动词按主语变形，普通陈述主句中占第二个成分，后面的实义动词保留原形并常放句末，不加 zu。ich 与第三人称单数形式经常一样。六个常用动词在句子里表示的关系不同。',
      chart: [
        '从意思选情态动词',
        ['说明', '原形', 'ich / du / er'],
        [
          ['能力或可能', 'können', 'kann / kannst / kann'],
          ['许可', 'dürfen', 'darf / darfst / darf'],
          ['必要性', 'müssen', 'muss / musst / muss'],
          ['他人建议或要求', 'sollen', 'soll / sollst / soll'],
          ['意愿', 'wollen', 'will / willst / will'],
          ['喜好', 'mögen', 'mag / magst / mag'],
        ],
      ],
      method:
        '先读场景里的限制词。看墙上的许可通常选 dürfen，自身能力选 können，客观必要选 müssen。再找主语查人称。wir、sie、Sie 常用原形样子的词，ihr 例如 könnt、müsst。最后找真正的动作，保留原形。如果说礼貌想要，可以用 möchte，初学先把它当固定形式。',
      examples: [
        [
          'Ich kann schnell schwimmen, aber hier darf ich nicht schwimmen.',
          '我会游得很快，但这里我不能游泳。',
          '会游是能力，用 kann。',
          '此地不准是禁止，用 darf ich nicht。两处 schwimmen 都没变位。',
        ],
        [
          'Morgen muss Ada früh aufstehen.',
          '阿达明天必须早起。',
          'muss 按 Ada 变位，Morgen 作为一个时间成分占句首。',
          '可分动词 aufstehen 在框架末端整体使用。',
        ],
        [
          'Der Arzt sagt, ich soll mehr Wasser trinken.',
          '医生说我应该多喝水。',
          '从医生来的要求用 soll。',
          'trinken 是动作，用原形。',
        ],
      ],
      pitfalls:
        'nicht müssen 表示没必要，nicht dürfen 表示不许。Ich muss heute nicht arbeiten. 仍可能自愿工作。Ich darf hier nicht arbeiten. 则表示禁止。日常的 Ich mag Tee. 是喜好，可只跟名词。点餐 Ich möchte einen Tee. 语气更适合表示当下想要。',
      recap: '先按意思选情态词，再随主语变位，最后把原形动作放到框架的另一端。',
    },
    [
      [
        'c01',
        '表示「会骑车」的能力，用哪项？',
        'kann',
        'darf',
        'soll',
        '能力首先用 können，ich 形式 kann。',
      ],
      [
        'c02',
        '规定不许在此拍照。Man ___ hier nicht fotografieren.',
        'darf',
        'muss',
        'will',
        'nicht dürfen 是不允许。',
      ],
      [
        'c03',
        '「今天没必要等」语义对应哪一项？',
        'Du musst heute nicht warten.',
        'Du darfst heute nicht warten.',
        'Du sollst heute nicht warten.',
        'nicht müssen 表示没有必要。',
      ],
      [
        'f04',
        'Ich ___ morgen sehr früh aufstehen.（müssen）',
        'muss',
        'ich 对应 muss，不加 -e。',
      ],
      [
        'f05',
        'Du ___ doch gut zeichnen.（können）',
        'kannst',
        'du 用 kannst。',
      ],
      [
        'f06',
        'Ihr ___ bitte im Flur warten.（sollen）',
        'sollt',
        'ihr 用 sollt。',
      ],
      [
        'f07',
        '___ Sie hier parken?（dürfen，按敬称写成句首）',
        'Dürfen',
        '敬称 Sie 配 dürfen，一般问句在句首大写。',
      ],
      [
        'f08',
        'Wir ___ heute zusammen kochen.（wollen）',
        'wollen',
        'wir 用 wollen，不用 will。',
      ],
      [
        'f09',
        'Mia kann schon sehr gut ___.（lesen）',
        'lesen',
        '主句 kann 已变位，lesen 保留原形。',
      ],
      [
        'f10',
        'Ich muss dich später ___.（anrufen）',
        'anrufen',
        '与 muss 同用时整词原形放后。',
      ],
      [
        'f11',
        'Ich ___ bitte ein Glas Wasser.（表示礼貌点单，用 möchten 的 ich 形式）',
        'möchte',
        'möchte 表当下礼貌愿望。',
      ],
      [
        'f12',
        'Lina ___ keinen schwarzen Kaffee.（mögen，喜好）',
        'mag',
        '第三人称单数用 mag，后面可以直接放名词。',
      ],
      [
        'c13',
        '护士嘱咐病人多休息。Ich ___ mich ausruhen, sagt die Pflegekraft.',
        'soll',
        'darf',
        'kann',
        '这里转述别人给的要求，用 sollen。',
      ],
      [
        'o14',
        '以 Heute 开头排成「今天你们可以在这里玩」，地点紧接主语。',
        ['heute', 'dürft', 'ihr', 'hier', 'spielen.'],
        '允许用 dürfen，ihr 变为 dürft，动作原形放末。',
      ],
    ],
  ),
]
