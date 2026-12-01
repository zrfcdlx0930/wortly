import { unit } from './unit'

export default [
  unit(
    'relative-nom-acc',
    [
      'https://grammis.ids-mannheim.de/terminologie/611',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        'Den Mann kenne ich. Er wohnt oben. 可合成 Der Mann, der oben wohnt, ist mir bekannt. 关系从句把第二句变成名词的说明，常用来让听者认出人或事物。有人读到两个 der 就误以为它们在同一格。',
      rule: '先行词是被说明的名词。关系代词从它取得性和数，但自己的格在从句内定。第一格主语常用 der／die／das／die，第四格对象阳性才换 den。关系从句用逗号隔开，普通结构变位动词在最后。',
      chart: [
        '性数来自先行词，格来自从句',
        ['从句里的角色', '阳', '阴', '中', '复数'],
        [
          ['主语', 'der', 'die', 'das', 'die'],
          ['直接对象', 'den', 'die', 'das', 'die'],
        ],
      ],
      method:
        '把从句单独还原成短句。若先行词所代表的人在做事，代词多作主语。若另有一个主语对它做事，代词多作对象，再查动词所需的格。不要看先行词在主句是不是对象。最后把谓语移到末尾并加逗号。',
      examples: [
        [
          'Ich suche den Mann, der beim Eingang wartet.',
          '我在找那位在入口等候的男士。',
          'den Mann 在主句是 suchen 的对象。',
          '从句里是他等待，所以关系代词为主语 der。',
        ],
        [
          'Der Mantel, den du gestern gekauft hast, hängt hier.',
          '你昨天买的外套挂在这里。',
          '主句 Der Mantel 作主语。',
          '从句 du 才是主语，Mantel 是 gekauft 的对象，阳性第四格 den。',
        ],
        [
          'Die Ärztin, die wir angerufen haben, kommt gleich.',
          '我们打过电话的医生马上到。',
          'Ärztin 阴性单数。',
          'wir 打电话给她，die 是第四格。虽与阴性第一格同形，角色不同。',
        ],
      ],
      pitfalls:
        '中文可省掉主语或显式连接词，德语关系从句一般要保留关系成分。不要把主句格复制到从句。若从句是 helfen 一类第三格或带介词关系，另查相应课程。',
      recap: '找先行词定性数 → 单独读从句定格 → 遵守末位和逗号。',
    },
    [
      [
        'c01',
        'Ich grüße den Mann, ___ dort sitzt.',
        'der',
        'den',
        'dem',
        'Mann 阳性，从句里那个人在坐，是主语。',
      ],
      [
        'c02',
        'Der Mantel, ___ ich anprobiere, passt gut.',
        'den',
        'der',
        'dem',
        'ich 是试穿者，Mantel 是第四格对象。',
      ],
      [
        'c03',
        '哪一句关系代词是第四格？',
        'Die Frau, die wir sehen, wartet.',
        'Die Frau, die winkt, wartet.',
        'Die Frau, die arbeiten muss, wartet.',
        'wir 为主语，die 为 sehen 的对象。',
      ],
      [
        'f04',
        'Der Zug, ___ jetzt einfährt, kommt aus Mainz.',
        'der',
        'Zug 阳性，进入车站的是它，主格。',
      ],
      [
        'f05',
        'Sie trägt den Schal, ___ ich geschenkt habe.',
        'den',
        'ich 是主语，Schal 是被送出物。',
      ],
      [
        'f06',
        'Das Gerät, ___ ich repariert habe, läuft wieder.',
        'das',
        'Gerät 中性第四格为 das。',
      ],
      [
        'f07',
        'Die Bücher, ___ auf dem Regal liegen, gehören uns.',
        'die',
        'Bücher 复数主语，关系代词 die。',
      ],
      [
        'f08',
        'Die Karte, ___ du vermisst, liegt im Auto.',
        'die',
        'Karte 阴性第四格 die。',
      ],
      [
        'f09',
        'Ich nehme das Glas, ___ neben dem Teller steht.',
        'das',
        'Glas 中性，从句作主语。',
      ],
      [
        'f10',
        'Wo sind die Kinder, ___ ihr gesucht habt?',
        'die',
        'Kinder 复数第四格 die。',
      ],
      [
        'f11',
        'Er besucht den Kollegen, ___ früher hier gearbeitet hat.',
        'der',
        '主句第四格不影响从句主格。',
      ],
      [
        'f12',
        'Der Hund, ___ Lina gern fotografiert, schläft.',
        'den',
        'Lina 作主语，Hund 是第四格对象。',
      ],
      [
        'c13',
        '„die Frau, die das Kind sieht“ 为什么可能有两种分析？',
        '阴性主格和第四格同形，词序和语境要共同判断',
        'die 总是主语',
        'das Kind 总是宾语',
        '两个成分在主四格都同形，单靠形式可能不够。',
      ],
      [
        'f14',
        'Das ist der Ordner, ___ du gestern mitgebracht hast.',
        'den',
        'Ordner 阳性，从句中是第四格。',
      ],
      [
        'o15',
        '排从句「我们已经见过的男士」，只排逗号后的关系从句。',
        ['den', 'wir', 'schon', 'gesehen', 'haben'],
        'den 为见到的对象，完成时助动词 haben 在末。',
      ],
    ],
  ),
  unit(
    'relative-dat',
    [
      'https://grammis.ids-mannheim.de/terminologie/611',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        '说「我帮助过的那位女同事」要知道 helfen 的对象是第三格。关系代词不仅指回先行词，还必须符合从句自己的动词要求。B1 先学从句中没有前置介词的第三格对象。',
      rule: '第三格关系代词为 dem、der、dem、denen。动词如 helfen、danken、antworten、vertrauen 要第三格；geben、schenken 中接收者也常是第三格。复数关系代词是 denen，与冠词 den 不同。',
      chart: [
        '从句中作第三格对象',
        ['先行词', '形式', '例'],
        [
          ['阳性', 'dem', 'der Mann, dem ich helfe'],
          ['阴性', 'der', 'die Frau, der ich danke'],
          ['中性', 'dem', 'das Kind, dem er ein Buch gibt'],
          ['复数', 'denen', 'die Leute, denen wir antworten'],
        ],
      ],
      method:
        '先用普通问法还原：Ich danke wem? Ich danke der Frau. 再把该成分换成关系代词 der 并放从句开头。检查其性数仍来自先行词。动词在普通关系从句末，主句与从句各自保留自己的格分析。',
      examples: [
        [
          'Der Gast, dem ich den Weg gezeigt habe, bedankt sich.',
          '那位我指过路的客人道谢了。',
          'Gast 阳性。',
          '我给他指路，他是 zeigen 的接收者，用 dem。',
        ],
        [
          'Ich treffe die Nachbarin, der das Paket gehört.',
          '我见到那位包裹的女主人。',
          'gehören 的所属者用第三格，Nachbarin 阴性。',
          'das Paket 是从句的主语，gehört 与它搭配。',
        ],
        [
          'Die Reisenden, denen wir geholfen haben, sind angekommen.',
          '我们帮助过的旅客已经到了。',
          'Reisenden 为复数，helfen 要第三格。',
          '独立关系代词选 denen，不能只用冠词 den。',
        ],
      ],
      pitfalls:
        '不要见 der 就判作阳性。die Frau, der ich helfe 中 der 是阴性第三格。若从句关系由介词引入，例如 mit dem，介词也要跟关系代词一起用，后续课系统练习。',
      recap: '确认从句动词的第三格支配，再按先行词性数选 dem/der/dem/denen。',
    },
    [
      [
        'c01',
        'Der Mann, ___ ich danke, heißt Sam.',
        'dem',
        'den',
        'der',
        'danken 要第三格，Mann 阳性。',
      ],
      [
        'c02',
        'Die Frau, ___ ich geholfen habe, ist hier.',
        'der',
        'die',
        'dem',
        'helfen 要第三格，Frau 阴性。',
      ],
      [
        'c03',
        '复数第三格关系代词是哪项？',
        'denen',
        'den',
        'deren',
        'denen 是独立第三格复数关系代词。',
      ],
      [
        'f04',
        'Das Kind, ___ Nora ein Heft gibt, wartet.',
        'dem',
        '中性第三格，Kind 为接收者。',
      ],
      [
        'f05',
        'Die Leute, ___ der Film gefällt, bleiben.',
        'denen',
        'gefallen 的体验者第三格复数。',
      ],
      [
        'f06',
        'Ich kenne den Trainer, ___ sie vertraut.',
        'dem',
        'vertrauen 要第三格，Trainer 阳性。',
      ],
      [
        'f07',
        'Die Kundin, ___ er geantwortet hat, zahlt.',
        'der',
        'antworten 要第三格，Kundin 阴性。',
      ],
      [
        'f08',
        'Wir treffen den Jungen, ___ der Hund folgt.',
        'dem',
        'folgen 要第三格，Junge 阳性。',
      ],
      [
        'f09',
        'Die Freunde, ___ Lina geschrieben hat, sind im Urlaub.',
        'denen',
        '通信对象第三格复数。',
      ],
      [
        'f10',
        'Hier ist die Ärztin, ___ das Rad gehört.',
        'der',
        'gehören 的所属者第三格，阴性 der。',
      ],
      [
        'f11',
        'Das ist der Schüler, ___ die Lehrerin ein Buch leiht.',
        'dem',
        'Schüler 是借得书的人。',
      ],
      [
        'c12',
        '哪项正确区分 sehen 与 helfen？',
        'den ich sehe / dem ich helfe',
        'dem ich sehe / den ich helfe',
        'der ich sehe / der ich helfe（阳性先行词）',
        'sehen 第四格，helfen 第三格。',
      ],
      [
        'f13',
        'Die Katze, ___ das Futter schmeckt, frisst es auf.',
        'der',
        'schmecken 的体验者第三格，Katze 阴性。',
      ],
      [
        'o14',
        '排关系从句「我们给了他们提示」，先行词是复数。',
        ['denen', 'wir', 'den Hinweis', 'gegeben', 'haben'],
        'denen 表第三格接收者，谓语在末。',
      ],
    ],
  ),
  unit(
    'pronoun-da-wo',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/terms/view/1897',
    ],
    {
      start:
        'Worauf wartest du? – Darauf habe ich schon lange gewartet. 两个词都带 auf，却不用重复一整段事。用 da- 和 wo- 把介词与事物、经历或小句联系起来，能让会话更连贯。',
      rule: '问事或物时用 wo- 加介词，回答或回指用 da- 加介词。介词以元音开头常插 r，如 worauf/darauf、woran/daran。问人通常用介词 + wen/wem，回指人用介词 + 人称代词，如 auf ihn、mit ihr。',
      chart: [
        '先从动词找介词',
        ['原搭配', '问非人', '回指非人', '问人'],
        [
          ['warten auf', 'worauf', 'darauf', 'auf wen'],
          ['denken an', 'woran', 'daran', 'an wen'],
          ['arbeiten mit', 'womit', 'damit', 'mit wem'],
          ['abhängen von', 'wovon', 'davon', 'von wem'],
        ],
      ],
      method:
        '先查搭配，因为 da/wo 自己不告诉你应配哪个介词。再判断是否问人、是否回指已说过的内容。若介词元音开头，增加连接 r。要引出从句或不定式时，也可用 daran, dass … 或 darauf, … zu … 做指向标记。',
      examples: [
        [
          'Woran denkst du? – An den Termin. Ich denke oft daran.',
          '你在想什么？在想那个约定，我常想起它。',
          'denken an 固定配 an，非人问题用 woran。',
          '回答后回指这个约定用 daran。',
        ],
        [
          'Auf wen wartest du? – Auf meinen Bruder. Ich warte auf ihn.',
          '你在等谁？等我哥哥。我在等他。',
          '问人不用 worauf，用 auf wen。',
          'Bruder 阳性单数，第四格用 ihn。',
        ],
        [
          'Es hängt davon ab, ob der Zug fährt.',
          '这取决于火车开不开。',
          'abhängen von 的介词保存在 davon 里。',
          'ob 从句补出所指内容，ab 仍是独立主句的可分前缀。',
        ],
      ],
      pitfalls:
        '不是所有介词都能自由拼成 da- 或 wo- 形式，一些关系另有固定表达。woher 指从哪里，wovon 问源于什么。darauf 作介词副词时整词写，不能拆成 da auf。',
      recap: '查原搭配 → 判人还是事 → 选 wo 问、da 回指，元音开头别漏 r。',
    },
    [
      [
        'c01',
        'warten auf 问事情，选哪项？',
        'worauf',
        'woauf',
        'auf wem',
        'auf 以元音开头，连接 r。',
      ],
      [
        'c02',
        'denken an 回指刚提到的事。',
        'daran',
        'daan',
        'davon',
        'an 需要连接 r。',
      ],
      [
        'c03',
        '问「你在等谁？」',
        'Auf wen wartest du?',
        'Worauf wartest du?（非人）',
        'Auf wem wartest du?',
        '问人保留 auf＋第四格 wen。',
      ],
      [
        'f04',
        '___ hängt der Preis ab?（取决于什么，句首）',
        'Wovon',
        'abhängen von，非人用 Wovon。',
      ],
      [
        'f05',
        'Ich freue mich ___.（回指收到的消息；sich freuen über）',
        'darüber',
        'über 前接 r。',
      ],
      [
        'f06',
        '___ interessierst du dich?（对什么感兴趣，句首）',
        'Wofür',
        'sich interessieren für，无需 r。',
      ],
      [
        'f07',
        'Ich interessiere mich ___.（回指这门课；für）',
        'dafür',
        'dafür 回指事物。',
      ],
      ['f08', 'Mit ___ sprichst du?（和谁，问人）', 'wem', 'mit＋第三格 wem。'],
      [
        'f09',
        'Sprichst du über den Plan? – Ja, wir sprechen ___.',
        'darüber',
        '回指 Plan，über 变 darüber。',
      ],
      [
        'f10',
        '___ habt ihr das Werkzeug befestigt?（用什么，mit）',
        'Womit',
        '问工具用 Womit。',
      ],
      [
        'f11',
        'Sie rechnet ___, dass der Termin länger dauert.（rechnen mit）',
        'damit',
        'damit 引出后续内容。',
      ],
      [
        'f12',
        '___ erinnerst du dich?（想起什么；an）',
        'Woran',
        'an 以元音开头，使用 woran。',
      ],
      [
        'c13',
        '说「我在考虑她」，上文指一位女士。',
        'Ich denke an sie.',
        'Ich denke daran.',
        'Ich denke da an.（回指代词）',
        '回指人用介词 an＋人称代词。',
      ],
      [
        'f14',
        'Wir warten ___, dass die Tür aufgeht.（warten auf）',
        'darauf',
        'darauf 指向 dass 的补充内容。',
      ],
      [
        'o15',
        '上文提到报价。以 Davon 开头排「这取决于此」，使用 davon 和 das。',
        ['davon', 'hängt', 'das', 'ab.'],
        'davon 第一位，abhängen 的 ab 后置。',
      ],
    ],
  ),
]
