import { unit } from './unit'

export default [
  unit(
    'past-narrative',
    [
      'https://grammis.ids-mannheim.de/pdf/sgt/verzeichnis%20grammatischer%20fachausdruecke%2017-06-2019.pdf#page=22',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        '口头讲昨天的事常说 Ich bin nach Hause gegangen.。有的故事会写 Sie ging nach Hause.。两个句子都说过去。选择时要考虑叙事环境和动词习惯，不是简单地判断哪个更早。',
      rule: '完成时 Perfekt 由现在时的 haben/sein 和分词组成，口语叙事常用。过去时 Präteritum 把过去信息写进变位词，说明文、报道、故事常用。口语中 sein、haben、情态动词也常用过去时。',
      chart: [
        '同一事件的两种说法',
        ['事情', '口头常用', '书面叙事常用'],
        [
          ['工作', 'Ich habe gearbeitet.', 'Ich arbeitete.'],
          ['来访', 'Sie ist gekommen.', 'Sie kam.'],
          ['看到', 'Sie hat es gesehen.', 'Sie sah es.'],
          ['状态背景', 'Es war kalt.', 'Es war kalt.'],
        ],
      ],
      method:
        '先定交际目标：给同事复述、写短篇还是写纪实。口头叙述可用完成时推进事件，war/hatte 补背景。连续书面叙事可用过去时推进。再按动词规则选形式：弱变 -te，强变可能改变词干。若表示早于一个过去点，用过去完成时另行区分。',
      examples: [
        [
          'Wir sind losgegangen. Es war schon dunkel.',
          '我们出发了，那时已经天黑了。',
          '完成时报告已发生的出发。',
          'war 提供过去的环境。',
        ],
        [
          'Der Zug kam an, und die Gäste stiegen aus.',
          '火车到站，来客下车。',
          '书面叙事用两处过去时。',
          '可分动词 stieg … aus 在普通陈述仍拆开。',
        ],
        [
          'Lea schrieb eine Nachricht. Danach rief sie Sam an.',
          '莉娅写了消息，之后给山姆打了电话。',
          'schrieb 是 schreiben 的过去时。',
          '先后由 danach，不能只依据时态形式推断。',
        ],
      ],
      pitfalls:
        'Perfekt 不只能指最近，Präteritum 不只指久远。口语不同地区习惯有差异。题目要求某种表达时给出对话或书面叙事并指定形式，语境允许两种时不能只判一种错。',
      recap: '先看语体和叙事用途，再选具体词形；需要标明先后时补时间线索。',
    },
    [
      [
        'c01',
        '哪项是 „Sie kommt.“ 的现在完成时？',
        'Sie ist gekommen.',
        'Sie kam.',
        'Sie war gekommen.',
        '现在时助动词 ist 和分词 gekommen。',
      ],
      [
        'c02',
        '哪项是 „Tom liest.“ 的过去时？',
        'Tom las.',
        'Tom hat gelesen.',
        'Tom hatte gelesen.',
        'lesen 的过去时单数 las。',
      ],
      [
        'c03',
        '哪项是自然的书面叙事过去时连续动作？',
        'Sie öffnete das Fenster und sah hinaus.',
        'Sie hat das Fenster geöffnet und hinausgesehen.',
        'Sie öffnet das Fenster und sieht hinaus.',
        'öffnete 和 sah 均为过去时。',
      ],
      [
        'f04',
        'Im Roman ___ er den Brief.（schreiben，过去时）',
        'schrieb',
        'schreiben 强变化过去式 schrieb。',
      ],
      [
        'f05',
        'Gestern habe ich das Fahrrad ___.（reparieren，完成时）',
        'repariert',
        '-ieren 词不加 ge。',
      ],
      [
        'f06',
        'Der Vortrag ___ spät.（beginnen，书面叙事过去时）',
        'begann',
        'beginnen 过去式 begann。',
      ],
      [
        'f07',
        'Die Gäste sind gestern ___.（ankommen，完成时）',
        'angekommen',
        '位移用 sein，分词 angekommen。',
      ],
      [
        'f08',
        'Früher ___ wir einen langen Weg.（haben，过去时）',
        'hatten',
        'wir 的过去式 hatten。',
      ],
      [
        'f09',
        'Dann ___ Nora den Bus.（nehmen，书面过去式）',
        'nahm',
        'nehmen 变 nahm。',
      ],
      [
        'f10',
        'Wir ___ den Plan besprochen.（现在完成时）',
        'haben',
        'besprechen 有直接对象，wir 用 haben。',
      ],
      [
        'f11',
        'Das Kind ___ plötzlich ins Zimmer.（laufen，书面过去式）',
        'lief',
        'laufen 的过去式 lief。',
      ],
      [
        'f12',
        'Ich ___ damals nicht kommen.（können，过去式）',
        'konnte',
        '表示过去能否时用 konnte。',
      ],
      [
        'c13',
        '两个过去事件先后如何判断？',
        '用时间词和上下文，时态相同也可有明确先后',
        '完成时总比过去时早',
        '两个过去时必然同时',
        'danach 这样的时间词直接表达排序。',
      ],
      [
        'o14',
        '以 Danach 开头排书面句「之后她打开门」，用过去式且把对象放最后。',
        ['danach', 'öffnete', 'sie', 'die Tür.'],
        '书面过去叙述选 öffnete，时间语首位。',
      ],
    ],
  ),
  unit(
    'past-perfect',
    [
      'https://grammis.ids-mannheim.de/pdf/sgt/verzeichnis%20grammatischer%20fachausdruecke%2017-06-2019.pdf#page=22',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        'Als ich am Bahnhof ankam, war der Zug schon abgefahren. 两件事都发生在过去，但火车先走。过去完成时 Plusquamperfekt 是一种让读者从过去某一刻往前看的形式。',
      rule: '过去完成时把完成时的助动词换为过去时 hatte／war，保留第二分词。用 sein 还是 haben 与一般完成时的搭配相同。它常配 als、nachdem、bevor 或 schon，说明一件事在过去的参照点前完成。',
      chart: [
        '从现在完成时到过去完成时',
        ['动词', '现在完成', '过去完成'],
        [
          ['prüfen', 'sie hat geprüft', 'sie hatte geprüft'],
          ['ankommen', 'er ist angekommen', 'er war angekommen'],
          ['öffnen（wir）', 'wir haben geöffnet', 'wir hatten geöffnet'],
          ['gehen（ihr）', 'ihr seid gegangen', 'ihr wart gegangen'],
        ],
      ],
      method:
        '找叙述的过去参照点，再圈出在它之前已发生的动作。只给较早动作组装 hatte/war＋分词。用 nachdem 从句时，分词后面放变位助动词。用 bevor 时要按真实先后定时态，不是记「某个连词后永远某时态」。',
      examples: [
        [
          'Als das Team eintraf, war der Saal schon vorbereitet worden.',
          '团队到达时，会场已准备好了。',
          '到达是过去参照点。',
          '准备在此前完成，因此 war … vorbereitet worden。此句也有被动。',
        ],
        [
          'Nachdem Mia die Datei gespeichert hatte, schaltete sie den Rechner aus.',
          '米娅保存文件后关闭了电脑。',
          '保存更早，使用 gespeichert hatte。',
          '关闭是后来的叙事动作，用 schaltete … aus。',
        ],
        [
          'Er konnte nicht bezahlen, weil er seine Karte verloren hatte.',
          '他没法付款，因为之前丢了卡。',
          '无法支付是参照点。',
          '丢卡更早，及物 verlieren 用 hatte＋verloren。',
        ],
      ],
      pitfalls:
        'Ich hatte Hunger 中 hatte 是普通过去时，没有第二分词，不是过去完成时。只用 danach 也能交代先后，不是每个过去发生的动作都要用过去完成时。问句若指定前事，就根据先后解释为什么使用。',
      recap:
        '先画两个过去节点 → 给较早的一件用过去助动词与分词 → 从句把助动词放末。',
    },
    [
      [
        'c01',
        '训练开始前教练已经到了。选「到达」的过去完成时。',
        'war angekommen',
        'ist angekommen',
        'kam an',
        'ankommen 用 sein，过去完成时是 war＋分词。',
      ],
      [
        'c02',
        '哪项只是普通过去时？',
        'Sie hatte Hunger.',
        'Sie hatte gegessen.',
        'Sie war gegangen.',
        '没有分词，hatte 是实义动词。',
      ],
      [
        'c03',
        'Nachdem ich bezahlt hatte, ging ich. 哪件先？',
        '付款',
        '离开',
        '同时',
        'hatte bezahlt 在较早节点。',
      ],
      [
        'f04',
        'Als wir kamen, ___ der Vortrag schon begonnen.（过去完成时）',
        'hatte',
        'beginnen 用 haben，过去助动词 hatte。',
      ],
      [
        'f05',
        'Sie ___ vor acht abgereist.（过去完成时，sie 指一人）',
        'war',
        'abreisen 的完成时用 sein。',
      ],
      [
        'f06',
        'Nachdem die Gäste gegessen ___, gingen sie.（过去完成时）',
        'hatten',
        '复数 Gäste 对应 hatten，末位。',
      ],
      [
        'f07',
        'Wir ___ die Straße schon überquert, als es begann zu regnen.',
        'hatten',
        'überqueren 带第四格，wir 的过去助动词 hatten。',
      ],
      [
        'f08',
        'Am Sonntag war er schon nach Hause ___.（gehen）',
        'gegangen',
        'gehen 的分词 gegangen。',
      ],
      [
        'f09',
        'Vor dem Anruf hatte ich die Rechnung ___.（bezahlen）',
        'bezahlt',
        'be- 不加 ge，助动词已表过去完成。',
      ],
      [
        'f10',
        'Nachdem Nora angekommen ___, ging sie direkt nach oben.',
        'war',
        'ankommen 用 sein，Nora 单数 war。',
      ],
      [
        'f11',
        'Ihr ___ das Schloss schon gewechselt, als wir ankamen.',
        'hattet',
        'ihr 的 hatte 基变位为 hattet。',
      ],
      [
        'f12',
        'Sie ___ die Schlüssel vergessen, bevor die Tür zufiel.（sie 指一人）',
        'hatte',
        '忘记先于门关，haben 的过去式 hatte。',
      ],
      [
        'c13',
        '过去某刻之前仍没读，哪句符合？',
        'Ich hatte den Bericht noch nicht gelesen.',
        'Ich lese den Bericht noch nicht.',
        'Ich werde den Bericht noch lesen.',
        '过去完成时明确过去参照点前未完成。',
      ],
      [
        'o14',
        '以 Nachdem 开头排「签字之后他走了」，签字用过去完成时，后面「ging er」。',
        ['nachdem', 'er', 'unterschrieben', 'hatte,', 'ging', 'er.'],
        '从句助动词 hatte 末置，主句 ging 紧接逗号。',
      ],
    ],
  ),
  unit(
    'future-one',
    [
      'https://grammis.ids-mannheim.de/pdf/sgt/verzeichnis%20grammatischer%20fachausdruecke%2017-06-2019.pdf#page=22',
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/6049',
    ],
    {
      start:
        'Wir werden morgen starten. 可以声明将来的行动。Er wird wohl im Büro sein. 却可能是在猜他现在在哪里。第一将来时不是一看到 werden 就翻成「一定将来」。要合看动词结构、时间线索和语气。',
      rule: 'Futur I 由 werden 的现在时变位和末端原形组成，无需 zu。可表达计划、承诺、预测，也能加 wohl、vermutlich 表对当前的推测。单纯清楚的日程常可用现在时。werden + 形容词 另表「变得」，werden + 分词可构成被动。',
      chart: [
        'werden 的常见辨认',
        ['结构', '例句', '常见理解'],
        [
          [
            'werden＋原形＋将来词',
            'Wir werden morgen anrufen.',
            '将来安排或承诺',
          ],
          ['werden＋原形＋wohl', 'Sie wird wohl schlafen.', '揣测她现在在睡'],
          ['werden＋表语', 'Der Raum wird leer.', '房间变空'],
          ['werden＋第二分词', 'Der Raum wird gereinigt.', '过程被动'],
        ],
      ],
      method:
        '先找末端是原形、分词还是表语。若是原形，再圈时间短语或 wohl 一类推测线索。陈述句把 werden 按人称变位后留第二位，原形放后。正式 Sie 与 wir/sie 复数用 werden。',
      examples: [
        [
          'Wir werden die Ergebnisse morgen veröffentlichen.',
          '我们明天会公布结果。',
          'morgen 指将来。',
          'werden 与 wir 搭配，veröffentlichen 是末端原形。',
        ],
        [
          'Der Techniker wird wohl gerade arbeiten.',
          '技师大概正在工作。',
          'wohl 表不确定，gerade 指当下。',
          '虽用 Futur I，意义是对现在的推测。',
        ],
        [
          'Der Saal wird vorbereitet. Danach wird die Verwaltung ihn öffnen.',
          '会场正在筹备，之后会开放给大家。',
          '第一句末端 vorbereitet 是分词，所以为被动。',
          '第二句末端 öffnen 是原形，与 werden 表将来。',
        ],
      ],
      pitfalls:
        'werden 本身没有固定译法。时刻表用 Präsens 很自然。对过去已发生事件的推断需换到 Futur II 或其他表达，不把所有推断都按第一将来时处理。',
      recap: '先凭动词搭配定结构，之后用时间与语气判计划还是推测。',
    },
    [
      [
        'c01',
        '哪句是第一将来时？',
        'Wir werden den Plan morgen prüfen.',
        'Der Plan wird geprüft.',
        'Der Plan wird klarer.',
        'werden 配原形 prüfen。',
      ],
      [
        'c02',
        'Er wird wohl jetzt zu Hause sein. 含义？',
        '现在大概在家',
        '必定将来在家',
        '已经回过家',
        'wohl＋jetzt 指向当前推测。',
      ],
      [
        'c03',
        '哪个结构是被动？',
        'wird repariert',
        'wird reparieren',
        'wird älter',
        'repariert 是分词，与 werden 组成被动。',
      ],
      [
        'f04',
        'Morgen ___ ich früher beginnen.（Futur I）',
        'werde',
        'ich 对应 werde。',
      ],
      [
        'f05',
        'Ihr ___ nächste Woche umziehen.（Futur I）',
        'werdet',
        'ihr 对应 werdet。',
      ],
      [
        'f06',
        'Nora ___ wohl gerade schlafen.（Futur I）',
        'wird',
        '单数 Nora 对应 wird。',
      ],
      [
        'f07',
        'Er wird den Termin später ___.（bestätigen）',
        'bestätigen',
        'Futur I 末端保留原形。',
      ],
      [
        'f08',
        '___ du am Freitag kommen?（第一将来时一般问句）',
        'Wirst',
        'du 对应 wirst，句首大写。',
      ],
      [
        'f09',
        'Die Gäste ___ bald abreisen.（第一将来时）',
        'werden',
        '主语复数用 werden。',
      ],
      [
        'f10',
        'Mara wird später ___.（anrufen，保留整个词）',
        'anrufen',
        '与 werden 合用时可分动词不拆。',
      ],
      [
        'f11',
        'Die Gruppe wird wohl schon unterwegs ___.（sein 的原形）',
        'sein',
        '当前状态可用 wird wohl … sein。',
      ],
      [
        'c12',
        '哪项仅用现在时报日程，也表示将来？',
        'Morgen startet der Kurs.',
        'Gestern startete der Kurs.',
        'Der Kurs startete bereits.',
        'Morgen 提供将来时间，无需 werden。',
      ],
      [
        'f13',
        'Wir werden voraussichtlich um zehn ___.（ankommen）',
        'ankommen',
        'voraussichtlich 表预期，ankommen 为原形。',
      ],
      [
        'o14',
        '以 Nächste Woche 开头排「下周我们会评估数据」，末端放 prüfen。',
        ['nächste Woche', 'werden', 'wir', 'die Daten', 'prüfen.'],
        '时间一组第一位，werden 第二。',
      ],
    ],
  ),
]
