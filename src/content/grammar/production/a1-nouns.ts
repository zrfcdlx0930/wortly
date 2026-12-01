import { unit } from './unit'

export default [
  unit(
    'articles-indefinite',
    ['https://www.goethe.de/ins/de/de/prf/grm.html'],
    {
      start:
        '在跳蚤市场，你可以先说 Hier ist ein Radio.（这儿有一台收音机。）如果桌上没有收音机，就说 Hier ist kein Radio. 中文常靠「一台」或「没有」表达这层意思，德语可以把信息放进名词前的小词里。',
      rule: '不定冠词 ein／eine 常把一个尚未指明的单数可数对象引入谈话。kein 是否定限定词，否定这类名词，也可以否定本来不带冠词的复数或物质名词。表内先练第一格主语和第四格直接对象。',
      chart: [
        '第一格与第四格',
        ['格与用途', '阳性', '阴性', '中性', '复数'],
        [
          ['第一格', 'ein / kein', 'eine / keine', 'ein / kein', '— / keine'],
          [
            '第四格',
            'einen / keinen',
            'eine / keine',
            'ein / kein',
            '— / keine',
          ],
        ],
      ],
      method:
        '先决定意思：是某个新对象、已知对象，还是没有这个对象。若是初次介绍且单数可数，选 ein 类。表示没有，选 kein 类。再看数量、单数词性和格。Ich suche … 的寻找对象常用第四格，因此阳性要变成 einen 或 keinen。',
      examples: [
        [
          'Im Regal steht ein Glas. Das Glas ist leer.',
          '架子上有一只玻璃杯。那只杯子是空的。',
          '第一个 Glas 是第一次提到，中性单数主语，用 ein。',
          '第二句继续说同一只杯子，因此换成定冠词 das。',
        ],
        [
          'Mila kauft einen Schal, aber keine Stiefel.',
          '米拉买一条围巾，但不买靴子。',
          'Schal 是阳性单数，作 kauft 的直接对象，所以是一条 einen Schal。',
          'Stiefel 在这里是复数。否定复数用 keine。',
        ],
        [
          'Wir haben kein Brot mehr.',
          '我们没有面包了。',
          '这里 Brot 指作为食物的面包，不是在数一条条面包。',
          '肯定句可说 Wir haben Brot.，否定名词有无用 kein Brot。',
        ],
      ],
      pitfalls:
        'ein 只和单数搭配。说「买一些梨」可用 Wir kaufen Birnen. 表示不买梨则为 Wir kaufen keine Birnen. 已知名词一般保留定冠词，用 nicht 否定相关动作或选择，例如 Ich kaufe den Mantel nicht. 不能把「这件外套」直接换成 keinen Mantel 而认为意思完全相同。',
      recap:
        '先定新旧或有无，再看名词的数量、性与格。练习从第一格辨认开始，随后补第四格、复数和有无对照。',
    },
    [
      [
        'c01',
        '初次介绍一只钟。Im Zimmer steht ___ Uhr.（阴性）',
        'eine',
        'ein',
        'die',
        '首次引入的阴性单数主语用 eine。',
      ],
      [
        'c02',
        '表示「这里没有公交站」。Hier ist ___ Haltestelle.（阴性）',
        'keine',
        'kein',
        'eine',
        '否定一个阴性名词，第一格用 keine。',
      ],
      [
        'c03',
        '首次询问有没有一把剪刀。Ich brauche ___ Schere.',
        'eine',
        'ein',
        'die',
        'Schere 为阴性，第四格仍为 eine。',
      ],
      [
        'f04',
        'Nora sucht ___ Stift.（随便一支，der Stift）',
        'einen',
        'Stift 为阳性，sucht 的对象用第四格 einen。',
      ],
      [
        'f05',
        'Ich finde ___ Schlüssel.（一把也没找到，阳性单数）',
        'keinen',
        '第四格阳性否定形式是 keinen。',
      ],
      [
        'f06',
        'Dort ist ___ Schild.（那儿有一块告示牌，das Schild）',
        'ein',
        '单数中性主语用 ein。',
      ],
      [
        'f07',
        'Für das Rezept haben wir ___ Eier.（一个鸡蛋也没有）',
        'keine',
        'Eier 是复数，否定用 keine。',
      ],
      [
        'f08',
        'Zum Frühstück trinke ich ___ Milch.（不喝牛奶）',
        'keine',
        'Milch 是阴性物质名词，此处用 keine 否定牛奶。',
      ],
      [
        'c09',
        'Ich nehme ___ Teller, egal welchen.（不指定哪一个）',
        'einen',
        'keinen',
        'den',
        'Teller 阳性第四格，不指定哪一个用 einen。',
      ],
      [
        'c10',
        '「我不买这件外套」怎样说？',
        'Ich kaufe diese Jacke nicht.',
        'Ich kaufe keine Jacke.',
        'Ich kaufe nicht Jacke.',
        '否定购买特指物品的动作，保留 diese Jacke。',
      ],
      [
        'f11',
        'Eine Katze sitzt vor der Tür. ___ Katze ist schwarz.（第二次指同一只）',
        'Die',
        '第二句同一只猫已知，阴性主语用 die，句首大写。',
      ],
      [
        'f12',
        'Im Büro stehen ___ Stühle.（没有椅子，复数）',
        'keine',
        '第一格复数否定形式仍为 keine。',
      ],
      [
        'o13',
        '以 Wir 开头，排成「我们今天不买西红柿」。把 heute 放在购买对象前。',
        ['wir', 'kaufen', 'heute', 'keine Tomaten.'],
        'Tomaten 是复数，用 keine 表示不买这类东西。',
      ],
    ],
  ),
  unit(
    'noun-plural',
    [
      'https://www.duden.de/deklination',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        '看到 der Apfel 和 die Äpfel，你遇到的是同一个词的一只和多只。菜单、清单和报数都需要从单数找到复数。德语的复数不统一加 s，最好和冠词一起记成词条的一部分。',
      rule: '名词的「数」区分一个和多个。复数形式可能增加词尾、改变词干里的元音（a→ä、o→ö、u→ü），也可能形式相同。有确定对象时，第一格和第四格的复数定冠词都是 die。带数字或泛指时常不加冠词。',
      chart: [
        '常见复数形态',
        ['变化', '单数', '复数'],
        [
          ['-e', 'der Tag', 'die Tage'],
          ['-er 和变音', 'das Buch', 'die Bücher'],
          ['-n 或 -en', 'die Blume / die Tür', 'die Blumen / die Türen'],
          ['-s', 'das Foto', 'die Fotos'],
          ['不加词尾', 'der Schlüssel', 'die Schlüssel'],
          ['只变音', 'der Apfel', 'die Äpfel'],
        ],
      ],
      method:
        '先看数量词或动词：zwei、drei 通常带复数；sind／liegen 等形式也能提供线索。再查名词词条的复数，别从性别直接推。最后看是否特指这批东西。两把钥匙是 zwei Schlüssel，特指这几把钥匙是 die Schlüssel。Apfel 变为 Äpfel 时只改元音，末尾原来已有 -el。',
      examples: [
        [
          'Auf dem Tisch liegen zwei Hefte. Die Hefte sind neu.',
          '桌上放着两个本子。这些本子是新的。',
          'Heft 的复数 Hefte 加 -e，前面的 zwei 给出数量。',
          '第二句说回这两个本子，加定冠词 die，动词用复数 sind。',
        ],
        [
          'Ich backe gern mit Äpfeln. Heute kaufe ich drei Äpfel.',
          '我喜欢用苹果烘焙。今天我买三个苹果。',
          '词典复数是 Äpfel。第二句中的 drei 直接搭配这个复数。',
          '第一句 mit 要求第三格，因此 Äpfeln 有额外的 -n。这不是词典复数本身。',
        ],
        [
          'Der Schlüssel ist hier. Die Schlüssel sind hier.',
          '这把钥匙在这里。这些钥匙在这里。',
          'Schlüssel 自身没有换词尾。',
          '冠词与动词都变化：der / ist 到 die / sind。',
        ],
      ],
      pitfalls:
        '阴性单数和第一、第四格复数都可能用 die。die Blume 是一朵，die Blumen 是多朵。不能一看到 die 就猜复数。不是所有 -er 词都没有复数尾巴，也不是所有中性名词都加 -er，例如 das Foto → die Fotos。',
      recap:
        '背词时记「单数定冠词＋名词＋复数」。做题时同时找数量、名词形式和冠词，再检查动词。',
    },
    [
      [
        'c01',
        '选择 das Foto 的复数。',
        'die Fotos',
        'die Fotoen',
        'die Föter',
        'Foto 的惯用复数是 Fotos。',
      ],
      [
        'c02',
        '在 Die Tür ist offen. 中，Die 是什么？',
        '阴性单数冠词',
        '复数冠词',
        '中性单数冠词',
        'Tür 是单数，ist 也对应单数。',
      ],
      [
        'c03',
        '选择 der Schlüssel 的定指复数。',
        'die Schlüssel',
        'die Schlüsseln',
        'der Schlüssel',
        'Schlüssel 复数名词形式相同，第一格复数冠词换 die。',
      ],
      [
        'f04',
        'Ich brauche drei ___.（das Heft，练习本）',
        'Hefte',
        'Heft 的复数加 -e。',
      ],
      [
        'f05',
        'Wir sehen zwei ___.（die Blume，花）',
        'Blumen',
        '词尾 -e 的 Blume 复数加 -n。',
      ],
      [
        'f06',
        'Im Korb liegen vier ___.（der Apfel，苹果）',
        'Äpfel',
        'Apfel 变音成 Äpfel，不另加词尾。',
      ],
      [
        'f07',
        'Ich lese zwei ___.（das Buch，书）',
        'Bücher',
        'Buch 的复数是 Bücher，含变音和 -er。',
      ],
      [
        'f08',
        '___ Pakete sind da.（那几件包裹到了，填定冠词）',
        'Die',
        'Pakete 为复数主语，定冠词 die 在句首大写。',
      ],
      [
        'f09',
        'Heute sind drei ___ frei.（das Zimmer，房间）',
        'Zimmer',
        'Zimmer 单复数名词形式相同。',
      ],
      [
        'f10',
        'Auf dem Tisch stehen sechs ___.（das Glas，玻璃杯）',
        'Gläser',
        'Glas 的复数为 Gläser，有变音和 -er。',
      ],
      [
        'c11',
        '哪一句说的是几扇相同的窗户？',
        'Die Fenster sind neu.',
        'Das Fenster ist neu.',
        'Die Tür ist neu.',
        'Fenster 形式相同，die 和 sind 一起标明复数。',
      ],
      [
        'o12',
        '排成「这几支笔都在这里」。以表示笔的名词短语开头。',
        ['die Stifte', 'sind', 'hier.'],
        'Stifte 为复数，die Stifte 作主语，动词用 sind。',
      ],
    ],
  ),
  unit(
    'noun-accusative',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=2',
    ],
    {
      start:
        '「狗看见男孩」和「男孩看见狗」用了相同的两个名词。德语有时可以把对象放到句首来强调，所以不能总靠先后辨认谁在做什么。冠词变化能提供一条额外线索。',
      rule: '主语通常与动词的人称和单复数搭配，用第一格。许多动词的直接对象用第四格，例如 sehen 看见、kaufen 买、suchen 找。教材也把第四格称宾格。阳性单数在第一、第四格的冠词差别最明显。',
      chart: [
        '从主语形式换到直接对象形式',
        ['名词', '第一格', '第四格'],
        [
          ['阳性', 'der Mantel / ein Mantel', 'den Mantel / einen Mantel'],
          ['阴性', 'die Tasche / eine Tasche', 'die Tasche / eine Tasche'],
          ['中性', 'das Paket / ein Paket', 'das Paket / ein Paket'],
          ['复数', 'die Stifte', 'die Stifte'],
        ],
      ],
      method:
        '先找变位动词，再问「谁在找、买或看」。例如 Ich suche … 的主语是 ich。问「找谁或什么」，找出对象。然后看对象的性和数，按第四格查表。阳性才出现 der→den 或 ein→einen。对象虽可以提前，格仍由角色决定。',
      examples: [
        [
          'Der Hund sieht den Jungen.',
          '狗看见了男孩。',
          'sieht 的主语是 der Hund。',
          'Junge 是看见的对象。den 标第四格，Jungen 另外有名词变化，后面会专门练。',
        ],
        [
          'Den Ball findet Mia im Garten.',
          '球，米娅在花园里找到了。',
          'Den Ball 是提前的寻找对象，冠词 den 标明它是阳性第四格。',
          '主语是 Mia。句首的位置没有把 Ball 变成主语。',
        ],
        [
          'Ich bestelle eine Suppe und ein Wasser.',
          '我要一份汤和一杯水。',
          'bestelle 的两个直接对象分别是 Suppe 和 Wasser。',
          '阴性 eine 与中性 ein 在第四格和第一格相同。这里 ein Wasser 指一份饮用水。',
        ],
      ],
      pitfalls:
        '不要把所有在动词后面的词都当第四格。Das ist ein Mantel. 的 ein Mantel 用来说明主语是什么，跟 kaufen 等动词的对象不同。部分动词要求第三格，例如 helfen。学习新动词时把搭配一起记。',
      recap:
        '找动词 → 找主语、直接对象 → 按格和词性选冠词。先掌握阳性变化，再练冠词不变和对象提前。',
    },
    [
      [
        'c01',
        'Lina repariert ___ Radio.（定指，das Radio）',
        'das',
        'den',
        'dem',
        'Radio 是中性单数，第四格定冠词 das。',
      ],
      [
        'c02',
        'Paul trägt ___ Mantel.（定指，阳性）',
        'den',
        'der',
        'dem',
        'tragen 的对象阳性单数，第四格用 den。',
      ],
      [
        'c03',
        'Den Kaffee trinkt Ben. 谁喝咖啡？',
        'Ben',
        'Kaffee',
        '无法判断',
        '咖啡带阳性第四格 den，Ben 是主语。',
      ],
      [
        'f04',
        'Am Bahnhof suche ich ___ Ausgang.（定指，der Ausgang）',
        'den',
        'Ausgang 为阳性，是 suchen 的直接对象。',
      ],
      [
        'f05',
        'Tina braucht ___ Koffer.（不定指，der Koffer）',
        'einen',
        '阳性第四格不定冠词为 einen。',
      ],
      [
        'f06',
        'Sie bestellt ___ Suppe.（不定指，die Suppe）',
        'eine',
        '阴性第四格形式为 eine。',
      ],
      [
        'f07',
        'Er öffnet ___ Fenster am Ende des Flurs.（定指，das Fenster）',
        'das',
        '中性第四格定冠词和第一格一样。',
      ],
      [
        'f08',
        'Das ist ___ Computer.（不定指，der Computer）',
        'ein',
        'sein 后的名词说明主语是什么，用第一格 ein。',
      ],
      [
        'f09',
        'Wir besuchen ___ Nachbarn.（指那位男邻居，der Nachbar）',
        'den',
        'besuchen 要直接对象，阳性第四格 den。',
      ],
      [
        'f10',
        'Samira zeichnet ___ Häuser auf diesem Foto.（定指，复数）',
        'die',
        '第四格复数定冠词 die，不因看起来像阴性而改变。',
      ],
      [
        'c11',
        'Ich helfe dem Mann. dem 表示什么？',
        'helfen 的第三格搭配',
        '第四格阳性',
        '第一格阳性',
        'helfen 要求第三格，这里是 dem。',
      ],
      [
        'o12',
        '排成「那块蛋糕我今天买」，以蛋糕短语开头，副词 heute 放句末。',
        ['den Kuchen', 'kaufe', 'ich', 'heute.'],
        'Kuchen 是直接对象用 den，kaufe 在第二位，主语 ich 在后。',
      ],
    ],
  ),
]
