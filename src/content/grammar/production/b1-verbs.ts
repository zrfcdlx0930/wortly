import { unit } from './unit'

export default [
  unit(
    'verb-preposition',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/vggf/2262?termini=both',
    ],
    {
      start:
        'Ich warte auf den Bus. 中 auf 不是在「上面」。动词有时选择一个固定介词来引出它在说的事物。把动词、介词和格一起存成一组，能防止按中文「等、考虑、参加」逐字找介词。',
      rule: '固定介词补足语由词条决定。warten auf + 第四格；teilnehmen an + 第三格；sich interessieren für + 第四格。相同动词的不同介词可区分含义，如 sich freuen auf 表期待未来的事，sich freuen über 可表为事实、礼物而高兴。',
      chart: [
        '记成三件一组',
        ['动词', '介词与格', '意义'],
        [
          ['warten', 'auf + 第四格', '等'],
          ['teilnehmen', 'an + 第三格', '参加'],
          ['abhängen', 'von + 第三格', '取决于'],
          ['sich freuen', 'auf / über + 第四格', '期待 / 为此高兴'],
          [
            'sich bewerben',
            'um + 第四格；bei + 第三格',
            '申请什么／向哪家申请',
          ],
        ],
      ],
      method:
        '先认动词在本句的意思，去查整项搭配，再处理名词。用关系检查是否有两个介词补充不同角色。例如 bei einer Firma um eine Stelle 两块可以并用，分别表示机构与职位。问事物时常用 wo- 形式，问人则保留介词后接 wen / wem。',
      examples: [
        [
          'Ob der Zug fährt, hängt vom Wetter ab.',
          '火车开不开取决于天气。',
          'abhängen von 搭第三格，Wetter 中性。',
          'von dem 缩为 vom，ab 在句末。',
        ],
        [
          'Rita bewirbt sich bei einer Werkstatt um eine Stelle.',
          '丽塔向一家修理厂申请一个岗位。',
          'bei 指申请机构，后面第三格 einer Werkstatt。',
          'um 指申请岗位，第四格 eine Stelle。',
        ],
        [
          'Wir freuen uns auf den Urlaub. Über die Nachricht freuen wir uns auch.',
          '我们期待假期。我们也为这则消息高兴。',
          '假期还没到，用 auf。',
          '已收到的消息引发高兴，用 über。',
        ],
      ],
      pitfalls:
        '这类格不按空间 Wo/Wohin。warten auf den Zug 并非把自己移到火车上。换义项时查搭配，不能把 sprechen mit 人和 sprechen über 话题混成同一个角色。',
      recap: '从本句意义查动词的配套介词、格及角色，再做冠词和代词变形。',
    },
    [
      [
        'c01',
        'Ich warte ___ den Anruf.（等电话）',
        'auf',
        'an',
        'für',
        'warten auf + 第四格。',
      ],
      [
        'c02',
        'Sie nimmt ___ einem Seminar teil.',
        'an',
        'auf',
        'über',
        'teilnehmen an + 第三格。',
      ],
      [
        'c03',
        '期待还没到的周末。Wir freuen uns ___ das Wochenende.',
        'auf',
        'über（收到消息后为此高兴）',
        'um',
        'auf 表期待未来。',
      ],
      [
        'f04',
        'Der Erfolg hängt ___ den Bedingungen ab.',
        'von',
        'abhängen von 用第三格。',
      ],
      [
        'f05',
        'Sie interessiert sich ___ den Kurs.',
        'für',
        'sich interessieren für + 第四格。',
      ],
      [
        'f06',
        'Lena erinnert sich an ___ Termin.（定指，阳性）',
        'den',
        'sich erinnern an + 第四格。',
      ],
      [
        'f07',
        'Wir sprechen ___ dem Trainer.（与这名教练交谈）',
        'mit',
        '对象是同人交谈，用 sprechen mit。',
      ],
      [
        'f08',
        'Wir sprechen ___ das Projekt.（谈论这个项目）',
        'über',
        '话题用 sprechen über。',
      ],
      [
        'f09',
        'Er bewirbt sich ___ eine Stelle.（申请一岗位）',
        'um',
        '职位由 um + 第四格引出。',
      ],
      [
        'f10',
        'Mia entschuldigt sich ___ der Kundin.（向她道歉）',
        'bei',
        '机构或人用 sich entschuldigen bei。',
      ],
      [
        'f11',
        'Nora bedankt sich für ___ Tipp.（定指，阳性）',
        'den',
        'für + 第四格，阳性 den。',
      ],
      [
        'f12',
        'Ich habe an ___ Sitzung teilgenommen.（这场会议，阴性）',
        'der',
        'teilnehmen an + 第三格。',
      ],
      [
        'c13',
        '忧虑的对象是新租金。Sie macht sich Sorgen ___ die neue Miete.',
        'um',
        'bei',
        'mit',
        '常见搭配 sich Sorgen um etwas machen。',
      ],
      [
        'c14',
        '对已收到的礼物感到高兴，用哪项？',
        'Ich freue mich über das Geschenk.',
        'Ich freue mich auf das Geschenk.（等待未来礼物）',
        'Ich freue mich mit das Geschenk.',
        '对已知礼物高兴用 über。',
      ],
      [
        'o15',
        '以 Heute 开头排「今天我们要和主管讨论预算」，先说人再说话题。',
        ['heute', 'sprechen', 'wir', 'mit der Leitung', 'über das Budget.'],
        'mit 给交谈对象，über 给谈话主题。',
      ],
    ],
  ),
  unit(
    'verb-infinitive',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://www.duden.de/sprachwissen/rechtschreibregeln/komma',
    ],
    {
      start:
        'Ich hoffe, morgen pünktlich anzukommen. 后半句没有独立的主语，却补充了「希望什么」。带 zu 的不定式能让一部分信息更简洁，也常用于打算、承诺、请求和挑选动作。',
      rule: 'versuchen、planen、hoffen 等可接带 zu 的原形结构。普通动词给 zu warten，可分动词把 zu 插入前缀之后，如 anzurufen。不可分动词把 zu 单写在外，如 zu verstehen。情态动词后通常用不带 zu 的原形。',
      chart: [
        '结构和隐含行动者',
        ['触发关系', '例', '行动者'],
        [
          ['主语决定', 'Ich plane, früher zu gehen.', 'ich'],
          ['对象决定', 'Ich bitte ihn, leiser zu sprechen.', 'ihn 指的人'],
          ['从句明确另一个主语', 'Ich hoffe, dass Nora kommt.', 'Nora'],
          ['可分形式', 'Ich versuche, einzusteigen.', '乘车的人是 ich'],
        ],
      ],
      method:
        '先问下一件事是谁做。找得到上文的主语或对象时，可选对应的不定式搭配。希望另一人来且未作对象时，用有独立主语的 dass 从句更清楚。再检查词条要求 zu 还是无 zu。按现行正字法，具有从句作用的带 zu 不定式组用逗号隔开。带 um、ohne 或 anstatt 的扩展结构也是常见例子。',
      examples: [
        [
          'Ich versuche, den Fehler zu finden.',
          '我试着找出错误。',
          'versuchen 引出自己尝试做的事。',
          'finden 无可分前缀，zu 单独在前。',
        ],
        [
          'Klara bittet Tom, die Tür aufzumachen.',
          '克拉拉请汤姆开门。',
          '前面请求的对象 Tom 是开门的人。',
          'aufmachen 可分，zu 嵌入 auf- 与 machen 之间。',
        ],
        [
          'Nora hofft, dass ihr Bruder den Zug erreicht.',
          '诺拉希望弟弟赶上火车。',
          '希望的人是 Nora，赶火车的是弟弟。',
          '用 dass 让从句有独立主语。',
        ],
      ],
      pitfalls:
        '不定式省掉独立主语并不总意味着两句主语一样，bitten 一类往往由宾语控制。别把 zu 误写成可分动词外的 zu aufstehen。表达必须做某事时，müssen 后用原形，不加 zu。',
      recap: '先找隐含行动者，再查动词搭配、zu 的位置和逗号。',
    },
    [
      [
        'c01',
        'Ich versuche, den Kollegen ___.（anrufen）',
        'anzurufen',
        'zu anrufen',
        'anrufe',
        '可分前缀 an 后插 zu。',
      ],
      [
        'c02',
        'Mia bittet Ben, das Fenster zu öffnen. 谁开窗？',
        'Ben',
        'Mia',
        '两人一起',
        'bitten 的宾语是后续动作执行者。',
      ],
      [
        'c03',
        'Ich muss heute ___ .（arbeiten）',
        'arbeiten',
        'zu arbeiten',
        'gearbeitet',
        '情态词后直接放原形。',
      ],
      [
        'f04',
        'Wir planen, morgen früher zu ___.（starten）',
        'starten',
        'planen 接带 zu 不定式，动作原形。',
      ],
      [
        'f05',
        'Er versucht, den Text zu ___.（verstehen）',
        'verstehen',
        'ver- 不可分，zu 单写在前。',
      ],
      [
        'f06',
        'Ich habe vor, früh ___.（aufstehen，含 zu）',
        'aufzustehen',
        '可分动词把 zu 插进前缀和词干之间。',
      ],
      [
        'f07',
        'Sie hat versprochen, mich ___.（zurückrufen，含 zu）',
        'zurückzurufen',
        '可分前缀 zurück 后放 zu。',
      ],
      [
        'f08',
        'Tom hofft, pünktlich ___.（ankommen，含 zu）',
        'anzukommen',
        'ankommen 的 zu 在 an 后。',
      ],
      [
        'f09',
        'Ich warte darauf, endlich ___ .（einsteigen，含 zu）',
        'einzusteigen',
        'darauf 指向不定式，ein- 后插 zu。',
      ],
      [
        'f10',
        'Lea glaubt, ___ ihr Freund krank ist.',
        'dass',
        '从句有独立的 ihr Freund。',
      ],
      [
        'f11',
        'Wir beginnen, das Gerät zu ___.（reparieren）',
        'reparieren',
        '原形保留，zu 单写。',
      ],
      [
        'f12',
        'Sie vergisst, die Fenster ___.（zumachen，含 zu）',
        'zuzumachen',
        '前缀 zu- 和不定式标记 zu 相邻。',
      ],
      [
        'c13',
        '哪一项直接说「希望明天我自己按时到」？',
        'Ich hoffe, morgen pünktlich anzukommen.',
        'Ich hoffe, dass er morgen pünktlich ankommt.',
        'Ich hoffe, morgen pünktlich ankomme.',
        '第一句由希望者控制不定式。',
      ],
      [
        'c14',
        '哪一项的动作由请求对象执行？',
        'Er bittet Mia, ihm zu helfen.',
        'Er plant, Mia zu helfen.',
        'Er verspricht, Mia zu helfen.',
        'bitten 的对象 Mia 是帮忙者。',
      ],
      [
        'o15',
        '以 Am Montag 开头排「周一我们打算打电话给莉娜」，不定式组放句末。',
        ['am Montag', 'planen', 'wir,', 'Lina', 'anzurufen.'],
        'planen 在主句第二位，anzurufen 是可分带 zu 形式。',
      ],
    ],
  ),
]
