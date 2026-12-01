import { unit } from './unit'

export default [
  unit(
    'main-clause-v2',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=2',
    ],
    {
      start:
        '德语约时间时，Ich warte morgen am Eingang. 和 Morgen warte ich am Eingang. 都自然。前一句先交代谁，后一句突出时间。无论哪种开头，负责和主语搭配的动词都在第二个成分。',
      rule: '普通独立陈述句中，变位动词是左侧的固定点。它前面通常有一个句子成分，可能是主语、一个完整的时间短语、地点短语或少数为信息焦点而提前的对象。成分可有多个词，Am frühen Abend 算作一个时间成分。',
      chart: [
        '换入口但守住第二位',
        ['首位', '变位动词', '后续'],
        [
          ['Ich', 'warte', 'heute im Foyer.'],
          ['Nach dem Kurs', 'warte', 'ich im Foyer.'],
          ['Im Foyer', 'wartet', 'Nora nach dem Kurs.'],
          ['Den Schlüssel', 'hat', 'Mara.（强调钥匙）'],
        ],
      ],
      method:
        '先找主语与变位动词。选一个想放在开头的整体。若开头已经是时间、地点或对象，别再把主语塞到第二位，要立刻放变位动词，再安放主语。复合谓语只把变位部分放第二位，其他部分后面处理。',
      examples: [
        [
          'Nach der Pause schreiben wir einen Test.',
          '休息后我们要做一次测验。',
          'Nach der Pause 作为整体表达时间。',
          '动词 schreiben 占第二个成分，wir 放它之后。',
        ],
        [
          'In der Halle wartet mein Bruder.',
          '我弟弟在大厅等。',
          'In der Halle 为地点成分。',
          '与 mein Bruder 搭配的 wartet 立即跟在它后面。',
        ],
        [
          'Diesen Bus nehme ich jeden Morgen.',
          '这辆公交车我每天早上都坐。',
          'Diesen Bus 是提前强调的直接对象。',
          'nehme 在第二位，主语仍是 ich。',
        ],
      ],
      pitfalls:
        '「第二位」不是第二个书面单词。Nach dem Kurs wir warten 把主语放到了固定动词槽里。并列词 und、aber 可以出现在主句前，不占本句首成分槽；weil 从句则有另一套规则。',
      recap: '先划出开头的一整组词，紧接变位动词。若首位不是主语，再接主语。',
    },
    [
      [
        'c01',
        '把 Nach dem Essen 放句首后的标准形式？',
        'Nach dem Essen lernt Mia Deutsch.',
        'Nach dem Essen Mia lernt Deutsch.',
        'Nach dem lernt Essen Mia Deutsch.',
        '时间短语不能拆，完整时间后紧接 lernt。',
      ],
      [
        'c02',
        'Am frühen Abend liest Leo. 第一成分是什么？',
        'Am frühen Abend',
        'Am',
        'Am frühen',
        '三个词合成一组回答什么时候。',
      ],
      [
        'c03',
        'Das Paket holt Lea ab. 动词左端是什么？',
        'holt',
        'ab',
        'Paket',
        'holt 是按 Lea 变位的部分，ab 位于右端。',
      ],
      [
        'f04',
        'Heute ___ ich im Büro.（arbeiten）',
        'arbeite',
        'Heute 占第一位，ich 的 arbeite 立即跟随。',
      ],
      [
        'f05',
        'Nach dem Training ___ wir Wasser.（trinken）',
        'trinken',
        '整个时间短语之后使用和 wir 对应的 trinken。',
      ],
      [
        'f06',
        'Dieses Heft ___ Ada.（brauchen）',
        'braucht',
        '提前的是对象，主语 Ada 决定单数 braucht。',
      ],
      [
        'f07',
        'Im Park ___ die Kinder.（spielen）',
        'spielen',
        '主语是复数 die Kinder，变位用 spielen。',
      ],
      [
        'c08',
        '哪句正确体现地点先行？',
        'Neben dem Bahnhof wartet er.',
        'Neben dem Bahnhof er wartet.',
        'Neben wartet dem Bahnhof er.',
        '地点短语整体作首成分。',
      ],
      [
        'f09',
        'Am Dienstag ___ Paul um sechs an.（ankommen，只填变位部分）',
        'kommt',
        'Paul 为单数，kommt 第二，an 后置。',
      ],
      [
        'o10',
        '排成「今天我在图书馆读书」，以 Heute 开头，把地点放句尾。',
        ['heute', 'lese', 'ich', 'in der Bibliothek.'],
        '时间开头后必须 lese，再接 ich。',
      ],
      [
        'o11',
        '以 Nach dem Kurs 开头排「课后我们必须学习」，保留两个动词。',
        ['nach dem Kurs', 'müssen', 'wir', 'lernen.'],
        '变位部分 müssen 在第二个成分，原形 lernen 末尾。',
      ],
    ],
  ),
  unit(
    'direct-questions',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=1',
    ],
    {
      start:
        '如果只想知道「你来不来」，问题可用是或否回答。如果想知道「你什么时候来」，就要把缺少的信息直接问出来。德语用句首位置区分这两类问题。',
      rule: '一般问句把变位动词移到最前面，常接主语。带疑问词的问句把疑问成分放在首位，变位动词通常在下一位。wer 可以同时承担主语角色，此时不再额外加表示被问对象的主语。可分前缀或动作原形仍可留在右端。',
      chart: [
        '两种句型和常见疑问词',
        ['需要什么', '句首', '从句子观察'],
        [
          ['是 / 否', 'Kommst', 'Kommst du morgen?'],
          ['时间', 'Wann', 'Wann kommst du?'],
          ['位置 / 方向', 'Wo / Wohin', 'Wo bist du? / Wohin gehst du?'],
          ['人作主语', 'Wer', 'Wer wartet draußen?'],
          ['方法或状态', 'Wie', 'Wie kommst du zur Arbeit?'],
        ],
      ],
      method:
        '先想期待的答案。答 ja/nein 的把变位动词推到首位。问一个缺掉的成分就用相应 W 词替代，整体放句首。随后选和主语匹配的动词。若 wer 本身就是主语，动词通常用第三人称单数。',
      examples: [
        [
          'Kannst du morgen kommen?',
          '你明天能来吗？',
          '答案可以是 ja 或 nein，所以 kann 的 du 形式在首位。',
          'kommen 在后边保留原形。',
        ],
        [
          'Wann fährt der letzte Bus ab?',
          '末班公交车什么时候开？',
          '缺的是时间，用 Wann。',
          'fährt 在下一个位置，ab 仍在句尾。',
        ],
        [
          'Wer wohnt neben dem Café?',
          '谁住在咖啡馆旁边？',
          'Wer 自己问主语是谁。',
          '常用第三人称单数 wohnt，不能再放一个 er。',
        ],
      ],
      pitfalls:
        'Wo 问已在何处，wohin 问要去何处。Wer 问的是谁做事，Wen 可以问直接对象，例如 Wen rufst du an?。否定的一般问句如果事实与否定相反，可以回答 Doch。例如 Kommst du nicht? – Doch, ich komme.',
      recap: '先选答案类型，再定首位。检查主语、人称词尾与句末前缀。',
    },
    [
      [
        'c01',
        '「你今天工作吗？」选标准一般问句。',
        'Arbeitest du heute?',
        'Heute du arbeitest?',
        'Du arbeitest heute.（普通陈述）',
        '一般问句动词在第一位。',
      ],
      [
        'c02',
        '想知道对方去哪里，选哪个疑问词？',
        'Wohin',
        'Wo',
        'Woher',
        'Wohin 指运动的方向终点。',
      ],
      [
        'c03',
        '问题要问「谁在等」。',
        'Wer wartet?',
        'Wen wartet?',
        'Wer er wartet?',
        'wer 同时作主语，无需再加代词。',
      ],
      [
        'f04',
        '___ beginnt der Film?（问什么时候）',
        'Wann',
        '时间用 Wann，句首大写。',
      ],
      ['f05', '___ bist du gerade?（问目前位置）', 'Wo', '当前位置用 Wo。'],
      [
        'f06',
        '___ kommt dieser Käse?（问来源「从哪里」）',
        'Woher',
        '来源用 Woher。',
      ],
      [
        'f07',
        '___ du heute frei?（sein，一般问句）',
        'Bist',
        'du 的 sein 形式 Bist 放首位。',
      ],
      [
        'f08',
        '___ rufst du an?（问你给谁打电话，第四格）',
        'Wen',
        'anrufen 的对象用第四格 Wen。',
      ],
      [
        'f09',
        'Wann ___ der Zug an?（ankommen，只填变位部分）',
        'kommt',
        'Wann 占首位，kommt 第二位，an 在右侧。',
      ],
      [
        'c10',
        'Kommst du nicht? 如果你确实会来，用哪项？',
        'Doch, ich komme.',
        'Nein, ich komme nicht.',
        'Nein, ich komme.（标准简短回应）',
        'doch 反驳问句里的否定。',
      ],
      [
        'c11',
        '___ kommst du zur Uni? – Mit dem Bus.',
        'Wie',
        'Wer',
        'Wann',
        '答案是交通方式，问题用 Wie。',
      ],
      [
        'o12',
        '排成「明天您必须工作吗？」用 Sie，时间放在主语后。',
        ['müssen', 'Sie', 'morgen', 'arbeiten?'],
        '一般问句先放变位的 Müssen，再主语，原形在后。',
      ],
      [
        'o13',
        '排成「你们星期几出发？」以 Wann 开头，最后放分离前缀。',
        ['wann', 'fahrt', 'ihr', 'ab?'],
        '疑问成分 Wann 第一，fahrt 第二，ab 最后。',
      ],
    ],
  ),
  unit(
    'sentence-negation',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=3',
    ],
    {
      start:
        '「我今天不工作」和「我不是今天工作，而是明天」都可用 nicht。把 nicht 放在哪儿，会告诉听的人究竟哪一部分要否定。先辨认否定范围，再找位置。',
      rule: '要纠正一个成分，通常把 nicht 紧放在这个成分前，并可用 sondern 提供替换。一般否定动作时，nicht 多出现在常见直接宾语之后，且在分离前缀、末尾原形或其他右句框之前。表语常在 nicht 后，如 nicht müde。',
      chart: [
        '常见的 nicht 位置',
        ['任务', '例句', '对应部分'],
        [
          ['普通动作否定', 'Ich kaufe das Brot nicht.', '整件买面包的事不发生'],
          [
            '有句末原形',
            'Ich kann heute nicht kommen.',
            'nicht 在原形 kommen 前',
          ],
          [
            '描述状态',
            'Das Licht ist nicht hell.',
            '描述用的 hell 在 nicht 后',
          ],
          ['纠正时间', 'Nicht heute, sondern morgen.', '只纠正所说时间'],
        ],
      ],
      method:
        '先问「我否定的是整件事，还是其中一个成分」。若在纠正，紧贴被否定的词组。若否定整件事，先安排主语、变位和完整对象，再把 nicht 放在动词框架右部分之前或简单结构近句末。语序随焦点可变，本课用明确短句练默认位置。',
      examples: [
        [
          'Ich rufe Lea heute nicht an.',
          '我今天不给莉娅打电话。',
          'anrufen 是可分动词。',
          '一般否定打电话，nicht 放在右端 an 前。',
        ],
        [
          'Ich komme nicht am Dienstag, sondern am Donnerstag.',
          '我不是周二来，而是周四。',
          '这里否定的是 am Dienstag。',
          'sondern 交代替换的日期，nicht 紧贴 am Dienstag。',
        ],
        [
          'Der Tee ist nicht kalt. Ich möchte keinen Tee.',
          '茶不凉。我不想要茶。',
          '第一句否定状态，用 nicht kalt。',
          '第二句否定需要一份茶，阳性第四格用 keinen Tee。',
        ],
      ],
      pitfalls:
        'nicht 不是放在动词前的一般规则。*Ich nicht kaufe das Brot 不符合普通陈述句。表达没有某物或不要任何该物时，常用 kein；否定一个已指明对象对应的行动时可保留冠词用 nicht。',
      recap:
        '先定否定范围，再看句框。否定成分紧邻该成分，否定名词有无另查 kein。',
    },
    [
      [
        'c01',
        '「灯不亮」对应哪项？',
        'Das Licht ist nicht hell.',
        'Das Licht nicht ist hell.',
        'Das Licht ist hell kein.',
        '表语 hell 放在 nicht 后。',
      ],
      [
        'c02',
        '要纠正日期而不是取消，哪句合适？',
        'Ich komme nicht am Freitag, sondern am Samstag.',
        'Ich komme am Freitag nicht und auch nicht am Samstag.',
        'Ich komme am Freitag nicht.',
        '前一种明确否定周五并替换为周六。',
      ],
      [
        'c03',
        '指定的外套不买，哪项合适？',
        'Ich kaufe diese Jacke nicht.',
        'Ich kaufe keine Jacke.',
        'Ich nicht kaufe diese Jacke.',
        '保留确定对象，把动作否定。',
      ],
      [
        'f04',
        'Nora kann heute ___ kommen.（不能来）',
        'nicht',
        'nicht 放句末原形 kommen 前。',
      ],
      [
        'f05',
        'Diese Suppe ist ___ heiß.（不热）',
        'nicht',
        '用 nicht 否定表语 heiß。',
      ],
      [
        'f06',
        'Er ruft heute ___ an.（不打电话）',
        'nicht',
        '可分前缀 an 放在 nicht 后。',
      ],
      [
        'f07',
        'Nicht im Bus, ___ im Zug.（而是在火车上）',
        'sondern',
        'sondern 接被否定部分的替换。',
      ],
      [
        'f08',
        'Wir haben ___ Zucker.（没有糖，der Zucker）',
        'keinen',
        '第四格阳性，用 keinen 否定糖的有无。',
      ],
      [
        'f09',
        'Ich kenne den Mann ___.（不认识这位男士）',
        'nicht',
        '保留已知对象后，用 nicht 否定认识。',
      ],
      [
        'c10',
        '哪句否定的是地点？',
        'Sie arbeitet nicht im Büro, sondern zu Hause.',
        'Sie arbeitet heute nicht.',
        'Sie hat keine Arbeit.',
        'nicht 紧贴 im Büro，后面给另一个地点。',
      ],
      [
        'o11',
        '排成「我今天不去购物」，以 Heute 开头、nicht 否定整个 einkaufen。',
        ['heute', 'kaufe', 'ich', 'nicht', 'ein.'],
        'einkaufen 拆为 kaufe … ein，nicht 在前缀前。',
      ],
      [
        'o12',
        '排成「孩子还不累」，以 Das Kind 作首位，noch 紧接动词。',
        ['das Kind', 'ist', 'noch', 'nicht', 'müde.'],
        'noch nicht 表「还不」，后接表语 müde。',
      ],
    ],
  ),
  unit(
    'sentence-bracket',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=4',
    ],
    {
      start:
        'Ich muss morgen früh … 听到 muss，还不知道必须做什么。德语常把一个谓语拆成左右两部分，中间放人、时间、地点或其他信息。句末的动词或前缀才能把意思补全。',
      rule: '动词框架（Satzklammer）在普通独立陈述句左端放变位部分，在右端放可分前缀、情态搭配的动作原形，或特定复合时态的分词。句首成分在左端之外。一般问句左端移到句首，右端仍在后面。本课先练可分和情态。',
      chart: [
        '左端和右端来自什么',
        ['组法', '左端', '中间', '右端'],
        [
          ['可分动词', 'ruft', 'sie morgen', 'an'],
          ['情态动词加动作', 'muss', 'er heute', 'arbeiten'],
          ['完成时预览', 'hat', 'sie gestern', 'angerufen'],
        ],
      ],
      method:
        '先圈出动作与决定人称的部分。可分动词自行变位时，词干到左端、前缀到右端。情态动词负责变位时，整个动作原形到右端。再选开头，把其他成分摆在框内。问句把有词尾的那部分前移即可。',
      examples: [
        [
          'Am Abend räumt Lina die Küche auf.',
          '晚上莉娜整理厨房。',
          'aufräumen 自己变位，所以变位部分 räumt 在左端，auf 在右端。',
          'die Küche 放在框中。',
        ],
        [
          'Heute darf Lina die Küche früher aufräumen.',
          '今天莉娜可以早点整理厨房。',
          'darf 是情态变位，放左端。',
          'aufräumen 整词原形在右端，不能再拆成 räumen … auf。',
        ],
        [
          'Räumt ihr morgen zusammen auf?',
          '你们明天一起打扫吗？',
          '一般问句左端 Räumt 去首位。',
          '右端仍是 auf，中间有 ihr 和时间信息。',
        ],
      ],
      pitfalls:
        '有框架不等于每句必须两个动词。Ich warte hier. 是一个简单谓语。复合时态还会出现 hat … aufgeräumt，到时查分词课。不要把框架的两个 part 当两次独立变位。',
      recap:
        '先选哪个成分负责变位，认清右端应该是前缀、原形还是分词，再排中间信息。',
    },
    [
      [
        'c01',
        'Ich muss morgen arbeiten. 左端是哪项？',
        'muss',
        'morgen',
        'arbeiten',
        'muss 负责变位。',
      ],
      [
        'c02',
        'Wo ruft sie dich an? 右端是哪项？',
        'an',
        'ruft',
        'dich',
        'anrufen 自身变位时前缀留在右端。',
      ],
      [
        'c03',
        '哪句使用整词原形？',
        'Wir können heute aufräumen.',
        'Wir können heute räumen auf.',
        'Wir können räumen heute auf.',
        '情态词已变位，动作不拆。',
      ],
      [
        'f04',
        'Mia ___ heute früh auf.（aufstehen，填左端）',
        'steht',
        '主语 Mia 单数，steht 负责变位。',
      ],
      [
        'f05',
        'Ich kaufe am Samstag ___.（einkaufen，填右端）',
        'ein',
        '可分前缀 ein 后置。',
      ],
      [
        'f06',
        'Morgen wollen wir früh ___.（aufstehen，填右端）',
        'aufstehen',
        'wollen 变位时，动作在后保留整词。',
      ],
      [
        'f07',
        'Wann ___ du mich ab?（abholen，填左端）',
        'holst',
        'du 的 holen 形式 holst 为左端。',
      ],
      [
        'f08',
        'Er muss die Nachricht heute ___.（abschicken，填右端）',
        'abschicken',
        'muss 已经变位，右端用完整原形。',
      ],
      [
        'c09',
        '变位动词为 mag 的是哪项？',
        'Mia mag den Kuchen.',
        'Mia kann kommen.',
        'Mia macht zu.',
        '第一句的 mag 自己变位，句子不要求额外的右端。',
      ],
      [
        'c10',
        '在框架 „Er hat den Brief geschrieben.“ 中，右端是什么？',
        'geschrieben',
        'hat',
        'den Brief',
        '完成时由变位助动词和末端分词组成。',
      ],
      [
        'o11',
        '排成「每天我们六点起床」，以 Jeden Tag 开头，把钟点放在 wir 后。',
        ['jeden Tag', 'stehen', 'wir', 'um sechs', 'auf.'],
        'aufstehen 变位后形成 stehen … auf。',
      ],
      [
        'o12',
        '排成「马拉今晚要准备晚饭」，以 Mara 开头用 muss，时间紧随变位动词。',
        ['Mara', 'muss', 'heute Abend', 'das Essen', 'vorbereiten.'],
        'muss 左端，vorbereiten 以整词原形在右端。',
      ],
    ],
  ),
]
