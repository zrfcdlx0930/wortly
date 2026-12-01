import { unit } from './unit'

export default [
  unit(
    'preposition-register',
    [
      'https://www.duden.de/sprachwissen/fuer-lernende/wortarten-pr%C3%A4positionen',
      'https://www.duden.de/rechtschreibung/infolge_wegen_dank',
      'https://bfu.goethe.de/b2_mod_2MX6/schreiben.php',
    ],
    {
      start:
        '写通知、投诉回复或报告时，介词常在句首交代原因、范围或消息出处。Aufgrund der Sperrung …、Hinsichtlich der Kosten … 和 Laut der Mitteilung … 分别说明为什么、就什么说以及根据谁的信息。',
      rule: 'aufgrund（也可写 auf Grund）引原因，infolge 强调结果源于某事，hinsichtlich/ bezüglich 限定话题，anlässlich 引场合，laut 标示来源。前几类常配第二格，laut 在标准语中允许第三格和第二格。有复数不显属格时，aufgrund von + 第三格也常用。',
      chart: [
        '正式表达的关系先于格',
        ['要表达', '选择', '例'],
        [
          ['原因或根据', 'aufgrund', 'aufgrund des Ausfalls'],
          ['后果关联', 'infolge', 'infolge eines Umbaus'],
          ['仅谈某方面', 'hinsichtlich', 'hinsichtlich der Gebühren'],
          ['场合', 'anlässlich', 'anlässlich der Eröffnung'],
          ['消息出处', 'laut', 'laut dem Bescheid'],
        ],
      ],
      method:
        '先把要引出的信息改写成一问：由于什么、就哪方面、按照什么来源。再选与语气相称的介词。处理句首时整段名词短语算一个成分，主句变位接在后面。不要见正式场合就机械使用很长的介词。',
      examples: [
        [
          'Aufgrund des Stromausfalls bleibt das Gebäude geschlossen.',
          '由于停电，大楼继续关闭。',
          '停电是原因，用 aufgrund。',
          'Stromausfall 为阳性第二格，des Stromausfalls。',
        ],
        [
          'Hinsichtlich der Fristen gelten die Angaben im Bescheid.',
          '关于期限，以决定书中的说明为准。',
          '期限是要讨论的方面，而非造成某事的原因。',
          'Fristen 复数属格前用 der。',
        ],
        [
          'Laut dem Prüfbericht ist die Anlage sicher.',
          '根据检测报告，设备是安全的。',
          'laut 把信息归给检测报告。',
          'dem Prüfbericht 是标准允许的第三格形式，也可说 laut des Prüfberichts。',
        ],
      ],
      pitfalls:
        'laut 与 nach Angaben von 说明来源，不自动承诺该消息为真。infolge 不能代替用于限定方面的 hinsichtlich。正式编写也可以用 weil 从句，含义清楚比复杂表达重要。题设需指定格时，分清标准变体。',
      recap:
        '先判信息关系，再判断语体与格。题目若允许 laut 的标准变体，应登记并接受。',
    },
    [
      [
        'c01',
        '只限定「关于支付方式」的讨论，不表示原因。',
        'hinsichtlich der Zahlungsweise',
        'aufgrund der Zahlungsweise',
        'infolge der Zahlungsweise',
        'hinsichtlich 框定所谈方面。',
      ],
      [
        'c02',
        '说明消息引自报告。',
        'laut dem Bericht',
        'trotz des Berichts',
        'innerhalb des Berichts',
        'laut 标明消息出处。',
      ],
      [
        'c03',
        '指出某个周年活动是举办讲座的场合。',
        'anlässlich des Jubiläums',
        'hinsichtlich des Jubiläums',
        'außerhalb des Jubiläums',
        'anlässlich 表「借此场合」。',
      ],
      [
        'f04',
        'Aufgrund ___ Ausfalls gilt ein Ersatzplan.（第二格定冠词）',
        'des',
        'Ausfall 阳性，书面属格 des。',
      ],
      [
        'f05',
        'Hinsichtlich ___ Kosten fehlen Angaben.（第二格，复数）',
        'der',
        '复数第二格定冠词为 der。',
      ],
      [
        'f06',
        'Infolge ___ Sturms wurde die Uferstraße gesperrt.（不定冠词）',
        'eines',
        'Sturm 阳性第二格不定冠词 eines。',
      ],
      [
        'f07',
        '___ dem Protokoll hat die Sitzung um neun begonnen.（引用消息来源，句首）',
        'Laut',
        'laut 可接第三格。',
      ],
      [
        'f08',
        'Anlässlich ___ Jubiläums findet ein Empfang statt.（第二格定冠词）',
        'des',
        'Jubiläum 中性，第二格 des。',
      ],
      [
        'f09',
        'Der Zug fiel aufgrund ___ technischen Störung aus.（不定冠词）',
        'einer',
        'Störung 阴性第二格 einer。',
      ],
      [
        'f10',
        '___ der Erstattung bitten wir um Ihre Bankverbindung.（仅限退款话题，指定 hinsichtlich）',
        'Hinsichtlich',
        '用于限定讨论范围。',
      ],
      [
        'f11',
        'Die Straße ist infolge des ___ gesperrt.（der Unfall，第二格）',
        'Unfalls',
        'infolge 接第二格，普通阳性加 -s。',
      ],
      [
        'f12',
        'Laut ___ ist keine Gebühr fällig.（填含定冠词的整个 Bescheid 短语，允许第二／第三格）',
        ['dem Bescheid', 'des Bescheids'],
        'laut 可以接两格。第二格的冠词和名词词尾都要变。',
      ],
      [
        'c13',
        '正式压缩为介词短语，「因为供电中断」。',
        'aufgrund des Stromausfalls',
        'während des Stromausfalls（只表同时）',
        'anlässlich der Veranstaltung',
        '原因用 aufgrund。',
      ],
      [
        'c14',
        '哪项把「报告所说」和「因报告而做」分别表达？',
        'laut Bericht / aufgrund des Berichts',
        'infolge des Berichts / hinsichtlich des Berichts',
        'trotz des Berichts / außerhalb des Berichts',
        'laut 标出处，aufgrund 给因果或依据。',
      ],
      [
        'o15',
        '以 Aufgrund 开头排「因技术故障，本次活动取消」，把主语放在变位后。',
        ['aufgrund einer Störung', 'fällt', 'die Veranstaltung', 'aus.'],
        '完整介词短语算首位，fällt 之后放主语。',
      ],
    ],
  ),
  unit(
    'future-two',
    [
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/6049',
      'https://grammis.ids-mannheim.de/pdf/sgt/verzeichnis%20grammatischer%20fachausdruecke%2017-06-2019.pdf#page=22',
    ],
    {
      start:
        'Sie wird den Schlüssel verloren haben. 经常不是说未来丢钥匙，而是在推断她刚才为什么进不了门。第二将来时也能表达某个将来截止点之前已做完的事。理解这两种读法要结合时间参照。',
      rule: 'Futur II 由 werden 的现在时变位、第二分词、haben 或 sein 的原形组成。末端是完成不定式。助动词选择沿用完成时。对过去的推断常有 wohl、vermutlich、schon。搭配 bis morgen 等未来锚点时可表达届时完成。',
      chart: [
        '形状相近，落点不同',
        ['语境', '例句片段', '信息'],
        [
          ['现在推测过去', 'wird wohl angekommen sein', '大概已经到'],
          [
            '将来截止前',
            'wird bis Freitag unterschrieben haben',
            '到周五将签完',
          ],
          [
            '当下推测对照',
            'wird jetzt arbeiten',
            'Futur I，未使用分词和第二助动词',
          ],
        ],
      ],
      method:
        '先识别末段有没有分词加 haben/sein 的原形。再找发话时点和目标时点。正在猜原因而已发生过，通常理解为过去推断。有 bis＋未来时点则读成届时完成。写作时只变位 werden，句末助动词保留原形。',
      examples: [
        [
          'Der Techniker ist nicht da. Er wird wohl schon gegangen sein.',
          '技师不在，他大概已经走了。',
          '当前不在是眼前线索，推断离开更早发生。',
          'gehen 借 sein 组成完成不定式 gegangen sein。',
        ],
        [
          'Bis morgen wird das Team die Liste geprüft haben.',
          '到明天团队会核对完清单。',
          'bis morgen 给将来截止点。',
          'prüfen 有直接对象，末尾使用 haben。',
        ],
        [
          'Sie wird gerade telefonieren. Sie wird vorhin telefoniert haben.',
          '她现在大概在打电话。她刚才大概打过电话。',
          'gerade 配原形表达当下推断。',
          'vorhin 加完成不定式把推断放到过去。',
        ],
      ],
      pitfalls:
        '不要写 wird … hat，因为位于右端的是原形。助动词 sein 不是一律出现，仍要查动作。如 Alltag 中也常听 Sie hat wohl …，这里比较特定形式或练精确的时间解读。',
      recap:
        '查末段形态 → 从语境找时间参照 → 判过去推断或将来截止 → 核对 haben/sein 原形。',
    },
    [
      [
        'c01',
        '哪项是 Futur II？',
        'Sie wird den Brief gelesen haben.',
        'Sie wird den Brief lesen.',
        'Sie hat den Brief gelesen.',
        'werden 加分词加原形 haben。',
      ],
      [
        'c02',
        '„Er wird wohl schon angekommen sein.“ 常见含义？',
        '他大概已经到了',
        '他肯定还没来',
        '他将开始上班',
        'wohl 和 schon 支持对此前到达的推断。',
      ],
      [
        'c03',
        '哪个表达明确给了将来完成的截止点？',
        'Bis Freitag wird sie alles geprüft haben.',
        'Sie wird wohl alles geprüft haben.',
        'Sie prüft gerade alles.',
        'Bis Freitag 提供未来参照点。',
      ],
      [
        'f04',
        'Er wird den Koffer wohl vergessen ___.',
        'haben',
        'vergessen 带直接对象，用 haben 原形。',
      ],
      [
        'f05',
        'Mia wird schon losgefahren ___.',
        'sein',
        'losfahren 表位移，末尾 sein。',
      ],
      [
        'f06',
        'Bis morgen ___ wir die Sendung erhalten haben.（werden）',
        'werden',
        '主语 wir 用 werden。',
      ],
      [
        'f07',
        'Er wird den Ordner vermutlich ___ haben.（finden，分词）',
        'gefunden',
        'finden 的分词是 gefunden。',
      ],
      [
        'f08',
        'Die Kinder werden bis dahin eingeschlafen ___.',
        'sein',
        'einschlafen 是状态变化。',
      ],
      [
        'f09',
        'Das Gerät ist noch warm. Es wird lange gelaufen ___.（laufen 表示运转，完成时用 sein）',
        'sein',
        '在本题给定的完成时搭配，原形是 sein。',
      ],
      [
        'f10',
        'Wer wird das Protokoll wohl geschrieben ___?',
        'haben',
        'schreiben 用 haben。',
      ],
      [
        'f11',
        'Die Kollegin wird die Zahlen schon ___.（prüfen，填写分词＋助动词原形）',
        'geprüft haben',
        'prüfen 有对象，构成 geprüft haben。',
      ],
      [
        'f12',
        'Bis um vier wirst du das Formular ausgefüllt ___.',
        'haben',
        '负责变位的是 wirst，末位保留 haben。',
      ],
      [
        'c13',
        '哪项单指对当下的揣测？',
        'Er wird wohl gerade arbeiten.',
        'Er wird wohl gestern gearbeitet haben.',
        'Er wird bis Freitag gearbeitet haben.',
        'gerade 与简单原形属于此刻推断的 Futur I。',
      ],
      [
        'f14',
        'Die Gäste werden inzwischen ___.（ankommen，填写完整完成不定式）',
        'angekommen sein',
        '到达用 sein，分词 angekommen。',
      ],
      [
        'o15',
        '以 Bis Dienstag 开头排「到星期二报告写完」，主语 wir，写将来完成。',
        [
          'bis Dienstag',
          'werden',
          'wir',
          'den Bericht',
          'geschrieben',
          'haben.',
        ],
        '末段为分词 geschrieben 加 haben。',
      ],
      [
        'o16',
        '以 Mia 开头排「米娅大概已经出发了」，wohl 放在变位后。',
        ['Mia', 'wird', 'wohl', 'schon', 'aufgebrochen', 'sein.'],
        'aufbrechen 这里是位移，用 sein。',
      ],
    ],
  ),
]
