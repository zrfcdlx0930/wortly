import { unit } from './unit'

export default [
  unit(
    'coordinators',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        'Ich bleibe zu Hause, denn es regnet. 可以把决定和理由连在一起。你已经会把变位动词放在主句第二位。并列连词把地位相同的句子拼在一起，两边仍各自保持主句的组织方式。',
      rule: 'und 表增补，oder 表选择，aber 表反差，denn 表理由，sondern 用来纠正前面否定过的信息。这些词位在第二个主句的成分计数之外。若连词后先写时间词，该时间词是首位，变位动词仍下一位。',
      chart: [
        '意义和第二句首位',
        ['连词', '关系', '连词后示例'],
        [
          ['und', '增补', 'und morgen arbeitet sie.'],
          ['oder', '选择', 'oder wir gehen zu Fuß.'],
          ['aber', '反差', 'aber heute kommt er nicht.'],
          ['denn', '理由', 'denn die Bahn fährt nicht.'],
          ['sondern', '否定后的替换', 'sondern wir warten hier.'],
        ],
      ],
      method:
        '先确定两段之间的信息关系。写出两个独立短句，把连词放在中间。检查第二句不把连词算作位置一。aber、denn、sondern 前一般有逗号。und、oder 并列句通常不必用逗号，完整主句较长时可用逗号澄清。共享主语时，有些并列句可省去重复成分。',
      examples: [
        [
          'Ich will fahren, aber der Bus kommt nicht.',
          '我想走，但公交车没来。',
          'aber 表意图和事实的反差。',
          '第二句 der Bus 首位，kommt 第二。',
        ],
        [
          'Ich nehme keinen Tee, sondern ich bestelle Wasser.',
          '我不要茶，我点水。',
          '前句是否定，后句提供替代，故选 sondern。',
          '两边都是主句，bestelle 在其主语后。',
        ],
        [
          'Heute fahre ich in die Stadt und morgen arbeite ich zu Hause.',
          '今天我进城，明天我在家工作。',
          'und 只负责连接。',
          'morgen 在第二句独占首位，arbeite 紧随。',
        ],
      ],
      pitfalls:
        'denn 和 weil 都可说明原因，但 denn 后接主句语序，weil 的标准从句变位动词在末尾。deshalb 是副词，自己可占首位，后面紧接变位动词。因此 denn es regnet 与 deshalb bleibe ich 都自然。',
      recap: '先选连接意义，再检查第二段保留独立主句的动词位置。',
    },
    [
      [
        'c01',
        '补充原因且后接主句：Wir warten, ___ der Bus kommt gleich.',
        'denn',
        'weil',
        'obwohl',
        '理由后仍用 der Bus kommt 的主句语序，选 denn。',
      ],
      [
        'c02',
        '「不是今天而是明天」。Nicht heute, ___ morgen.',
        'sondern',
        'denn',
        'oder',
        '否定后的替代用 sondern。',
      ],
      [
        'c03',
        '哪项只表达备选方案？',
        'Wir gehen zu Fuß oder wir nehmen den Bus.',
        'Wir gehen zu Fuß, denn der Bus ist weg.',
        'Wir gehen zu Fuß, aber es regnet.',
        'oder 提供两个选择。',
      ],
      [
        'f04',
        'Der Kurs ist schwer, ___ die Lehrerin erklärt alles gut.（反差）',
        'aber',
        '不是原因，表达转折。',
      ],
      [
        'f05',
        'Ich hole Wasser ___ Ben bringt die Gläser.（增补）',
        'und',
        '两件事并列补充，用 und。',
      ],
      [
        'f06',
        'Wir gehen nicht ins Kino, ___ wir bleiben hier.（纠正前项）',
        'sondern',
        '否定之后替换，用 sondern。',
      ],
      [
        'f07',
        'Ich muss gehen, ___ die Schule schließt.（理由，后接主句）',
        'denn',
        '理由关系，denn 后主句语序。',
      ],
      [
        'f08',
        'Heute bleibe ich hier, aber morgen ___ ich nach Hause.（fahren）',
        'fahre',
        'morgen 占首成分，fahre 在第二位。',
      ],
      [
        'c09',
        '哪个词自己可以充当第二句的首成分？',
        'deshalb',
        'denn',
        'und',
        'deshalb 是副词，可占第一位。',
      ],
      [
        'c10',
        '哪句标准语序正确？',
        'Ich warte, denn gleich kommt Lea.',
        'Ich warte, denn gleich Lea kommt.',
        'Ich warte, denn kommt gleich Lea.（陈述）',
        'denn 之后 gleich 第一、kommt 第二。',
      ],
      [
        'f11',
        'Willst du zu Fuß gehen ___ nimmst du den Bus?（两种选择）',
        'oder',
        '给出两个备选关系。',
      ],
      [
        'o12',
        '以 Wir 开头，排「我们留下，因为明天课很早开始」。让 morgen 作为第二句第一个成分。',
        ['wir', 'bleiben,', 'denn', 'morgen', 'beginnt', 'der Kurs', 'früh.'],
        'denn 不占位，所以 beginnt 紧接 morgen。',
      ],
    ],
  ),
  unit(
    'subordinate-basics',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf#page=1',
    ],
    {
      start:
        '为什么不出门，或者她说了什么，都可以在主句后加一小句。weil 引出原因，dass 引出说、想、知道的内容。这个附加小句称从句，最清晰的书面信号是逗号和末端的变位动词。',
      rule: 'weil／dass 通常放在从句开头，从句的变位动词放末尾。完成时的助动词通常排在第二分词之后，可分前缀与变位动词一起写。整个原因从句放到句首时，它算主句的第一个成分，逗号后马上放主句变位动词。',
      chart: [
        '两个入口的功能',
        ['任务', '从句例', '末端'],
        [
          ['给理由', 'weil der Zug spät kommt', 'kommt'],
          ['报告内容', 'dass sie früher losfährt', 'losfährt'],
          ['完成时原因', 'weil der Bus gewartet hat', 'gewartet hat'],
          [
            '从句在前',
            'Weil der Weg nass ist, fahren wir langsam.',
            '从句 ist，主句 fahren',
          ],
        ],
      ],
      method:
        '先选择理由还是内容，写好逗号和连词。找从句主语，按人称把动词变对，再把变位动词放末尾。若整个从句提前，主句开头不要再写主语在动词前。检查 das 和 dass：能独立代替某事或在名词前的可能是 das。',
      examples: [
        [
          'Wir nehmen die Bahn, weil es heute regnet.',
          '我们乘火车，因为今天下雨。',
          'weil 说明乘车原因。',
          'es 是从句主语，regnet 在末尾。',
        ],
        [
          'Mara sagt, dass sie früh aufsteht.',
          '玛拉说她起得早。',
          'dass 引述说话内容。',
          'aufstehen 在从句末和变位部分一起写为 aufsteht。',
        ],
        [
          'Weil das Café geschlossen hat, warten wir draußen.',
          '因为咖啡馆已打烊，我们在外面等。',
          'weil 从句里的完成时变位部分 hat 在末。',
          '整段原因第一位，主句 warten 紧跟逗号。',
        ],
      ],
      pitfalls:
        '口语可能听到 weil 后用主句语序，本课练标准书面从句。dass 不等于因为。denn 后仍是主句。后续会遇到双不定式等句群例外，不能用那类结构改判本课普通句。',
      recap: '按原因或内容选连词，检查独立主语、逗号、从句末尾与主句第二位。',
    },
    [
      [
        'c01',
        '结合缺席原因。Mia bleibt daheim, ___ sie krank ist.',
        'weil',
        'dass',
        'und',
        'krank ist 是不出门的原因。',
      ],
      [
        'c02',
        '报告他迟到这个内容。Ich weiß, ___ er später kommt.',
        'dass',
        'weil',
        'denn',
        'dass 给出知道的内容。',
      ],
      [
        'c03',
        '哪段标准从句语序正确？',
        'weil der Bus heute ausfällt',
        'weil der Bus fällt heute aus',
        'weil ausfällt der Bus heute',
        '可分动词在末端连写。',
      ],
      [
        'f04',
        'Ich sehe, ___ es draußen dunkel wird.（看到的内容）',
        'dass',
        '内容从句用 dass。',
      ],
      [
        'f05',
        'Er bleibt zu Hause, ___ er Kopfschmerzen hat.（原因）',
        'weil',
        '理由由 weil 引出。',
      ],
      [
        'f06',
        'Ich glaube, dass der Kurs um neun ___.（anfangen）',
        'anfängt',
        '词干变音，前缀与变位形末置。',
      ],
      [
        'f07',
        'Das Konzert beginnt nicht, weil ein Kabel kaputt ___.（sein）',
        'ist',
        '从句主语 Kabel 单数，ist 在末。',
      ],
      [
        'f08',
        'Wir können nicht starten, weil Nora den Schlüssel vergessen ___.（现在完成时）',
        'hat',
        '分词 vergessen 后用变位助动词 hat。',
      ],
      [
        'f09',
        'Weil der Zug nicht fährt, ___ wir zu Hause.（bleiben）',
        'bleiben',
        '整个从句第一位，主句变位紧接逗号。',
      ],
      [
        'c10',
        '在哪一句中 das 不是从属连词？',
        'Das weiß ich.',
        'Ich hoffe, dass er kommt.',
        'Sie sagen, dass es regnet.',
        '句首 Das 独立指已经知道的事情。',
      ],
      [
        'c11',
        '哪句的主从句位置均正确？',
        'Weil es schneit, fährt der Bus langsam.',
        'Weil es schneit, der Bus fährt langsam.',
        'Weil schneit es, fährt der Bus langsam.',
        '从句全体作首位，主句 fährt 接逗号。',
      ],
      [
        'f12',
        'Tom hofft, dass Mia morgen mitkommen ___.（können，现在时）',
        'kann',
        '动作原形之后才放变位的 kann。',
      ],
      [
        'o13',
        '以 Ich 开头排「我会等，因为车晚点了」。把原因从句放最后。',
        ['ich', 'warte,', 'weil', 'der Zug', 'Verspätung', 'hat.'],
        'weil 后是主语和宾语，变位形 hat 末位。',
      ],
      [
        'o14',
        '以 Weil 开头排「因为很冷，我们待在家里」，地点放主语后。',
        ['weil', 'es', 'kalt', 'ist,', 'bleiben', 'wir', 'zu Hause.'],
        '从句 ist 在末，主句因前置从句变位立即出现。',
      ],
    ],
  ),
  unit(
    'polite-request',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/vggf/2233',
    ],
    {
      start:
        '向陌生人借一支笔、请同事把窗打开时，直接命令通常太强。Könnten Sie …? 或 Würdest du …? 把要做的事说成询问，给对方留出回应的余地。',
      rule: '把 könnte／würde 看作常用的第二虚拟式礼貌表达。它们在一般问句移到最前面，按对方的人称变化。动作词仍保持原形在后面。du 用 könntest／würdest，您或各位正式称呼用 könnten／würden Sie。',
      chart: [
        '两种称呼的请求框架',
        ['对谁', '问能否', '问是否愿意'],
        [
          ['一位熟人', 'Könntest du …?', 'Würdest du …?'],
          ['几位熟人', 'Könntet ihr …?', 'Würdet ihr …?'],
          ['正式称呼', 'Könnten Sie …?', 'Würden Sie …?'],
        ],
      ],
      method:
        '先决定称呼。询问能力或可行性用 könnte，突出愿不愿帮忙可用 würde。这两类在真实请求里常都可用，题里若要求唯一形式，会给出指定词或明确形式。把变位词摆句首，主语紧随，动作原形留后。',
      examples: [
        [
          'Könnten Sie mir bitte den Weg zeigen?',
          '您能给我指一下路吗？',
          '对陌生人用 Sie，选择 könnten。',
          'zeigen 留在后端，bitte 让请求更自然。',
        ],
        [
          'Würdest du das Fenster kurz öffnen?',
          '你能把窗户打开一下吗？',
          '对象是熟人 du，所以用 würdest。',
          '本句请求的动作是 öffnen，放末尾。',
        ],
        [
          'Könntet ihr mir beim Tragen helfen?',
          '你们能帮我搬一下吗？',
          '听者是几位熟人，选 ihr 和 könntet。',
          'helfen 要求第三格 mir。',
        ],
      ],
      pitfalls:
        'konnte 是过去能做，könnte 在此作礼貌表达。不能同时写 würdest … zu öffnen 或把原形提前。正式 Sie 句中也大写。礼貌并不只靠一个动词，场合、语气和 bitte 同样有作用。',
      recap: '先定称呼，再选礼貌问句首的变位，原形动作放末端。',
    },
    [
      [
        'c01',
        '正式向陌生人礼貌询问，用 können 的第二虚拟式。',
        'Könnten Sie mir helfen?',
        'Konnten Sie mir helfen?（质问过去是否做到）',
        'Könntest Sie mir helfen?',
        '礼貌正式称呼用 Könnten Sie。',
      ],
      [
        'c02',
        '「几位熟人愿意帮忙吗」，用 würde 组句。',
        'Würdet ihr uns helfen?',
        'Würden ihr uns helfen?',
        'Würdest du uns helfen?',
        'ihr 对应 würdet。',
      ],
      [
        'c03',
        'Konntest du gestern kommen? 主要问什么？',
        '昨天是否能来',
        '委婉请现在来',
        '问身份',
        '无变音的 konntest 是过去时。',
      ],
      [
        'f04',
        '___ du kurz warten?（können，礼貌问一位朋友）',
        'Könntest',
        'du 对应 könntest，句首大写。',
      ],
      [
        'f05',
        '___ Sie die Tür öffnen?（würden，礼貌敬称）',
        'Würden',
        '礼貌形式 Würden Sie。',
      ],
      [
        'f06',
        '___ ihr mir die Karte zeigen?（können，礼貌问几位熟人）',
        'Könntet',
        'ihr 对应 könntet。',
      ],
      [
        'f07',
        'Würdest du das Licht bitte ___?（ausmachen）',
        'ausmachen',
        'würdest 已负责变位，动作保持原形。',
      ],
      [
        'f08',
        'Könnten ___ mich morgen anrufen?（正式的您）',
        'Sie',
        '敬称代词句中大写。',
      ],
      [
        'f09',
        'Könnten Sie ___ bitte helfen?（帮我）',
        'mir',
        'helfen 要第三格 mir。',
      ],
      [
        'f10',
        'Würdest du mir den Termin bitte ___?（bestätigen）',
        'bestätigen',
        '变位是 Würdest，动作原形收尾。',
      ],
      [
        'c11',
        '选准确的口语请求。',
        'Könnten Sie hier bitte warten?',
        'Könnten Sie zu warten?',
        'Sie könnte hier warten?（要求一般问句敬称）',
        '情态末端用原形 warten，不用 zu。',
      ],
      [
        'o12',
        '用 Würdest du 排成「你能稍候吗」，把 bitte 放在原形前。',
        ['würdest', 'du', 'bitte', 'warten?'],
        '第二虚拟式动词问句居首，warten 保持原形。',
      ],
    ],
  ),
]
