import { unit } from './unit'

export default [
  unit(
    'verb-reflexive',
    [
      'https://grammis.ids-mannheim.de/terms/view/1897',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        'Ich wasche mich. 和 Ich wasche mir die Hände. 都涉及自己。区别在于第一句洗的是自己，第二句直接洗的是双手，mir 标明双手属于自己。有些动词也把反身词作为固定搭配，例如 sich beeilen。',
      rule: '反身词回指同一小句的主语。第四格形式 mich、dich、sich、uns、euch、sich。第三格只在 ich/du 区分 mir/dir，其余同形。身体部位等另作第四格对象时，反身词常用第三格。具体仍看搭配。',
      chart: [
        '随主语变换',
        ['主语', '第四格', '第三格'],
        [
          ['ich', 'mich', 'mir'],
          ['du', 'dich', 'dir'],
          ['er/sie/es', 'sich', 'sich'],
          ['wir', 'uns', 'uns'],
          ['ihr', 'euch', 'euch'],
          ['sie/Sie', 'sich', 'sich'],
        ],
      ],
      method:
        '先找本句主语。查动词是固定反身还是可指向其他对象。再看是否另有第四格对象。例如 Ich ziehe mich an. 的 mich 是被穿衣服的人，Ich ziehe mir die Jacke an. 的 die Jacke 才是直接对象。普通主句中无重读反身词多靠近动词和主语。',
      examples: [
        [
          'Morgens putze ich mir die Zähne.',
          '每天早上我刷牙。',
          '主语是 ich，直接对象 die Zähne。',
          '反身词第三格为 mir，回指牙齿的主人。',
        ],
        [
          'Ihr müsst euch beeilen.',
          '你们得赶快。',
          'sich beeilen 是固定反身词组。',
          'ihr 对应 euch，情态后 beeilen 整词在末。',
        ],
        [
          'Nila zieht das Kind an. Danach zieht sie sich an.',
          '妮拉给孩子穿衣服。然后她自己穿衣服。',
          '第一句的动作对象是孩子，没有反身。',
          '第二句同一人做事且承受动作，用 sich。',
        ],
      ],
      pitfalls:
        'sich 不是所有主语的反身形式，*ich beeile sich 错。也别自动因为句中有另一个名词就用第三格，要看它是否真是第四格对象。Wir treffen uns 可表示彼此见面，中文不一定字面翻出「自己」。',
      recap: '看主语 → 查动词搭配与对象 → 选反身词的格和形式。',
    },
    [
      [
        'c01',
        'Ich beeile ___. 哪项正确？',
        'mich',
        'mir',
        'sich',
        'sich beeilen 固定用第四格，ich 对应 mich。',
      ],
      [
        'c02',
        'Du wäschst ___ die Hände.',
        'dir',
        'dich',
        'sich',
        'die Hände 已作第四格，反身用第三格 dir。',
      ],
      [
        'c03',
        'Ihr zieht ___ schnell an.（你们自己穿衣服，无其他对象）',
        'euch',
        'uns',
        'sich',
        'ihr 对应 euch。',
      ],
      [
        'f04',
        'Lina ruht ___ nach der Arbeit aus.',
        'sich',
        '第三人称的反身形式是 sich。',
      ],
      ['f05', 'Wir setzen ___ ans Fenster.', 'uns', 'wir 对应 uns。'],
      [
        'f06',
        'Ich merke ___ die Nummer.（记下号码）',
        'mir',
        'die Nummer 是第四格对象，反身为第三格 mir。',
      ],
      [
        'f07',
        'Du stellst ___ kurz vor.（自我介绍）',
        'dich',
        '自我介绍时用 sich vorstellen。主语 du 的第四格反身词是 dich。',
      ],
      [
        'f08',
        'Ihr könnt ___ jetzt umziehen.（你们自己换衣服）',
        'euch',
        'ihr 对应 euch。',
      ],
      [
        'f09',
        'Ich ziehe ___ den Mantel an.（给自己穿衣）',
        'mir',
        'Mantel 是第四格对象，接着用 mir 表自己。',
      ],
      [
        'f10',
        'Warum entschuldigen Sie ___?（敬称）',
        'sich',
        '敬称的反身形式仍写 sich。',
      ],
      [
        'c11',
        '哪句没有反身词？',
        'Nora wäscht das Kind.',
        'Nora wäscht sich.',
        'Nora wäscht sich die Hände.',
        '第一句被清洗的是孩子。',
      ],
      [
        'c12',
        'Wir treffen uns vor dem Kino. 常见意思？',
        '我们在影院前见面',
        '我独自到影院',
        '影院在寻找我们',
        'uns 可表达参加者互相碰面。',
      ],
      [
        'o13',
        '以 Gleich 开头排「我马上休息」，先主语再反身词，前缀收尾。',
        ['gleich', 'ruhe', 'ich', 'mich', 'aus.'],
        'ausruhen 拆成 ruhe … aus，ich 用 mich。',
      ],
    ],
  ),
  unit(
    'verb-object-case',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        'sehen 和 helfen 后面都可以是同一个人，前者用 den Nachbarn，后者用 dem Nachbarn。德语把某些格固定在动词搭配中，中文翻译和人或物的类别只能帮助理解，不能替代查搭配。',
      rule: 'sehen、fragen、anrufen 常取第四格。helfen、danken、folgen 或 gefallen 的相应对象用第三格。geben、zeigen、schenken 常有一个第三格接收者与一个第四格物件。回答动词支配的是哪种补足关系。',
      chart: [
        '按动词记对象',
        ['常见结构', '例句核心', '对象'],
        [
          ['第四格', 'jemanden fragen', '该人是第四格'],
          ['第三格', 'jemandem antworten', '该人是第三格'],
          [
            '第三格和第四格',
            'jemandem einen Plan zeigen',
            '接收者第三格，计划第四格',
          ],
          ['体验者', 'jemandem gefallen', '体验者第三格，喜欢的东西作主语'],
        ],
      ],
      method:
        '先找谓语及本句的用法，再按词典搭配定格。确定是谁在做动作或什么事物触发感受。在 Das Bild gefällt mir. 里，画作触发喜欢，Bild 是主语，mir 是体验者。最后把冠词或代词换成该格。',
      examples: [
        [
          'Die Lehrerin fragt den Schüler. Der Schüler antwortet der Lehrerin.',
          '老师问学生。学生回答老师。',
          'fragen 配第四格，Schüler 阳性，用 den。',
          'antworten 配第三格，Lehrerin 阴性，用 der。',
        ],
        [
          'Die Schuhe gefallen mir, aber sie passen mir nicht.',
          '我喜欢这些鞋，但它们不合我的脚。',
          'Schuhe 是主语，动词随复数。',
          'gefallen 和 passen 在这里都用第三格表示体验者。',
        ],
        [
          'Lina schenkt ihrem Bruder einen Stift.',
          '莉娜送给弟弟一支笔。',
          '弟弟是第三格接收者，用 ihrem。',
          '笔是被送出的物件，用 einen。',
        ],
      ],
      pitfalls:
        '不能把所有中文「给」翻成第三格。例如「给他打电话」是 ich rufe ihn an。不要按位置把句首的一切看成主语，Mir gefällt der Pullover. 中 mir 是前置的第三格，der Pullover 是主语。',
      recap:
        '把关键动词和对象格当作一条词条，如 jemanden fragen、jemandem helfen。双对象再分角色。',
    },
    [
      [
        'c01',
        '我们要帮助那位男乘客。Wir helfen ___ Fahrgast.',
        'dem',
        'den',
        'der',
        'helfen 要求第三格，Fahrgast 阳性。',
      ],
      [
        'c02',
        '给一位男同事打电话，已知是哪位。Ich rufe ___ Kollegen an.',
        'den',
        'dem',
        'der',
        'anrufen 要求第四格，Kollege 阳性。',
      ],
      [
        'c03',
        'Mia schenkt mir ein Heft. 哪一项是第三格接收者？',
        'mir',
        'Mia',
        'ein Heft',
        'mir 是「给我」的接收者。',
      ],
      [
        'f04',
        'Klara begegnet ___ Nachbarin.（定指）',
        'der',
        'begegnen 后用第三格。',
      ],
      [
        'f05',
        'Tom fragt ___ Verkäuferin nach dem Preis.（定指）',
        'die',
        'fragen 的被询问者第四格，阴性为 die。',
      ],
      [
        'f06',
        'Diese Lampe gehört ___.（属于我，代词）',
        'mir',
        'gehören 要体验或持有人的第三格。',
      ],
      [
        'f07',
        'Lina zeigt ___ Bruder das Zimmer.（她自己的弟弟）',
        'ihrem',
        '第三格阳性物主形式 ihrem。',
      ],
      [
        'f08',
        'Der Mantel gefällt ___.（您，敬称）',
        'Ihnen',
        'gefallen 的体验者第三格 Ihnen。',
      ],
      [
        'f09',
        'Ich kenne ___ Fahrer.（定指，阳性）',
        'den',
        'kennen 要直接对象，阳性第四格 den。',
      ],
      [
        'f10',
        'Die Kinder folgen ___ Hund.（定指）',
        'dem',
        'folgen 的跟随对象用第三格。',
      ],
      [
        'f11',
        'Passt dir das Hemd? 换成「适合他」。Passt ___ das Hemd?',
        'ihm',
        'passen 的这里用第三格，er 对应 ihm。',
      ],
      [
        'c12',
        '为什么说 Mir gefallen die Schuhe. 而非 gefällt？',
        '主语 die Schuhe 是复数',
        'Mir 是复数主语',
        '因为句首先出现 Mir',
        '句首的 mir 仍是第三格，变位看 Schuhe。',
      ],
      [
        'f13',
        'Wir bestellen ___ Kaffee.（一杯，der Kaffee）',
        'einen',
        'bestellen 配第四格，阳性不定冠词 einen。',
      ],
      [
        'o14',
        '以 Uns 开头，排「我们喜欢这个座位」，再放动词。',
        ['uns', 'gefällt', 'der Platz.'],
        'Uns 是体验者，主语 Platz 为单数。',
      ],
    ],
  ),
  unit(
    'inseparable-verbs',
    [
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
      'https://grammis.ids-mannheim.de/progr%40mm/6762',
    ],
    {
      start:
        'anrufen 可以拆成 ruft … an，besuchen 却不会拆成 sucht … be。认出不可分前缀有两个用途：把现在时写成一个词，也能看懂为什么 viele 分词不像 gemacht 那样带 ge-。',
      rule: 'be-、emp-、ent-、er-、ge-、miss-、ver-、zer- 构成的常见动词通常保持前缀和主干相连，重音一般不在前缀。不可分动词的第二分词不在外面加 ge-，但强、弱结尾照该动词的类型。',
      chart: [
        '主句变位和第二分词',
        ['词', '现在时', '第二分词'],
        [
          ['bezahlen', 'sie bezahlt', 'bezahlt'],
          ['verstehen', 'sie versteht', 'verstanden'],
          ['entdecken', 'sie entdeckt', 'entdeckt'],
          ['aufmachen（可分，对照）', 'sie macht … auf', 'aufgemacht'],
        ],
      ],
      method:
        '先辨词条里这个意思的前缀类型。变位时写成一体，再按主语给词干变位。造完成时先记分词是否保留 ge-，再决定 -t、-en 或词干变化。单独的 -ieren 动词也常不加 ge-，例如 studiert，但它不是这个前缀机制。',
      examples: [
        [
          'Er bezahlt heute die Rechnung.',
          '他今天支付账单。',
          'bezahlen 前缀 be- 不可分。',
          '整个 bezahlt 在主句第二位。',
        ],
        [
          'Lena hat die Nachricht verstanden.',
          '莉娜听懂了这条消息。',
          'ver- 不可分，不写 geverstanden。',
          'verstehen 是强变化，完整分词是 verstanden。',
        ],
        [
          'Der Bus fährt um sieben ab, aber wir verpassen ihn.',
          '公交车七点发车，但我们赶不上。',
          'abfahren 是可分动词，有右端 ab。',
          'verpassen 不可分，前缀和变位部分放在同一个词里。',
        ],
      ],
      pitfalls:
        'über-/unter-/um- 可有不同重音和意思，不能只靠拼写一眼分类。例如 übersetzen 表「翻译」时不拆，umsteigen 表「换乘」时拆。选对词义后按词典标记处理。',
      recap: '先认前缀与词义，再看现在时是否分开、分词是否用 ge-。',
    },
    [
      [
        'c01',
        '表示「她支付」的一体词形？',
        'Sie bezahlt.',
        'Sie zahlt be.',
        'Sie bezahlen.（她一个人）',
        'be- 不可分，主语 sie 单数用 bezahlt。',
      ],
      [
        'c02',
        'verstehen 的第二分词？',
        'verstanden',
        'geverstanden',
        'versteht',
        'ver- 不加 ge-，强变化分词 verstanden。',
      ],
      [
        'c03',
        '哪一项是可分动词？',
        'auspacken',
        'entdecken',
        'versuchen',
        'auspacken 可分，另两词常见前缀不分。',
      ],
      [
        'f04',
        'Lena ___ die Frage.（erklären，现在时）',
        'erklärt',
        'er- 不可分，整个词变位为 erklärt。',
      ],
      [
        'f05',
        'Wir haben das Buch ___.（bestellen）',
        'bestellt',
        'be- 不加 ge-，弱变化分词 bestellt。',
      ],
      [
        'f06',
        'Der Wind hat die Plane ___.（zerreißen）',
        'zerrissen',
        'zer- 不加 ge-，reißen 分词词干为 riss-。',
      ],
      [
        'f07',
        'Das Team hat einen Fehler ___.（entdecken）',
        'entdeckt',
        'ent- 不分，不加 ge-。',
      ],
      [
        'f08',
        'Selin ___ heute den Text.（übersetzen，翻译）',
        'übersetzt',
        '「翻译」用法不可分。',
      ],
      [
        'f09',
        'Er hat es noch einmal ___.（wiederholen，重复）',
        'wiederholt',
        '「重复」的 wiederholen 不可分。',
      ],
      [
        'f10',
        'Mia ___ die Aufgabe allein.（versuchen，现在时）',
        'versucht',
        'ver- 与 suchen 保持相连。',
      ],
      [
        'f11',
        'Wir haben in Bonn ___.（studieren）',
        'studiert',
        '-ieren 分词通常不带 ge-。',
      ],
      [
        'c12',
        '转车应用哪句？',
        'Wir steigen in Mainz um.',
        'Wir umsteigen in Mainz.',
        'Wir umsteigt in Mainz.',
        'umsteigen 在此可分，um 到末尾。',
      ],
      [
        'o13',
        '以 Heute 开头排「今天米娅读懂了这则通知」，用现在时，最后放阅读对象。',
        ['heute', 'versteht', 'Mia', 'den Hinweis.'],
        'versteht 一体变位，第二个成分。',
      ],
    ],
  ),
]
