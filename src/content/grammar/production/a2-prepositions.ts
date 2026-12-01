import { unit } from './unit'

export default [
  unit(
    'preposition-dat',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/vggf/2262?termini=both',
    ],
    {
      start:
        '说「坐地铁」「来自学校」或「从同事那里拿到」时，关系不同，所选介词也不同。mit、aus、von、bei 固定要求第三格。即使介词表示方向，也不能套用移动就第四格。',
      rule: 'mit 表同伴、工具或交通方式，aus 表从某内部出来、出处或材料，von 表来自某人、某处或出发点，bei 表在某人或某机构所在地等。它们都用第三格。其他常见第三格介词还有 nach、zu、seit。',
      chart: [
        '四个高频关系',
        ['关系', '介词', '短语'],
        [
          ['工具／同伴', 'mit', 'mit dem Fahrrad / mit dir'],
          ['来源内部／材质', 'aus', 'aus der Küche / aus Holz'],
          ['来自某人', 'von', 'von der Kollegin / vom Arzt'],
          ['在某人处', 'bei', 'bei einem Freund / beim Arzt'],
        ],
      ],
      method:
        '先选关系，再变后面的词组。von dem 常缩为 vom，bei dem 缩成 beim。选 aus 和 von 时看强调的是从里面出来，还是从那处／那个人回来。表示来源国家也常用 aus，不带冠词时不一定看得到格。',
      examples: [
        [
          'Mira kommt aus der Bibliothek. Das Buch ist von Leon.',
          '米拉从图书馆出来。书是莱昂给的。',
          'aus 把图书馆看作出发的内部。',
          'von 表来源于人。',
        ],
        [
          'Wir fahren mit der U-Bahn zum Markt.',
          '我们乘地铁去市场。',
          'mit 表交通方式，Bahn 阴性第三格 der。',
          '去市场用 zu，zu dem 合成 zum。',
        ],
        [
          'Ich war beim Arzt und komme gerade vom Arzt.',
          '我刚才在医生那里，现在刚从那里回来。',
          'bei 表所在，von 表出发点。',
          '同一个阳性第三格 dem 可分别缩成 beim 和 vom。',
        ],
      ],
      pitfalls:
        'von der Schule 和 aus der Schule 在特定情境都可能自然，重点分别是从该地点回来与从内部出来。mit 后的人称代词用 mir、dir 等，不能用 mich、dich。',
      recap: '按关系选介词，固定查第三格，最后检查缩合与复数名词尾。',
    },
    [
      [
        'c01',
        '「用这把钥匙」（阳性单数）',
        'mit dem Schlüssel',
        'mit den Schlüssel',
        'mit der Schlüssel',
        'mit 后用第三格 dem。',
      ],
      [
        'c02',
        '礼物明确从莉娜那里来。Das Paket ist ___ Lina.',
        'von',
        'aus',
        'bei',
        '人作为来源常用 von。',
      ],
      [
        'c03',
        '桌子由木头制成。Der Tisch ist ___ Holz.',
        'aus',
        'mit',
        'bei',
        '材料关系常用 aus。',
      ],
      [
        'f04',
        'Ich komme gerade ___ der Küche heraus.（从里面出来）',
        'aus',
        'aus 指内部来源。',
      ],
      [
        'f05',
        'Wir sprechen ___ ihr über den Termin.（和她）',
        'mit',
        'mit 用于同伴或交谈对象。',
      ],
      [
        'f06',
        'Paul arbeitet ___ dieser Firma.（在这家公司任职）',
        'bei',
        '雇主位置常用 bei。',
      ],
      [
        'f07',
        'Der Zettel ist ___ der Lehrerin.（便条来自女老师）',
        'von',
        'von 表人作为来源。',
      ],
      [
        'f08',
        'Ich fahre mit ___ Rad.（定指，das Rad）',
        'dem',
        '中性第三格 dem。',
      ],
      [
        'f09',
        'Wir warten ___ Eingang.（bei 与阳性定冠词缩合）',
        'beim',
        'bei dem → beim。',
      ],
      [
        'f10',
        'Ich komme gerade ___ Zahnarzt.（从医生处回来，用 von 缩合）',
        'vom',
        'von dem → vom。',
      ],
      [
        'f11',
        'Nora reist mit zwei ___.（普通复数 Freunde）',
        'Freunden',
        'mit 后是第三格复数，Freunde 加 -n。',
      ],
      [
        'c12',
        '哪个表示「与他一起」？',
        'mit ihm',
        'mit ihn',
        'mit er',
        '第三格阳性代词 ihm。',
      ],
      [
        'o13',
        '以 Heute 开头排「今天我和她一起坐车」，同伴短语放在主语后。',
        ['heute', 'fahre', 'ich', 'mit ihr.'],
        'mit 要求第三格 ihr。',
      ],
    ],
  ),
  unit(
    'two-way-prepositions',
    [
      'https://grammis.ids-mannheim.de/vggf/2262?termini=both',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        '把书放到桌上，和书本来就在桌上，都会用 auf。德语有一组能接第三或第四格的介词。要看短语表示已有位置，还是动作建立了新的空间关系。',
      rule: 'an、auf、hinter、in、neben、über、unter、vor、zwischen 在空间用法中随位置或方向改变格。问 Wo? 的既有位置通常用第三格，问 Wohin? 的新位置或方向用第四格。动作本身是否在动不决定格。',
      chart: [
        '同一介词的两类关系',
        ['介词', '位置 Wo', '新位置 Wohin'],
        [
          ['in', 'im Regal liegen', 'ins Regal legen'],
          ['auf', 'auf dem Tisch stehen', 'auf den Tisch stellen'],
          ['an', 'an der Wand hängen', 'an die Wand hängen'],
          [
            'zwischen',
            'zwischen den Stühlen sitzen',
            'zwischen die Stühle setzen',
          ],
        ],
      ],
      method:
        '圈出介词短语，用整句检验它回答「在哪里发生」还是「把什么放向哪里」。im Park laufen 是在公园内部跑，in den Park laufen 是跑进公园。再按格查冠词，常见缩合 in dem→im、in das→ins、an dem→am、an das→ans。',
      examples: [
        [
          'Die Katze läuft im Zimmer. Dann läuft sie in den Flur.',
          '猫在房间里跑，然后跑进走廊。',
          '前一句跑动地点已在房间里，用第三格。',
          '走廊是新目标空间，阳性第四格 den。',
        ],
        [
          'Ich stelle die Tasche neben den Stuhl. Jetzt steht sie neben dem Stuhl.',
          '我把包放到椅子旁。现在它在椅子旁。',
          'stellen 建立了新位置。',
          'stehen 描述已经形成的位置。',
        ],
        [
          'Das Bild hängt an der Wand. Den Kalender hänge ich an die Tür.',
          '画挂在墙上。我把日历挂到门上。',
          '状态位置用第三格 der。',
          '要挂到哪里用第四格 die。',
        ],
      ],
      pitfalls:
        'fahren 也能在某空间内部发生，仍可能用第三格。不能把问法用于所有固定搭配，denken an 等抽象组合要另记。zu 再有方向也固定跟第三格。',
      recap: '空间短语表示位置还是新关系，再查格。抽象固定搭配查词条。',
    },
    [
      [
        'c01',
        '孩子已经在公园里跑。Die Kinder laufen ___.',
        'im Park',
        'in den Park',
        'in der Park',
        '跑步地点在公园内，用第三格。',
      ],
      [
        'c02',
        '把画挂到这面墙上。Häng das Bild ___.',
        'an die Wand',
        'an der Wand',
        'an dem Wand',
        '新位置用第四格，Wand 阴性。',
      ],
      [
        'c03',
        '哪句说明包已经在椅子下？',
        'Die Tasche liegt unter dem Stuhl.',
        'Ich lege die Tasche unter den Stuhl.',
        'Ich trage die Tasche zum Stuhl.',
        'liegt 表位置，用第三格。',
      ],
      [
        'f04',
        'Das Fahrrad steht vor ___ Haus.（定指，中性）',
        'dem',
        '既有位置用第三格。',
      ],
      [
        'f05',
        'Stell den Eimer vor ___ Haus.（定指，中性）',
        'das',
        '放到门前建立新位置，用第四格 das。',
      ],
      [
        'f06',
        'Wir setzen uns zwischen ___ Stühle.（已知几把椅子）',
        'die',
        '坐到新位置用第四格复数 die。',
      ],
      [
        'f07',
        'Das Spielzeug liegt zwischen ___ Stühlen.',
        'den',
        '位置第三格复数 den。',
      ],
      [
        'f08',
        'Lina geht ___ Bad.（进入浴室，用 in 缩合）',
        'ins',
        'in das → ins。',
      ],
      [
        'f09',
        'Lina singt ___ Bad.（在浴室里，用 in 缩合）',
        'im',
        'in dem → im。',
      ],
      [
        'f10',
        'Omar stellt den Karton auf ___ Schrank.（定指，阳性）',
        'den',
        'Schrank 是目标，第四格。',
      ],
      [
        'f11',
        'Die Uhr hängt über ___ Tür.（定指，阴性）',
        'der',
        '位置用第三格 der。',
      ],
      [
        'c12',
        '哪里不能用空间 Wo/Wohin 辅助？',
        'an den Termin denken',
        'am Fenster sitzen',
        'ins Zimmer gehen',
        'denken an 是抽象动词搭配。',
      ],
      [
        'o13',
        '排成「我把笔放在本子旁」，以 Ich 开头，地点最后。',
        ['ich', 'lege', 'den Stift', 'neben das Heft.'],
        '放置后的新位置用第四格，中性 das。',
      ],
    ],
  ),
]
