import { unit } from './unit'

export default [
  unit(
    'adjective-comparison',
    [
      'https://grammis.ids-mannheim.de/fragen/134',
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/3667',
    ],
    {
      start:
        '找一条更快的路线，或者说两只包一样重，要先确定比较的是差异、相同还是一个范围里最突出的一项。德语用不同的词形和连接词把这三种关系说清。',
      rule: '相同程度用 so + 原级 + wie，比较差异用比较级 + als。比较级通常加 -er，最高级用 -(e)st；独立表语常见 am …-(e)sten，名词前用最高级词干加普通定语词尾。gut、viel、gern 等需记特殊形式。',
      chart: [
        '几组有代表性的形式',
        ['原级', '比较级', '句末常用最高级'],
        [
          ['schnell', 'schneller', 'am schnellsten'],
          ['alt', 'älter', 'am ältesten'],
          ['gut', 'besser', 'am besten'],
          ['viel', 'mehr', 'am meisten'],
          ['gern', 'lieber', 'am liebsten'],
        ],
      ],
      method:
        '先问比谁、比什么、是不是相同。相同先用原级，不要写 so schneller。对比只变一个性质可用 -er + als。最高级先定比较范围，如「三条路线里」，再决定它是单独描述（am kürzesten）还是名词前修饰（die kürzeste Route）。',
      examples: [
        [
          'Der Zug ist schneller als der Bus.',
          '火车比公交车快。',
          '快的程度不同，用 schnell 加 -er。',
          '与 der Bus 比较，标准书面用 als。',
        ],
        [
          'Die rote Tasche ist so leicht wie die blaue.',
          '红包和蓝包一样轻。',
          '同样轻，用原级 leicht，不加 -er。',
          'wie 引出省略 Tasche 的比较对象。',
        ],
        [
          'Von den drei Wegen ist dieser am kürzesten.',
          '三条路线里，这条最短。',
          '范围是三条路线，选最高级。',
          '单独述说性质，用 am kürzesten。名词前则可说 der kürzeste Weg。',
        ],
      ],
      pitfalls:
        '单音节并不必然变音，alt→älter 而 schnell→schneller。hoch 的比较形式是 höher，最高 am höchsten。地区口语里可听到 größer wie，课程的标准书面形式用 größer als。最高级形成后仍可能再受名词词尾规则。',
      recap:
        '相同 so … wie，差异比较级 + als，最高级先定范围和位置。遇到高频特殊形式直接查词。',
    },
    [
      [
        'c01',
        '比较两条路，第二条更短。Der zweite Weg ist ___ der erste.',
        'kürzer als',
        'kurz als',
        'kürzer wie',
        '有差异用比较级 kürzer，加 als。',
      ],
      [
        'c02',
        '一样贵。Die Karte ist so teuer ___ die andere.',
        'wie',
        'als',
        'desto',
        '相同程度用 so … wie。',
      ],
      [
        'c03',
        '哪项是 gut 的最高级表语？',
        'am besten',
        'am gutesten',
        'am bessersten',
        'gut 的两级为 besser 和 am besten。',
      ],
      [
        'f04',
        'Der Abend ist ___ als der Morgen.（kalt）',
        'kälter',
        'kalt 变音并加 -er。',
      ],
      [
        'f05',
        'Die Lampe ist so ___ wie die alte.（hell）',
        'hell',
        '相同用原级。',
      ],
      [
        'f06',
        'Mia fährt ___ mit dem Zug als mit dem Auto.（gern）',
        'lieber',
        'gern 的比较级为 lieber。',
      ],
      [
        'f07',
        'Von allen Zimmern gefällt mir dieses am ___.（gut）',
        'besten',
        'am 加 besten。',
      ],
      [
        'f08',
        'Das Regal ist ___ als die Kommode.（hoch）',
        'höher',
        'hoch 的比较级是 höher。',
      ],
      [
        'f09',
        'Wir brauchen ___ Zeit als gedacht.（viel）',
        'mehr',
        'viel 的比较级 mehr。',
      ],
      [
        'f10',
        'Das ist die ___ Lösung.（schnell，最高级作定语）',
        'schnellste',
        '最高级词干 schnellst-，阴性第一格定语 -e。',
      ],
      [
        'f11',
        'Von den drei Tassen ist diese am ___.（groß）',
        'größten',
        'groß 的最高级是 am größten。',
      ],
      [
        'c12',
        '哪句中最高级在名词前？',
        'Der kürzeste Weg führt am See vorbei.',
        'Dieser Weg ist am kürzesten.',
        'Der Weg ist kürzer als der andere.',
        'kürzeste 修饰名词 Weg，使用定语形式。',
      ],
      [
        'c13',
        '哪句明确说数量更多？',
        'Im Mai hatten wir mehr Gäste als im April.',
        'Wir hatten so viele Gäste wie im April.',
        'Im Mai kamen genauso viele Gäste.',
        'mehr + als 表有差异且更多。',
      ],
      [
        'o14',
        '以 Das Rad 开头排成「这辆车和前面那辆一样重」。',
        ['das Rad', 'ist', 'so schwer', 'wie das vordere.'],
        '相同程度的结构 so schwer wie。',
      ],
    ],
  ),
  unit(
    'pronoun-dative',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/terms/view/1897',
    ],
    {
      start:
        '把书递给邻居后，不必每句都重说 dem Nachbarn。德语可以用 ihm。和第四格的人称代词相比，第三格形态常出现在接受者、体验者以及 mit 等第三格介词之后。',
      rule: '第三格人称代词是 mir、dir、ihm、ihr、ihm、uns、euch、ihnen，正式形式 Ihnen。词尾从名词短语转为独立代词后需要重新选形，不能给第四格代词加字母猜第三格。',
      chart: [
        '人称的两种宾语形式',
        ['回指', '第四格', '第三格'],
        [
          ['ich / du', 'mich / dich', 'mir / dir'],
          ['er / sie / es', 'ihn / sie / es', 'ihm / ihr / ihm'],
          ['wir / ihr', 'uns / euch', 'uns / euch'],
          ['sie / Sie', 'sie / Sie', 'ihnen / Ihnen'],
        ],
      ],
      method:
        '先确认谁的角色，再用代词替换。若是 mit 的宾语直接使用第三格。赠送句先找被送的是哪个，剩下谁是接收者，接收者常用第三格。gefallen 情况下，喜欢东西的人是第三格体验者。',
      examples: [
        [
          'Mia braucht den Stift. Ich gebe ihn ihr.',
          '米娅需要这支笔。我把笔给她。',
          'ihn 回指阳性的 Stift，表示物件，第四格。',
          'ihr 回指 Mia，是第三格接收者。两个无重读代词常第四格在前。',
        ],
        [
          'Das ist mein Nachbar. Ich spreche oft mit ihm.',
          '这是我的邻居。我经常和他聊天。',
          'mit 要求第三格。',
          'Nachbar 是阳性单数，替换成 ihm。',
        ],
        [
          'Gefällt Ihnen der Platz, Frau Roth?',
          '罗特女士，您喜欢这个座位吗？',
          'Platz 是主语，动词单数。',
          '敬称的第三格是 Ihnen，句中也大写。',
        ],
      ],
      pitfalls:
        'ihr 既可能是「她」的第三格，也可能是主格「你们」或物主限定词，必须看它在句中的角色。uns 与 euch 两格同形，不能据词形判断。和一位好友说话用 dir，不用第三人称 ihr。',
      recap: '先按动词/介词定格，再按被回指的人、物和敬称选形。',
    },
    [
      [
        'c01',
        '「和我一起」用哪一项？',
        'mit mir',
        'mit mich',
        'mit ich',
        'mit 后用第三格 mir。',
      ],
      [
        'c02',
        '对福格特先生说「我给您看照片」。Ich zeige ___ das Foto.',
        'Ihnen',
        'Sie',
        'ihnen',
        '敬称第三格用大写 Ihnen。',
      ],
      [
        'c03',
        'Lina bekommt das Heft. Ich gebe es ___.',
        'ihr',
        'sie',
        'ihm',
        '接收者 Lina 对应阴性第三格 ihr。',
      ],
      [
        'f04',
        'Ich bin müde. Kannst du ___ helfen?（指我）',
        'mir',
        'helfen 要第三格。',
      ],
      [
        'f05',
        'Du hast Geburtstag. Ich schenke ___ ein Buch.',
        'dir',
        '对一位熟人说话，接收者 dir。',
      ],
      [
        'f06',
        'Das Kind wartet. Wir zeigen ___ den Weg.',
        'ihm',
        'Kind 是中性，第三格 ihm。',
      ],
      [
        'f07',
        'Die Gäste sind da. Bitte antworte ___.（指客人们）',
        'ihnen',
        '复数第三格 ihnen。',
      ],
      [
        'f08',
        'Wir warten hier. Kommst du zu ___?（指我们）',
        'uns',
        'zu 要第三格，wir 的第三格 uns。',
      ],
      [
        'f09',
        'Ihr sitzt dort. Die Lehrerin bringt ___ die Hefte.',
        'euch',
        '接收者为 ihr，第三格 euch。',
      ],
      [
        'f10',
        'Die Kundin fragt nach dem Preis. Ich antworte ___.',
        'ihr',
        'Kundin 阴性单数，antworten 配第三格。',
      ],
      [
        'c11',
        'Sie 找的是他。下面哪项能接 suchen？',
        'Sie sucht ihn.',
        'Sie sucht ihm.',
        'Sie sucht er.',
        'suchen 的对象用第四格 ihn。',
      ],
      [
        'o12',
        '以 Heute 开头排成「今天我把它给你」，你是熟人，物件用 es 先于接收者。',
        ['heute', 'gebe', 'ich', 'es', 'dir.'],
        'es 表直接对象，dir 表接收者。',
      ],
    ],
  ),
  unit(
    'pronoun-demonstrative',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/terms/view/1897',
    ],
    {
      start:
        '两把伞摆在一起时，你可以说 Diesen nehme ich.，用指示词单独指向某一把。也可以说 diesen Schirm，把名词说出来。这个知识点既要选择对象，也要按句中角色给「这个」变形。',
      rule: 'dieser／diese／dieses 可放在名词前作指示限定词，也可独立代替名词短语。词尾基本按定冠词相应的性数格：der→dieser，den→diesen，dem→diesem。口语还常用独立的 der、die、das 来对比已知对象。',
      chart: [
        'dies- 的三种常用格',
        ['格', '阳性', '阴性', '中性', '复数'],
        [
          ['第一', 'dieser', 'diese', 'dieses', 'diese'],
          ['第四', 'diesen', 'diese', 'dieses', 'diese'],
          ['第三', 'diesem', 'dieser', 'diesem', 'diesen'],
        ],
      ],
      method:
        '先看你指的是哪一个，再找它在新句里的角色。即使省掉名词，也要用该名词的性数；格来自新出现的动词或介词。比如 dieser Tisch 在前一句作主语，下一句 Ich nehme diesen. 要重新判第四格。',
      examples: [
        [
          'Dieser Schirm ist klein. Diesen nehme ich.',
          '这把伞很小。我就拿这把。',
          '第一句带名词 Schirm，阳性作主语用 dieser。',
          '第二句省去 Schirm，nehmen 需要第四格，用 diesen。',
        ],
        [
          'Mit dieser Karte kommen Sie ins Museum.',
          '您用这张卡可以进博物馆。',
          'Karte 阴性，mit 给出第三格。',
          'dieser 在这里不是阳性主格。',
        ],
        [
          'Sind das die neuen Schlüssel? Die brauche ich.',
          '那些是新钥匙吗？我需要那些。',
          '第二句 Die 指已知道的复数对象，不再跟名词。',
          'brauche 的对象第四格复数仍是 die。',
        ],
      ],
      pitfalls:
        '不能在同一普通名词前叠放 der dieser Schirm。独立的 das 在 Das ist neu. 可指整个情形，不总等于一个中性名词。jen- 多在书面或明显对照里用，日常指现场对象先掌握 dies-。',
      recap: '指明对象 → 定性数和新句的格 → 决定说出名词还是让指示词独立。',
    },
    [
      [
        'c01',
        '指眼前的阳性 Schirm，作主语。',
        'dieser Schirm',
        'diesen Schirm',
        'diesem Schirm',
        '阳性主格指示限定词 dieser。',
      ],
      [
        'c02',
        'Ich nehme ___ Rucksack.（明确指这一个）',
        'diesen',
        'dieser',
        'diesem',
        '阳性第四格 diesen。',
      ],
      [
        'c03',
        '哪句中 Die 是独立代词？',
        'Die nehme ich.',
        'Die rote Tasse ist hier.',
        'Die Tasse passt.',
        'Die 独立占用整段名词位置。',
      ],
      [
        'f04',
        '___ Tasche gehört Lea.（这只包，句首）',
        'Diese',
        '阴性主格 diese。',
      ],
      [
        'f05',
        'Ich schreibe mit ___ Stift.（这支，阳性）',
        'diesem',
        'mit 需要第三格，阳性 diesem。',
      ],
      [
        'f06',
        'Bitte nimm ___ Heft hier.（这本，中性）',
        'dieses',
        '中性第四格 dieses。',
      ],
      [
        'f07',
        'Ich komme mit ___ Schuhen gut zurecht.（这些鞋）',
        'diesen',
        '复数第三格 diesen。',
      ],
      [
        'f08',
        '___ Bücher dort sind neu.（指这些书）',
        'Diese',
        '复数作主语，句首 Diese。',
      ],
      [
        'f09',
        'Welche Jacke? Ich nehme ___.（指这一件，省略阴性 Jacke）',
        'diese',
        '阴性单数第四格用 diese。',
      ],
      [
        'f10',
        'Von ___ Liste fehlen zwei Seiten.（这份，阴性）',
        'dieser',
        'von 后用阴性第三格 dieser。',
      ],
      [
        'c11',
        '„Das war nett.“ 这里 Das 可以指什么？',
        '前面发生的一件事',
        '只能指中性名词',
        '必须指人',
        '独立 das 可以回指一件事或情形。',
      ],
      [
        'o12',
        '以 Diesen 开头排成「我今天需要这个」，指阳性名词，不再写名词。',
        ['diesen', 'brauche', 'ich', 'heute.'],
        'diesen 作第四格对象提前，brauche 仍第二。',
      ],
    ],
  ),
  unit(
    'pronoun-indefinite',
    [
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/3810',
      'https://grammis.ids-mannheim.de/fragen/4332',
    ],
    {
      start:
        '规则告示常说 Man kann hier bar zahlen.，无需指定谁。门外响了也许说 Jemand wartet.，但没有人来是 Niemand kommt.。三者都谈人，所承担的任务不同。',
      rule: 'man 泛指一般人，只作主语并搭配第三人称单数。jemand 表一个身份未说明的人，niemand 表没有任何人。两者作第一格主语无词尾，第四格可 jemand(en)／niemand(en)，第三格可 jemand(em)／niemand(em)，标准语中有带尾和无尾形式。',
      chart: [
        '先分指向再看词形',
        ['目的', '作主语', '作第四格／第三格'],
        [
          ['一般规则', 'man', '一般改用 einen／einem'],
          ['某个人', 'jemand', 'jemand(en)／jemand(em)'],
          ['无人', 'niemand', 'niemand(en)／niemand(em)'],
        ],
      ],
      method:
        '先判断是一般规律、存在未知者，还是没有人。选 man 时检查它是不是主语。用 jemand 或 niemand 时找动词或介词给的格，先练带词尾的常用形式，也能认出不带尾的用法。',
      examples: [
        [
          'Hier darf man bis acht arbeiten.',
          '这里可以工作到八点。',
          '规则不指定某个人，使用 man。',
          'man 配第三人称单数 darf。',
        ],
        [
          'Ich brauche jemanden für die Schicht.',
          '这个班次我需要找个人。',
          '需要的是某个未确指的人，用 jemand。',
          'brauche 的直接对象是第四格，jemanden 是带词尾的形式。',
        ],
        [
          'Wir haben niemandem die Nummer gegeben.',
          '我们没有把号码给任何人。',
          '接收者第三格，否定存在用 niemandem。',
          '既已表达没有人，普通句子不再重复加 nicht。',
        ],
      ],
      pitfalls:
        'man 和 Mann 拼写意义不同。man 常译成「人们／可以」，动词仍用单数。niemand 指人，nichts 指事情或物。不要用 man 表示一个刚按门铃、身份未知的具体对象。',
      recap:
        '一般人用 man，某个人用 jemand，没有人用 niemand。宾语的格由句子决定。',
    },
    [
      [
        'c01',
        '「在这里可以买票」，不特指人。Hier kann ___ Fahrkarten kaufen.',
        'man',
        'Mann',
        'jemand（某个具体的人）',
        '规则用泛指主语 man。',
      ],
      [
        'c02',
        '发现楼道站着一个身份不明的人。___ wartet im Flur.',
        'Jemand',
        'Niemand',
        'Man（泛指规则）',
        '某个人存在但身份未知，用 Jemand。',
      ],
      [
        'c03',
        '「没有人来了」对应哪项？',
        'Niemand ist gekommen.',
        'Jemand ist gekommen.',
        'Nichts ist gekommen.（指人）',
        'niemand 否定人，不用 nichts。',
      ],
      [
        'f04',
        'Hier ___ man nicht parken.（dürfen）',
        'darf',
        'man 是第三人称单数。',
      ],
      [
        'f05',
        'Ich suche ___.（寻某个人，jemand 的第四格，接受带或不带词尾）',
        ['jemanden', 'jemand'],
        'jemanden 和 jemand 都可作第四格。',
      ],
      [
        'f06',
        'Sie hilft ___.（不帮任何人，接受带或不带词尾）',
        ['niemandem', 'niemand'],
        'helfen 支配第三格，niemandem 和 niemand 均可。',
      ],
      [
        'f07',
        'Hast du mit ___ gesprochen?（某个人，jemand）',
        ['jemandem', 'jemand'],
        'mit 支配第三格，可带或不带尾。',
      ],
      [
        'f08',
        '___ weiß die Antwort.（没人知道，填句首）',
        'Niemand',
        '否定人作主语用 Niemand。',
      ],
      [
        'f09',
        '在这里一般怎么付钱？Wie bezahlt ___ hier?',
        'man',
        '询问一般人的方式，man 作主语。',
      ],
      [
        'f10',
        'Wir haben ___ getroffen.（没遇到任何人）',
        ['niemanden', 'niemand'],
        'treffen 配第四格，两个形式均可。',
      ],
      [
        'c11',
        '哪个词否定的是物或事？',
        'nichts',
        'niemand',
        'jemand',
        'nichts 对应 nothing，另外两词指人。',
      ],
      [
        'o12',
        '以 Hier 开头排成「这里可以用卡付款」，用泛指主语，mit 短语放动作原形前。',
        ['hier', 'kann', 'man', 'mit Karte', 'zahlen.'],
        'man 泛指用户，kann 单数。',
      ],
    ],
  ),
]
