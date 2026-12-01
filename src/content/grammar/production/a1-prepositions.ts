import { unit } from './unit'

export default [
  unit(
    'preposition-time',
    [
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=3',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        '约见朋友时，「周二」「九点」「五月」都是时间，但德语用不同的介词。介词是放在时间、地点等短语前说明关系的小词。习惯把 am Dienstag、um neun、im Mai 作为整块记，很快就能读出安排。',
      rule: 'am 是 an dem，常接星期、日期和一天中的一段时间。um 常接钟点。im 是 in dem，常接月份、季节。日期用序数形式，如 am fünften Juni。von … bis … 表示时段的两端。',
      chart: [
        '约时间时选哪一种',
        ['要说的时间', '形式', '示例'],
        [
          [
            '星期、日期或一般时段',
            'am',
            'am Freitag / am zweiten Mai / am Nachmittag',
          ],
          ['钟点', 'um', 'um acht Uhr'],
          ['月份、季节', 'im', 'im September / im Frühling'],
          ['起止', 'von … bis …', 'von neun bis zwölf'],
          ['常用固定搭配', 'in der', 'in der Nacht'],
        ],
      ],
      method:
        '先问你想表达哪一种时间单位，而不是先翻译「在」。日期含月份时仍跟具体那一天走，如 am zehnten Juni。纯年份常可直接说 2027，不说 im 2027 作本课的标准形式。把日期和钟点并排即可，例如 am Freitag um acht。',
      examples: [
        [
          'Der Kurs beginnt am Montag um neun.',
          '课程周一九点开始。',
          'Montag 是星期，用 am。',
          'neun 是钟点，用 um。',
        ],
        [
          'Im Oktober wechseln wir den Raum.',
          '我们十月份换教室。',
          'Oktober 是月份，用 im。',
          '整个 Im Oktober 占句首一个成分，动词 wechseln 在第二位。',
        ],
        [
          'Die Bibliothek ist von zehn bis vier geöffnet.',
          '图书馆从十点到四点开门。',
          'von 给起点，bis 给终点。',
          '这里按钟点给范围，不需要重复 um。',
        ],
      ],
      pitfalls:
        '不要把一天里的时段与钟点混成一类。am Abend 是傍晚的一段时间，um acht 是八点。in der Nacht 是固定常见例外。heute、morgen、gestern、jeden Montag 多数情况直接使用，不在前面再加 am。',
      recap:
        '先分类：哪天和哪段用 am，几点用 um，哪月或季节用 im。再检查夜里与日期的固定写法。',
    },
    [
      [
        'c01',
        '约在星期四，用哪种短语？',
        'am Donnerstag',
        'im Donnerstag',
        'um Donnerstag',
        '星期前用 am。',
      ],
      [
        'c02',
        '「在十一月」怎样说？',
        'im November',
        'am November',
        'um November',
        '月份前用 im。',
      ],
      [
        'c03',
        '「在九点整」选哪项？',
        'um neun Uhr',
        'am neun Uhr',
        'im neun Uhr',
        '具体钟点使用 um。',
      ],
      ['f04', 'Treffen wir uns ___ Samstag?（星期六）', 'am', '星期搭配 am。'],
      [
        'f05',
        'Der Film beginnt ___ halb acht.（七点半）',
        'um',
        'halb acht 仍是一个钟点。',
      ],
      [
        'f06',
        'Wir fahren ___ Sommer ans Meer.',
        'im',
        '季节 Sommer 与 im 搭配。',
      ],
      [
        'f07',
        'Der Termin ist ___ dritten Juli.（7月3日）',
        'am',
        '日期用 am，加对应的序数形式。',
      ],
      [
        'f08',
        'Das Büro ist ___ acht bis zwölf offen.（从八点）',
        'von',
        'von 给出时段起点。',
      ],
      [
        'f09',
        'Wir warten bis ___ Uhr.（一直等到十一点，数字拼写）',
        'elf',
        'bis 给止点，这里直接接 elf Uhr。',
      ],
      [
        'f10',
        'Die Straßen sind ___ der Nacht ruhig.（夜里）',
        'in',
        '固定搭配 in der Nacht。',
      ],
      [
        'c11',
        '哪个是自然的日程表达？',
        'Morgen öffnet der Laden spät.',
        'Am morgen öffnet der Laden spät.（指明天）',
        'Um morgen öffnet der Laden spät.',
        'morgen 表明天时不用介词。',
      ],
      [
        'o12',
        '以 Am Dienstag 开头排「周二我十点工作」，钟点放句末。',
        ['am Dienstag', 'arbeite', 'ich', 'um zehn.'],
        '星期用 am，钟点用 um，变位放第二个成分。',
      ],
    ],
  ),
  unit(
    'preposition-place',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=4',
    ],
    {
      start:
        '找路会问 Wo bist du?（你在哪里？）或 Wohin gehst du?（你要去哪儿？）。德语不把这两句都用同一个地点搭配。先分当前位置和目的地，再看是某个人、某个服务点、城市还是家。',
      rule: 'nach 多接无冠词城市、国家或方向，也用于 nach Hause。zu 常接人和地点作为目的地，后面是第三格，zu dem → zum、zu der → zur。bei 表示在某人那里、某工作地点等，同样接第三格。in 可以说在某个内部或进入其中，系统的双向格变化在 A2 展开。',
      chart: [
        '日常路线的常见表达',
        ['要表达', '例子', '说明'],
        [
          ['去无冠词城市', 'nach Bonn', '没有冠词'],
          ['去找某个人', 'zu Mia', 'zu 接目的地'],
          ['去某个机构', 'zum Rathaus / zur Post', '名词前的第三格冠词缩合'],
          ['在某人那里', 'bei Mia / beim Arzt', 'bei dem → beim'],
          ['到家 / 在家', 'nach Hause / zu Hause', '一组固定搭配'],
        ],
      ],
      method:
        '先用 wo 或 wohin 问自己。若是往某人或服务点去，选 zu；若去无冠词城市，选 nach。若是已在某处与某人接触，bei 很常见。若明确说到空间的里面，比较 im Laden（在店里）和 in den Laden（走进店里）。',
      examples: [
        [
          'Ich fahre morgen nach Dresden.',
          '我明天去德累斯顿。',
          'Dresden 是这里不带冠词的城市名。',
          '表达前往这个城市，选择 nach。',
        ],
        [
          'Wir gehen zur Post. Danach sind wir bei Lina.',
          '我们去邮局，然后在莉娜那里。',
          '去邮局作为目的地用 zu。die Post 的第三格是 der Post，缩成 zur。',
          'bei Lina 表示在莉娜那里，而非趋向。',
        ],
        [
          'Mara geht nach Hause. Um acht ist sie zu Hause.',
          '玛拉回家。八点她在家。',
          'gehen 加 nach Hause 表回到家的方向。',
          'sein 加 zu Hause 表所在。',
        ],
      ],
      pitfalls:
        'nach 不是所有「去」的答案。国家名若惯有冠词，例如 die Schweiz，常说 in die Schweiz。zu 和 in 并非总能互换，zum Kino 指前往影院这个目的地，ins Kino 常表示进影院去看电影。题目用语境说明强调哪一层。',
      recap: '问位置还是方向 → 看目的地类别 → 查固定搭配或冠词。',
    },
    [
      [
        'c01',
        '从家去柏林市，用哪项？',
        'nach Berlin',
        'zu Berlin',
        'bei Berlin',
        '前往通常不带冠词的城市，用 nach。',
      ],
      [
        'c02',
        '人在朋友诺拉家。Ich bin ___.',
        'bei Nora',
        'zu Nora',
        'nach Nora',
        '表示在某人那里用 bei。',
      ],
      [
        'c03',
        '已经在家，怎样说？',
        'zu Hause',
        'nach Hause',
        'bei Hause',
        '当前位置固定说 zu Hause。',
      ],
      [
        'f04',
        'Nach der Arbeit gehe ich ___ Hause.（回家）',
        'nach',
        'nach Hause 表方向。',
      ],
      [
        'f05',
        'Wir fahren ___ München.（前往慕尼黑）',
        'nach',
        '城市前用 nach。',
      ],
      [
        'f06',
        'Timo ist gerade ___ der Ärztin.（在女医生那里）',
        'bei',
        '位置用 bei，此处 der 是阴性第三格。',
      ],
      [
        'f07',
        'Ich gehe ___ Zahnarzt.（去看牙医，用 zu 和冠词的缩合）',
        'zum',
        'zu dem 合为 zum。',
      ],
      [
        'f08',
        'Kommst du ___ Lea?（来莉娅这里，强调去找人）',
        'zu',
        '前往某人所在地用 zu。',
      ],
      [
        'f09',
        'Sie fährt ___ Post.（去邮局，用 zu 和冠词的缩合）',
        'zur',
        'zu der 合为 zur。',
      ],
      [
        'c10',
        '去瑞士，哪种搭配符合通常用法？',
        'in die Schweiz',
        'nach Schweiz',
        'bei die Schweiz',
        'Schweiz 带定冠词，方向说 in die Schweiz。',
      ],
      [
        'c11',
        '哪句明确强调「走进店里面」？',
        'Ich gehe in den Laden hinein.',
        'Ich bin beim Laden.',
        'Ich stehe im Laden.',
        'hinein 强调进入，使用 in den Laden。',
      ],
      [
        'o12',
        '排成「接下来我要去找安娜」，以 Danach 开头，地点放句末。',
        ['danach', 'gehe', 'ich', 'zu Anna.'],
        'zu Anna 是去找人，gehe 在第二位。',
      ],
    ],
  ),
  unit(
    'preposition-acc',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=4',
    ],
    {
      start:
        '从公园穿过去、给朋友买礼物、喝不加糖的饮料，都可以用一个短语说明关系。für、durch、ohne 在这些常见用法里固定要求第四格，不用为每个句子重新猜格。',
      rule: 'für 可表给谁、为了什么或适用对象，durch 常指出穿过何处，ohne 表示缺少什么，gegen 可表示反对或时间大约，um 可表示环绕或钟点。跟名词短语时，这几个常用介词要求第四格：阳性常见 den/einen，阴中和复数的定冠词表面与主语形式相同。',
      chart: [
        '小介词和第四格搭配',
        ['介词', '典型问法', '短语'],
        [
          ['für', '给谁或给什么', 'für den Besuch'],
          ['durch', '穿过哪里', 'durch den Tunnel'],
          ['ohne', '没有什么', 'ohne einen Plan / ohne Zucker'],
          ['gegen', '反对什么、约几点', 'gegen den Vorschlag / gegen acht'],
          ['um', '围绕什么、几点', 'um den Block / um acht'],
        ],
      ],
      method:
        '先根据中文任务选关系，再把介词后的词组整体按第四格处理。若短语用人称代词，选 mich、dich、ihn、sie 等第四格形式。泛指物质时，ohne Salz 里的 Salz 没用冠词，形式也不一定显出格。',
      examples: [
        [
          'Der Brief ist für den neuen Kollegen.',
          '这封信是给新同事的。',
          'für 表接收对象，要求第四格。',
          'Kollege 阳性，定冠词 den；Kollegen 是此名词的特殊变格。',
        ],
        [
          'Wir laufen durch die Unterführung.',
          '我们穿过地下通道。',
          'durch 标明路径。',
          'Unterführung 是阴性，第四格定冠词仍为 die。',
        ],
        [
          'Komm nicht ohne mich.',
          '别不带我就来。',
          'ohne 表缺少某人。',
          'ich 在第四格变为 mich。',
        ],
      ],
      pitfalls:
        '不用因表达地点就写第三格。durch den Tunnel 表路径，durch 决定格。für dich 与 mit dir 介词不同，格也不同。gegen acht 指大约八点，um acht 通常指八点这一钟点。',
      recap: '选关系词，再固定用第四格。遇到阳性冠词或人称代词就特别检查词形。',
    },
    [
      [
        'c01',
        '给这位老师（der Lehrer）：für ___ Lehrer。',
        'den',
        'dem',
        'der',
        'für 要求第四格，阳性定冠词 den。',
      ],
      [
        'c02',
        '「不带你」，直接与一位熟人说，用哪项？',
        'ohne dich',
        'ohne dir',
        'ohne du',
        'ohne 后用第四格 dich。',
      ],
      [
        'c03',
        '穿过隧道，用哪项？',
        'durch den Tunnel',
        'durch dem Tunnel',
        'für den Tunnel',
        '路径关系用 durch，阳性用 den。',
      ],
      ['f04', 'Das Geschenk ist ___ Tom.（送给汤姆）', 'für', '给谁用 für。'],
      [
        'f05',
        'Wir gehen durch ___ Tür neben dem Aufzug.（定指，阴性）',
        'die',
        'durch 要第四格，阴性用 die。',
      ],
      [
        'f06',
        'Ich bestelle Tee ___ Milch.（不加奶）',
        'ohne',
        'ohne 表不含某物。',
      ],
      [
        'f07',
        'Wer ist gegen ___ Plan?（反对这个计划，阳性）',
        'den',
        'gegen 后用第四格 den。',
      ],
      [
        'f08',
        'Die Kinder laufen um ___ Baum.（绕着这棵树，阳性）',
        'den',
        'um 后第四格。',
      ],
      [
        'f09',
        'Das ist für ___.（给我，代词）',
        'mich',
        'ich 的第四格是 mich。',
      ],
      [
        'f10',
        'Nora kommt gegen ___ Uhr.（大约七点，拼一位数）',
        'sieben',
        'gegen 表约略时间，直接修饰钟点。',
      ],
      [
        'c11',
        '约八点到，想明确「约」，用哪项？',
        'gegen acht',
        'um genau acht',
        'bis genau acht',
        'gegen 可表示约略。',
      ],
      [
        'o12',
        '以 Wir 开头排成「我们现在穿过公园」，路径放句末。',
        ['wir', 'gehen', 'jetzt', 'durch den Park.'],
        'durch 指路径，Park 是阳性第四格 den。',
      ],
    ],
  ),
]
