import { unit } from './unit'

export default [
  unit(
    'perfect-auxiliary',
    [
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/4186',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        '朋友问你昨天做了什么，日常谈话里常用现在完成时。Ich habe gekocht. 和 Ich bin nach Hause gegangen. 都说过去，开头却分别是 habe 和 bin。本课练为什么选那个助动词。',
      rule: '完成时由变位的 haben 或 sein 加第二分词构成。一般带第四格对象的动词和不突出变化的活动常用 haben。表示主语位置或状态变化的常见不及物动词多用 sein。sein、bleiben、werden 也常用 sein。',
      chart: [
        '按动作在句中的用法判断',
        ['条件', '助动词', '例'],
        [
          [
            '第四格对象或一般活动',
            'haben',
            'hat den Brief gelesen / hat gearbeitet',
          ],
          ['主语换位置', 'sein', 'ist zur Schule gelaufen'],
          ['主语改变状态', 'sein', 'ist eingeschlafen'],
          ['固有例外', 'sein', 'ist geblieben / ist gewesen'],
        ],
      ],
      method:
        '先弄清动词在这句中的角色，不只记一个中文翻译。有直接对象时通常先选 haben。再看有没有主语的位移、进入新状态或固定 sein 搭配。助动词按主语变位，分词在普通主句末端。遇到可变配合的词用明确语境或词典核验。',
      examples: [
        [
          'Heute habe ich die Nachricht gelesen.',
          '我今天读了消息。',
          'lesen 有直接对象，选择 haben。',
          '主语 ich 变成 habe，gelesen 单独在末。',
        ],
        [
          'Wir sind zum Bahnhof gefahren.',
          '我们坐车去了火车站。',
          '主语 wir 到了新地点，用 sein。',
          'wir 的助动词形式为 sind，gefahren 在末。',
        ],
        [
          'Er hat den Lieferwagen selbst gefahren.',
          '他亲自开了那辆送货车。',
          '现在 gefahren 有直接对象 den Lieferwagen。',
          '与上一句不及物位移不同，这个及物用法取 haben。',
        ],
      ],
      pitfalls:
        '不能用「人动了就一律 sein」。tanzen 通常作为活动用 haben，laufen 到一个地点用 sein。sitzen/stehen/liegen 有地区性助动词差异，不用作只接受唯一答案的普通题。bleiben 不位移但固定用 sein。',
      recap:
        '先查有没有明确第四格对象，再查位置/状态变化和已知例外。助动词变位，分词保留。',
    },
    [
      [
        'c01',
        'Gestern ___ ich für die Prüfung gelernt.',
        'habe',
        'bin',
        'ist',
        'lernen 作一般活动用 haben，ich 用 habe。',
      ],
      [
        'c02',
        'Wir ___ nach Hause gegangen.',
        'sind',
        'haben',
        'seid',
        '无直接对象的位移用 sein，wir 对应 sind。',
      ],
      [
        'c03',
        'Mia ___ am Wochenende zu Hause geblieben.',
        'ist',
        'hat',
        'war（此处要求现在完成时）',
        'bleiben 的完成时用 sein。',
      ],
      [
        'f04',
        '___ du den Film schon gesehen?（现在完成时）',
        'Hast',
        'sehen 有直接对象，用 haben。du 问句句首 Hast。',
      ],
      [
        'f05',
        'Lea ___ auf dem Sofa eingeschlafen.（现在完成时）',
        'ist',
        '主语从醒转为睡，用 sein。',
      ],
      [
        'f06',
        'Die Gäste ___ spät angekommen.（现在完成时）',
        'sind',
        'ankommen 表示到达，复数 sind。',
      ],
      [
        'f07',
        'Ich ___ gerade mit meiner Schwester telefoniert.（完成时）',
        'habe',
        '一般活动 telefonieren 用 haben。',
      ],
      [
        'f08',
        'Wo ___ ihr gestern gewesen?（现在完成时）',
        'seid',
        'gewesen 与 sein 合用，ihr 对应 seid。',
      ],
      [
        'f09',
        'Der Fahrer ___ den Lieferwagen selbst gefahren.（完成时）',
        'hat',
        '及物用法取 haben。',
      ],
      [
        'f10',
        'Der Schnee ___ in der Sonne geschmolzen.（完成时）',
        'ist',
        '雪发生状态改变，用 sein。',
      ],
      [
        'f11',
        'Wir ___ lange auf den Bus gewartet.（完成时）',
        'haben',
        '等待活动取 haben。',
      ],
      [
        'c12',
        '哪句描述主语真正到达新位置？',
        'Sie sind ans andere Ufer geschwommen.',
        'Sie haben das Auto gewaschen.',
        'Sie haben gestern getanzt.',
        '明确游到对岸可用位移结构 sein。',
      ],
      [
        'f13',
        'Wann ___ der Kurs begonnen?（完成时）',
        'hat',
        'beginnen 通常用 haben，即使意义是开始。',
      ],
      [
        'o14',
        '以 Danach 开头排「之后我们步行回家了」，用完成时，地点放分词前。',
        ['danach', 'sind', 'wir', 'nach Hause', 'gelaufen.'],
        '移动到家用 sein，分词 gelaufen 末置。',
      ],
    ],
  ),
  unit(
    'perfect-participle',
    [
      'https://grammis.ids-mannheim.de/progr%40mm/6762',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        'Ich habe gekocht、eingekauft、bezahlt 三句的助动词相同，动作词却长得不同。第二分词就是在完成时里说动作内容的那种形态。先分词型，再决定 ge- 放在哪里与怎样收尾。',
      rule: '普通弱变化动词常按 ge- + 词干 + -t，词干以 d/t 等结尾时常接 -et。强变化词多为 ge- 加变过的词干和 -en，具体词形要记。可分动词通常把 ge 放在前缀后，不可分前缀词和 -ieren 词通常不用 ge-。',
      chart: [
        '先分词型',
        ['原形', '构造', '分词'],
        [
          ['warten', 'ge- + wart + -et', 'gewartet'],
          ['schreiben', 'ge- + schrieb + -en', 'geschrieben'],
          ['aufmachen', 'auf- + ge- + mach + -t', 'aufgemacht'],
          ['besuchen', '不加 ge-', 'besucht'],
          ['reparieren', '不加 ge-，词尾 -t', 'repariert'],
        ],
      ],
      method:
        '先查前缀分不分或是否为 -ieren。再识别弱或强变化。弱变可按词干拼出来，强变或混合型另记带变化的整个分词。造句时只把助动词按主语变化，分词在句里不再加人称词尾。',
      examples: [
        [
          'Wir haben lange gewartet.',
          '我们等了很久。',
          'warten 的词干 wart-，弱变化分词加 -et。',
          '没有不可分词头，所以左边用 ge-。',
        ],
        [
          'Nora hat das Licht ausgeschaltet.',
          '诺拉把灯关掉了。',
          'ausschalten 可分，ge 放在前缀 aus 与词干 schalt 之间。',
          'hat 负责变位，ausgeschaltet 放末。',
        ],
        [
          'Der Techniker hat die Maschine repariert.',
          '技师修好了机器。',
          'reparieren 是 -ieren 动词，不加 ge-。',
          'repariert 仍是分词，这里通过 hat 组成完成时。',
        ],
      ],
      pitfalls:
        'bringen 的 gebracht、denken 的 gedacht 既换词干又以 -t 收尾，不能套所有强变都是 -en。词头移位要看具体词条，不写 geaufmacht。某些有多个构词层次的动词要单独查。',
      recap:
        '查前缀和 -ieren → 定 -t/-et 或已知异形 → 检查在句中是否把分词误作人称变化。',
    },
    [
      [
        'c01',
        'spielen 的第二分词是哪项？',
        'gespielt',
        'gespielen',
        'spielt（无 ge-）',
        '普通弱变化 ge- + spiel + -t。',
      ],
      [
        'c02',
        'studieren 的第二分词？',
        'studiert',
        'gestudiert',
        'gestudieren',
        '-ieren 词不加 ge-。',
      ],
      [
        'c03',
        'anrufen 的第二分词？',
        'angerufen',
        'geanrufen',
        'anruft',
        '可分前缀 an 后插 ge，rufen 强变化分词。',
      ],
      [
        'f04',
        'Ich habe das Brot ___.（kaufen）',
        'gekauft',
        '普通弱变 ge-…-t。',
      ],
      [
        'f05',
        'Sie hat im Büro ___.（arbeiten）',
        'gearbeitet',
        'arbeit- 后接 -et。',
      ],
      [
        'f06',
        'Wir haben einen Brief ___.（schreiben）',
        'geschrieben',
        '强变化分词为 geschrieben。',
      ],
      [
        'f07',
        'Der Zug ist pünktlich ___.（ankommen）',
        'angekommen',
        '前缀 an 后接 gekommen。',
      ],
      [
        'f08',
        'Sie hat den Schlüssel ___.（verlieren）',
        'verloren',
        '不可分 ver 不加 ge，词干发生变化。',
      ],
      ['f09', 'Wir haben die Oma ___.（besuchen）', 'besucht', 'be- 不加 ge。'],
      [
        'f10',
        'Tom hat den Tisch ___.（reparieren）',
        'repariert',
        '-ieren 词分词为 repariert。',
      ],
      [
        'f11',
        'Lina hat an die Fahrkarte ___.（denken）',
        'gedacht',
        '混合型 denken 记作 gedacht。',
      ],
      [
        'f12',
        'Er hat den Kuchen ___.（bringen）',
        'gebracht',
        'bringen 的分词是 gebracht。',
      ],
      [
        'c13',
        '哪一项的 ge- 在可分前缀之后？',
        'mitgebracht',
        'verstanden',
        'gesagt',
        'mitbringen 可分，mit + gebracht。',
      ],
      [
        'o14',
        '以 Heute 开头排「今天他打包了这只箱子」，动作使用完成时。',
        ['heute', 'hat', 'er', 'den Koffer', 'eingepackt.'],
        'einpacken 分词为 eingepackt，普通主句末置。',
      ],
    ],
  ),
  unit(
    'past-high-frequency',
    [
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
      'https://grammis.ids-mannheim.de/pdf/sgt/verzeichnis%20grammatischer%20fachausdruecke%2017-06-2019.pdf#page=22',
    ],
    {
      start:
        '讲昨天的行程时，口语里常说 Ich war müde. Ich hatte keine Zeit. 即使其他动作用完成时，sein、haben 和情态动词也常直接用过去时。它们适合交代当时的状态或限制。',
      rule: '过去时 Präteritum 把过去信息写进变位词本身。sein、haben 用 war、hatte 为基底。情态动词常出现 konnte、musste、durfte、wollte、sollte，部分现在时里有变音的情态词过去时不保留变音。',
      chart: [
        '五组高频过去时',
        ['主语', 'sein', 'haben', 'können', 'müssen'],
        [
          ['ich / er / sie / es', 'war', 'hatte', 'konnte', 'musste'],
          ['du', 'warst', 'hattest', 'konntest', 'musstest'],
          ['wir / sie / Sie', 'waren', 'hatten', 'konnten', 'mussten'],
          ['ihr', 'wart', 'hattet', 'konntet', 'musstet'],
        ],
      ],
      method:
        '先听清是现在还是当时。若是在交代过去状态，挑 war、hatte 或相应情态基底，再查人称。若有动作，动作的原形仍在普通主句后端。darf 表现在许可，durfte 表过去许可；含变音的 dürfte 多表达推测或委婉，别当过去肯定事实。',
      examples: [
        [
          'Gestern war das Büro geschlossen.',
          '昨天办公室没开门。',
          '描述过去状态。',
          'das Büro 为单数，用 war。',
        ],
        [
          'Damals konnten wir nur bar zahlen.',
          '那时我们只能付现金。',
          '主语 wir，können 的过去时为 konnten。',
          'zahlen 仍是动作原形。',
        ],
        [
          'Lina hatte viel zu tun und musste länger bleiben.',
          '莉娜事情多，得留下久一点。',
          'hatte 介绍过去状态，musste 表过去的必要。',
          '另一个动词 bleiben 不随主语变。',
        ],
      ],
      pitfalls:
        'konnte 不是 könnte。前者在这类陈述里说过去能做，后者多表示假设、礼貌等。wart 是过去，seid 是现在。完成时也可以表达过去，不能把旧式口语偏好当绝对禁令。',
      recap: '按语境选过去时基底和人称词尾，再检查情态词的动作原形。',
    },
    [
      [
        'c01',
        'Gestern ___ ich müde.',
        'war',
        'bin',
        'waren',
        '过去的单数 ich 用 war。',
      ],
      [
        'c02',
        '哪项表示「那时能够」，不是委婉？',
        'konnte',
        'könnte',
        'kann',
        'konnte 是过去时。',
      ],
      [
        'c03',
        '过去「你们有空」。',
        'ihr hattet Zeit',
        'ihr habt Zeit',
        'ihr hatten Zeit',
        'ihr 的过去式 hattet。',
      ],
      [
        'f04',
        'Wir ___ gestern im Park.（sein，过去时）',
        'waren',
        'wir 的过去时 waren。',
      ],
      [
        'f05',
        'Du ___ damals keine Karte.（haben，过去时）',
        'hattest',
        'du 对应 hattest。',
      ],
      [
        'f06',
        'Die Kinder ___ früher nach Hause gehen.（müssen，过去时）',
        'mussten',
        '复数过去时 mussten。',
      ],
      [
        'f07',
        'Früher ___ Mia hier parken.（dürfen，过去时）',
        'durfte',
        '单数 durfte，过去没有 ü。',
      ],
      [
        'f08',
        'Ihr ___ die Tür öffnen.（können，过去时）',
        'konntet',
        'ihr 对应 konntet。',
      ],
      [
        'f09',
        'Nora ___ gestern länger bleiben.（wollen，过去时）',
        'wollte',
        'wollen 的过去单数 wollte。',
      ],
      [
        'f10',
        'Was ___ ihr gestern besorgen?（sollen，过去时）',
        'solltet',
        'ihr 的过去形式 solltet。',
      ],
      [
        'f11',
        'Wo ___ du am Montag?（sein，过去时）',
        'warst',
        'du 的过去式是 warst。',
      ],
      [
        'c12',
        '哪项把「过去的必要」和句框都写对？',
        'Sie musste früher aufstehen.',
        'Sie musste früher steht auf.',
        'Sie muss gestern aufstehen.（普通过去叙述）',
        '使用 musste 与整词原形 aufstehen。',
      ],
      [
        'o13',
        '以 Damals 开头排「那时我们得在室外等」。地点置于原形前。',
        ['damals', 'mussten', 'wir', 'draußen', 'warten.'],
        'mussten 是过去变位，warten 保持原形。',
      ],
    ],
  ),
]
