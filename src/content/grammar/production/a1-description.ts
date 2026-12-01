import { unit } from './unit'

export default [
  unit(
    'adjective-predicative',
    [
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/3627',
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=2',
    ],
    {
      start:
        '想告诉朋友「这张票很贵」或者「汤凉了」，先学一种不用背词尾的说法：Die Karte ist teuer. 德语把人或东西同状态连起来，状态词留在动词之后。然后再看它与放在名词前的说法有什么不同。',
      rule: '形容词描述性质、状态。作表语时，它通过 sein（是）、werden（变成）或 bleiben（保持）说明主语怎样，通常用原形，不随名词的性或复数加词尾。主语变复数，变的是动词。直接放在名词前作修饰语时，通常要加词尾。',
      chart: [
        '同一状态词，两种位置',
        ['表达任务', '例子', '考察位置'],
        [
          ['说明东西怎样', 'Die Prüfung ist schwer.', 'schwer 在 ist 后，表语'],
          [
            '说明东西变怎样',
            'Die Aufgaben werden schwer.',
            'schwer 在 werden 后，表语',
          ],
          [
            '限定是哪类东西',
            'eine schwere Prüfung',
            'schwere 在名词前，修饰 Prüfung',
          ],
        ],
      ],
      method:
        '先找形容词描写谁，再看它有没有和名词组成一个短语。若是 Die Prüfung ist …，先找主语和连接动词，表语用 schwer。若是 eine … Prüfung，形容词和 Prüfung 属于同一短语，进入后续词尾课。需要比较两件东西时，比较级仍要另外变形，不能从「表语无词尾」推出所有词形固定。',
      examples: [
        [
          'Der Raum ist hell. Die Räume sind hell.',
          '这个房间明亮。这些房间明亮。',
          '单数 ist 到复数 sind。',
          'hell 是表语，两个句子都用原形。',
        ],
        [
          'Die Suppe bleibt warm.',
          '汤还是热的。',
          'bleibt 表示维持原有的状态。',
          'warm 描写整份汤的状态，不在 Suppe 前。',
        ],
        [
          'Das ist eine kalte Suppe. Die Suppe ist kalt.',
          '这是一份冷汤。这份汤是凉的。',
          '第一句 kalte 紧挨名词组成名词短语，虽然句中也有 ist，仍用定语词尾。',
          '第二句 kalt 单独作为表语，用原形。',
        ],
      ],
      pitfalls:
        '不要只检查句中有没有 ist。Das ist ein neues Fahrrad. 中 neues 在 Fahrrad 前仍有词尾。要说「这辆车是新的」，用 Das Fahrrad ist neu.。gern 是表示乐意的副词，不能用在 Der Tee ist … 来描述茶的口味。',
      recap:
        '先确定形容词的位置和作用，再只对 sein、werden、bleiben 作人称变位。',
    },
    [
      [
        'c01',
        '房间明亮。Der Raum ist ___.（hell）',
        'hell',
        'heller（比较级）',
        'helle',
        '表语用原形 hell。',
      ],
      [
        'c02',
        '哪一句的 kalt 是表语？',
        'Das Wasser ist kalt.',
        'Das kalte Wasser steht hier.',
        'Ich trinke kaltes Wasser.',
        '在 ist 后独立说明水的状态，是表语。',
      ],
      [
        'c03',
        '哪一句说明温度发生变化？',
        'Der Tee wird kalt.',
        'Der Tee bleibt kalt.',
        'Der Tee ist kalt.',
        'werden 表示变得怎样。',
      ],
      [
        'f04',
        'Die Fenster sind ___.（offen，开着）',
        'offen',
        '主语复数改变 sind，形容词不加复数尾。',
      ],
      [
        'f05',
        'Die Milch bleibt ___.（frisch）',
        'frisch',
        'bleiben 后的表语仍用 frisch。',
      ],
      [
        'f06',
        'Das Kind ist ___.（müde）',
        'müde',
        'müde 自带词尾字母 e，这里使用原形。',
      ],
      [
        'f07',
        'Im Herbst werden die Tage ___.（kühl，使用原级）',
        'kühl',
        'werden 连结主语和新状态，kühl 不变格。',
      ],
      [
        'f08',
        'Der Bus ist ___.（voll）',
        'voll',
        'voll 描述汽车状态，用原形。',
      ],
      [
        'f09',
        'Meine Jacke ist ___.（nass）',
        'nass',
        'sein 后的 nass 是表语。',
      ],
      [
        'c10',
        '两张票都贵，哪句正确？',
        'Die Karten sind teuer.',
        'Die Karten ist teuer.',
        'Die Karten sind teure.',
        '复数选 sind，状态词用 teuer。',
      ],
      [
        'c11',
        '为什么 „Das ist ein guter Plan.“ 写 guter？',
        '它在 Plan 前修饰名词',
        'ist 要求形容词都加 -er',
        'Plan 是复数',
        'guter 是名词前定语，不是独立表语。',
      ],
      [
        'o12',
        '以 Die Schuhe 开头排成「这些鞋很轻」，sehr 紧挨形容词。',
        ['die Schuhe', 'sind', 'sehr leicht.'],
        'Schuhe 是复数，动词 sind，形容词 leicht 用原形。',
      ],
    ],
  ),
  unit(
    'present-time-reference',
    [
      'https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=3',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        'Morgen fahre ich nach Bonn. 的 fahre 是现在时，但事情明天才发生。德语的时间并不总由动词一种信息决定。学会把动词和时间词合看，就能读懂日程、习惯和眼下的行动。',
      rule: 'Präsens 指现在时词形，可描述此刻发生的事、当前状态、反复习惯及一般事实。如果有清楚的将来时间词或明确的计划语境，常用现在时说将来的安排。morgen 表「明天」，通常不需要再用 werden 才能表达将来。',
      chart: [
        '四种常读到的情景',
        ['情景', '线索', '例子'],
        [
          ['此刻', 'gerade / jetzt', 'Ich koche gerade.'],
          ['习惯', 'jeden / oft / immer', 'Ich koche oft.'],
          ['事实', '通常不需日期', 'Eis ist kalt.'],
          ['安排', 'morgen / nächste Woche', 'Morgen kochen wir zusammen.'],
        ],
      ],
      method:
        '先找明确的时间短语。jeden Dienstag 是重复，nächsten Dienstag 是下一次星期二。没有时间短语就找上下文：电话里的 Ich arbeite. 可指正在工作，职业话题里可指一般情况。写自己的安排时加时间锚点，变位照现在时的人称表。',
      examples: [
        [
          'Ich warte gerade am Eingang.',
          '我现在正在入口等。',
          'gerade 提示正在发生。',
          '动词 warte 跟 ich 搭配，不需要额外的「正在」词尾。',
        ],
        [
          'Jeden Samstag öffnet der Laden um zehn.',
          '这家店每周六十点开门。',
          'jeden Samstag 把事件定位为每周习惯。',
          'öffnet 形式与说今天开门时相同。',
        ],
        [
          'Am Freitag beginnt der Kurs um acht.',
          '星期五课程八点开始。',
          '已知时间表中 am Freitag 可指将来到的星期五。',
          'beginnt 的现在时形态本身不排斥将来的安排。',
        ],
      ],
      pitfalls:
        'am Morgen 是「在早晨」，morgen 是「明天」，Morgen 还可能只是句首大写。若讲普通的已结束往事，通常改用完成时或过去时，而不是见到 gestern 仍套本课。文学的历史现在时留给后续，不用于这组初级练习。',
      recap: '圈时间词 → 分辨正在、重复、事实、安排 → 动词仍按主语变位。',
    },
    [
      [
        'c01',
        'Ich telefoniere gerade. 描述哪种时间？',
        '正在打电话',
        '明天的安排',
        '每周习惯',
        'gerade 指此刻。',
      ],
      [
        'c02',
        'Wir treffen uns morgen. 描述哪种情景？',
        '未来安排',
        '昨天发生过',
        '物理常识',
        'morgen 指明天，现在时可描述安排。',
      ],
      [
        'c03',
        'Immer dienstags schwimmt er. 主要线索？',
        '每周重复',
        '一个明确的将来日',
        '眼下正在游',
        'immer dienstags 表示每周二都做。',
      ],
      [
        'f04',
        '请用一个词明确「现在」。Ich komme ___.（jetzt 或 gerade 中选 jetzt）',
        'jetzt',
        'jetzt 标明眼下。',
      ],
      [
        'f05',
        '___ fährt Lea nach Hamburg.（明天，置于句首）',
        'Morgen',
        'morgen 意为明天，放句首大写。',
      ],
      [
        'f06',
        'Wir ___ uns morgen vor der Schule.（现在时，treffen）',
        'treffen',
        '将来时间明确，主语 wir 可用现在时 treffen。',
      ],
      [
        'f07',
        'Jeden Freitag ___ Mia um sechs.（aufstehen：只填变位部分，末尾另有 auf）',
        'steht',
        'jeden Freitag 是重复，Mia 用 steht … auf。',
      ],
      [
        'f08',
        'Nächste Woche ___ der Unterricht.（现在时，beginnen）',
        'beginnt',
        '时间短语标明将来，课程单数用 beginnt。',
      ],
      [
        'c09',
        '哪个短语说的是「每个星期日」？',
        'jeden Sonntag',
        'nächsten Sonntag',
        'am kommenden Sonntag',
        'jeden 表每一个，对应习惯。',
      ],
      [
        'c10',
        '哪句通常可理解为一般事实？',
        'Wasser gefriert bei null Grad Celsius.',
        'Ich stehe gerade am Fenster.',
        'Morgen ziehe ich um.',
        '第一句描述通常条件下的物理现象。',
      ],
      [
        'c11',
        '故事里单纯说「昨天买了牛奶」，哪个是常用口语时态？',
        'Ich habe gestern Milch gekauft.',
        'Ich kaufe morgen Milch.',
        'Ich kaufe gerade Milch.',
        '已完成的昨天事件口语常用完成时。',
      ],
      [
        'o12',
        '以 Nächste Woche 开头排「下周课程开始」，把主语放在动词后。',
        ['nächste Woche', 'beginnt', 'der Kurs.'],
        '时间短语是第一个成分，动词仍用现在时。',
      ],
    ],
  ),
]
