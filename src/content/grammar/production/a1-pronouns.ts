import { unit } from './unit'

export default [
  unit(
    'pronoun-subject',
    ['https://www.goethe.de/ins/de/de/prf/grm.html'],
    {
      start:
        '说完 Das ist Ida.，下一句可以直接说 Sie arbeitet hier.。代词让你不必重复名字，也能标明说话者、听者和谈话对象。报名或和陌生人说话时，选错 du 与 Sie 还可能改变礼貌程度。',
      rule: '作主语的人称代词使用第一格。ich／wir 是说话者一方，du／ihr 是非正式的一个／多个听话者，er／sie／es 和复数 sie 指被提到的人或事物。正式称呼无论一位还是多位都用 Sie，句中也大写。',
      chart: [
        '主语人称及一个变位例',
        ['说的是谁', '代词', '与 wohnen 搭配'],
        [
          ['我 / 我们', 'ich / wir', 'ich wohne / wir wohnen'],
          ['你 / 你们（熟人）', 'du / ihr', 'du wohnst / ihr wohnt'],
          ['他、她、它', 'er / sie / es', 'er / sie / es wohnt'],
          ['他们 / 您、您们', 'sie / Sie', 'sie / Sie wohnen'],
        ],
      ],
      method:
        '先判断是否直接和那个人说话。直接称一位熟人用 du，多位熟人用 ihr，正式场合用 Sie。回指一个物品时，看词典中的名词词性，阳性用 er，阴性用 sie，中性用 es。已知多个对象用 sie，再配复数动词。',
      examples: [
        [
          'Der Bus ist spät. Er kommt erst um neun.',
          '公交车晚点，要到九点才来。',
          'der Bus 是阳性单数，回指 er。',
          'kommt 与 er 搭配。',
        ],
        [
          'Wo arbeiten Sie, Frau Weber?',
          '韦伯女士，您在哪里工作？',
          '直接与对方交谈并使用姓氏敬称，选 Sie。',
          '即使只称一位，动词仍用 arbeiten。',
        ],
        [
          'Nora und Sam sind da. Sie warten unten.',
          '诺拉与山姆到了，他们在楼下等。',
          '前句提到两人，第二句 Sie 是复数。',
          '句首所有形式都首字母大写，靠语境与 warten 区分。',
        ],
      ],
      pitfalls:
        '别因器物没有自然性别就一律用 es，例如 die Lampe → sie。句首的 Sie 可能是「她」「他们」或「您」。先用上下文区分说话对象，再看变位。和朋友正式程度不同，不能机械用书面大写替代 du。',
      recap:
        '直接称呼时先看关系和人数。回指时先看数量，再看一个名词的性，最后同步检查动词。',
    },
    [
      [
        'c01',
        '对两位熟人说「你们在这儿住」。用哪个主语？',
        'ihr',
        'du',
        'sie',
        '非正式称呼多个听话者用 ihr。',
      ],
      [
        'c02',
        '上一句说 die Lampe，下一句回指这盏灯用？',
        'sie',
        'es',
        'er',
        'Lampe 是阴性单数。',
      ],
      [
        'c03',
        '对一位陌生人用正式称呼。Wie heißen ___?',
        'Sie',
        'sie',
        'ihr',
        '正式称呼句中照样大写 Sie。',
      ],
      [
        'f04',
        'Für mich allein: ___ wohne in Bonn.（填主语）',
        'Ich',
        '说话者只代表自己，句首 Ich。',
      ],
      [
        'f05',
        'Mara und ich lernen zusammen. ___ lernen heute im Park.（继续指这两人）',
        'Wir',
        '说话者也在团体内，用 wir。',
      ],
      [
        'f06',
        'Das Fahrrad ist neu. Ist ___ teuer?（回指自行车）',
        'es',
        'Fahrrad 中性单数，代词 es。',
      ],
      [
        'f07',
        'Der Computer ist alt, aber ___ funktioniert.（继续指电脑）',
        'er',
        '阳性单数用 er。',
      ],
      [
        'f08',
        'Zwei Kinder warten dort. Heute bleiben ___ hier.（填句中的代词）',
        'sie',
        '第三人称复数在句中写 sie。',
      ],
      [
        'f09',
        'Ein Mann sagt zu seiner Freundin: Wo wohnst ___?（一位熟人）',
        'du',
        '直接与一位关系亲近的人说话用 du。',
      ],
      [
        'f10',
        'Guten Morgen, Frau Song. Arbeiten ___ heute hier?',
        'Sie',
        '正式称呼一位，形式 Sie。',
      ],
      [
        'c11',
        'Mila wohnt hier. Was meint Sie in „Sie arbeitet im Café.“?',
        '她，指 Mila',
        '他们',
        '对陌生人的您',
        '前文是一个人，arbeitet 也为单数。',
      ],
      [
        'o12',
        '以 Ihr 开头排「你们今天在家住」的陈述句，地点最后。',
        ['ihr', 'wohnt', 'heute', 'zu Hause.'],
        'ihr 需要 -t 形式 wohnt。',
      ],
    ],
  ),
  unit(
    'pronoun-accusative',
    ['https://www.goethe.de/ins/de/de/prf/grm.html'],
    {
      start:
        '谈话中说完 Ich sehe den Bus.，下一句可以说 Jetzt sehe ich ihn wieder.。「他／它」回指旧对象，但德语还要区分这个代词在做动作还是承受动作。第四格人称代词常用来替换 sehen、besuchen、anrufen 的直接对象。',
      rule: '先找动词和对象，再决定用哪个第四格形式。第一、第二人称单数以及阳性第三人称单数变化最明显。阴性 sie、中性 es 与复数 sie 第一格和第四格同形，角色仍然可以不同。',
      chart: [
        '从主语代词到第四格',
        ['主语形式', '第四格', '用在句子里'],
        [
          ['ich / du', 'mich / dich', 'Sie sieht mich. / Ich sehe dich.'],
          [
            'er / sie / es',
            'ihn / sie / es',
            'Ich finde ihn. / Ich suche sie. / Ich hole es.',
          ],
          ['wir / ihr', 'uns / euch', 'Mia besucht uns. / Ich frage euch.'],
          ['sie / Sie', 'sie / Sie', 'Wir kennen sie. / Ich rufe Sie an.'],
        ],
      ],
      method:
        '先分清谁做事、动作的直接对象是谁。若对象已经提到，用对应的代词取代整个名词短语，冠词不保留。回指单数看性，回指多个看数量。若是直接与对方说话，按 du、ihr 或 Sie 关系选 dich、euch 或 Sie。',
      examples: [
        [
          'Wo ist der Schlüssel? Ich finde ihn nicht.',
          '钥匙在哪里？我找不到它。',
          'finde 的主语是 ich。',
          '直接对象是已知的一把钥匙，Schlüssel 阳性，选择 ihn。',
        ],
        [
          'Die Nachbarn kommen morgen. Wir besuchen sie am Sonntag.',
          '邻居们明天来。星期天我们去拜访他们。',
          'wir 是拜访者。',
          '邻居在这里为复数，也是 besuchen 的第四格对象，选 sie。',
        ],
        [
          'Frau Sen, ich rufe Sie heute Abend an.',
          '森女士，我今晚给您打电话。',
          'anrufen 对象用第四格，敬称仍写 Sie。',
          'an 在框架末端，Sie 是被打电话的人。',
        ],
      ],
      pitfalls:
        '别把 er 直接放在动作对象位，应是 Ich sehe ihn.。也不要把中文「给你打电话」的「给」理解为一定第三格：anrufen 配第四格，helfen 才配第三格，例如 Ich helfe dir.。',
      recap:
        '判动作角色，再用对应的第四格代词替换整个已知对象。区分 dich / dir 和 ihn / ihm。',
    },
    [
      [
        'c01',
        'Der Schal ist teuer. Ich kaufe ___ trotzdem.',
        'ihn',
        'er',
        'ihm',
        'Schal 阳性，kaufen 的直接对象用 ihn。',
      ],
      [
        'c02',
        '将 „du“ 改为第四格来做宾语。',
        'dich',
        'dir',
        'du',
        'du 的第四格是 dich。',
      ],
      [
        'c03',
        '给两位好友打电话。Ich rufe ___ an.',
        'euch',
        'ihr',
        'Sie',
        'ihr 的第四格 euch。',
      ],
      [
        'f04',
        'Ich warte vor der Tür. Siehst du ___ schon?（指我）',
        'mich',
        'ich 对应第四格 mich。',
      ],
      [
        'f05',
        'Das Paket ist fertig. Bitte hol ___ ab.（其为中性）',
        'es',
        'das Paket 中性，第四格 es。',
      ],
      [
        'f06',
        'Die Lampe steht im Flur. Ich hole ___ gleich.',
        'sie',
        'die Lampe 为阴性，第四格 sie。',
      ],
      [
        'f07',
        'Wir kommen um acht. Kannst du ___ abholen?（指我们）',
        'uns',
        'wir 的第四格是 uns。',
      ],
      [
        'f08',
        'Frau Aydin, darf ich ___ kurz stören?（敬称）',
        'Sie',
        '正式称呼第四格 Sie，句中大写。',
      ],
      [
        'f09',
        'Die Karten sind hier. Ich brauche ___ heute Abend.（指这些票）',
        'sie',
        '复数人称代词的第四格是 sie。',
      ],
      [
        'f10',
        'Ich mag ___ sehr, Alex.（对一位熟人说话）',
        'dich',
        '直接称呼一位熟人，第四格用 dich。',
      ],
      [
        'c11',
        'Ich helfe ihm. 为什么不用 ihn？',
        'helfen 要求第三格',
        'ihn 只能指物',
        'ihm 是主语',
        '格看动词搭配，helfen 后用 ihm。',
      ],
      [
        'o12',
        '以 Morgen 开头排成「我明天给你打电话」，对一位熟人，分离前缀放句尾。',
        ['morgen', 'rufe', 'ich', 'dich', 'an.'],
        'anrufen 的对象用第四格，du 变 dich。',
      ],
    ],
  ),
  unit(
    'possessive',
    [
      'https://grammis.ids-mannheim.de/systematische-grammatik/373',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        '「我的手机」「她的包」「你们的钥匙」同时说了物品和它属于谁。德语的物主限定词前半部分指所有者，词尾则要看被拥有的名词。分开判断，可以避免把「她的」都写成 ihre。',
      rule: '先选词干。ich → mein，du → dein，er/es → sein，sie 单数或复数 → ihr，wir → unser，ihr → euer，正式 Sie → Ihr。词尾像 ein 类：第一格阳中性无尾，阴性与复数加 -e，第四格阳性加 -en。',
      chart: [
        '用 mein 演示两格',
        ['被拥有物品', '作主语', '作直接对象'],
        [
          ['阳性', 'mein Rucksack', 'meinen Rucksack'],
          ['阴性', 'meine Tasche', 'meine Tasche'],
          ['中性', 'mein Handy', 'mein Handy'],
          ['复数', 'meine Stifte', 'meine Stifte'],
        ],
      ],
      method:
        '问「谁的」确定词干，接着把注意力换到物品名词本身，查数量、词性和格。euer 有词尾时常写 eur-，如 eure Schuhe、euren Koffer。正式 Ihr 在句中也大写。Ihr 作句首也可能指「她的」或「他们的」，需看语境。',
      examples: [
        [
          'Mila sucht ihren Stift.',
          '米拉在找她的笔。',
          '所有者是 Mila，词干 ihr-。',
          'Stift 是阳性单数的直接对象，加 -en，即 ihren。',
        ],
        [
          'Ist das euer Regal? Ja, das sind auch unsere Bücher.',
          '这是你们的架子吗？是的，这些也是我们的书。',
          'Regal 是中性单数主语补足语，euer 无词尾。',
          'Bücher 为复数，对应 unsere。',
        ],
        [
          'Frau Wolf, ist das Ihre Tasche?',
          '沃尔夫女士，这是您的包吗？',
          '使用正式称呼，词干 Ihr-。',
          'Tasche 阴性单数，写 Ihre。',
        ],
      ],
      pitfalls:
        '注意所有者和物品不是同一个判断。sein Vater 与 seine Mutter 都可属于同一个人。区分它和 sein 作动词：Das ist sein Schlüssel. 的 ist 才是句里的「是」。如果名词没出现，独立代词可能另有形式，暂不套表。',
      recap: '词干回答「谁的」，词尾回答「什么物品，以及在句中什么格」。',
    },
    [
      [
        'c01',
        '皮娅在找她的阳性单数 Koffer。填词。Pia sucht ___ Koffer.',
        'ihren',
        'sein',
        'ihr',
        '所有者 Pia → ihr；阳性第四格加 -en。',
      ],
      [
        'c02',
        '「我们的两把钥匙」，作主语。',
        'unsere Schlüssel',
        'unser Schlüssel',
        'unsere Schlüsseln',
        '复数主格名词前用 unsere。',
      ],
      [
        'c03',
        '请问阁下，这是您的包吗？Ist das ___ Tasche, Frau Klein?',
        'Ihre',
        'ihre',
        'deine',
        '敬称词干 Ihr，阴性加 -e。',
      ],
      [
        'f04',
        'Ich finde ___ Handy nicht.（我的，das Handy）',
        'mein',
        '中性第四格无尾。',
      ],
      [
        'f05',
        'Luca trägt ___ Mantel.（他的，阳性）',
        'seinen',
        'er 对应 sein，阳性第四格加 -en。',
      ],
      [
        'f06',
        'Das Kind hat ___ Buch dabei.（孩子自己的，das Buch）',
        'sein',
        'das Kind 对应 es → sein，中性第四格无尾。',
      ],
      [
        'f07',
        'Ist das ___ Zimmer?（你们两位的，对熟人）',
        'euer',
        'ihr 对应 euer，中性单数主格无尾。',
      ],
      [
        'f08',
        'Wo sind ___ Schuhe?（你们两位的，对熟人）',
        'eure',
        'ihr 的物主词干 euer 加 -e 常为 eure。',
      ],
      [
        'f09',
        'Die Nachbarn verkaufen ___ Fahrrad.（他们的）',
        'ihr',
        '复数所有者 sie 用 ihr，中性第四格无尾。',
      ],
      [
        'f10',
        'Hast du ___ Stift dabei?（你自己的，阳性）',
        'deinen',
        'du → dein，阳性第四格需 -en。',
      ],
      [
        'f11',
        '___ Wohnung ist klein.（我们的，阴性，填句首）',
        'Unsere',
        'wir → unser，阴性第一格写 Unsere。',
      ],
      [
        'c12',
        'Ben sucht seine Tasche. seine 能否说明包的所有者是女性？',
        '不能，-e 来自 Tasche',
        '能，-e 表示女性所有者',
        '能，sein 指一位女士',
        'Ben 对应词干 sein，-e 根据阴性名词 Tasche。',
      ],
      [
        'o13',
        '排成「我今天要用我的背包」。以 Ich 开头，heute 紧跟动词。',
        ['ich', 'brauche', 'heute', 'meinen Rucksack.'],
        '所有者我用 mein，Rucksack 是阳性第四格，加 -en。',
      ],
    ],
  ),
]
