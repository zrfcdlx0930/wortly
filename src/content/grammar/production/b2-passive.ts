import { unit } from './unit'

export default [
  unit(
    'passive-modal',
    [
      'https://grammis.ids-mannheim.de/sgt/2237',
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/6049',
    ],
    {
      start:
        '说明设备检查或办理申请时，往往既要说「做什么」又要说「必须、可以、不得」。Das Gerät muss geprüft werden. 把需要处理的设备放成主语，把义务与过程分开表达，操作者可以不写。',
      rule: '过程被动的动作块是不定式被动：第二分词＋werden 原形。主句由情态动词按主语和时间变位，动作块留在后面。普通从句把变位情态词放在动作块之后。用现在完成时配双不定式时，助动词是 haben，情态词本身保留原形。',
      chart: [
        '同一检查要求的框架',
        ['语境', '例', '关键位置'],
        [
          ['现在义务', 'Das Gerät muss geprüft werden.', 'muss 变位'],
          ['过去义务', 'Das Gerät musste geprüft werden.', 'musste 变位'],
          ['从句', '… dass das Gerät geprüft werden muss.', 'muss 最后'],
          [
            '完成时（进阶识读）',
            'Das Gerät hat geprüft werden müssen.',
            'hat 变位，müssen 原形',
          ],
        ],
      ],
      method:
        '先辨义务、允许或禁止，用 müssen／dürfen。再把主动直接对象提升为被动主语，决定情态动词单复数。把动作改成第二分词＋werden，先不变 werden。若题目是完成时从句，识读 hat geprüft werden müssen 这样的助动词前置；此时不要机械套普通从句的末位口诀。',
      examples: [
        [
          'Die Unterlagen müssen bis zwölf eingereicht werden.',
          '材料必须在十二点前提交。',
          '材料是被提交的对象，复数用 müssen。',
          'eingereicht werden 是右端被动不定式。',
        ],
        [
          'Es gilt, dass die Aufnahme nicht veröffentlicht werden darf.',
          '有规定说这段录音不能公开。',
          'nicht dürfen 表禁止。',
          '变位的 darf 在从句末端，veröffentlicht werden 前置于它。',
        ],
        [
          'Das Gerät hat vor dem Versand geprüft werden müssen.',
          '发货之前这台设备必须经过检查。',
          '完成时用 hat，末端情态 müssen 是替代不定式。',
          '被动不定式是 geprüft werden，仍不使用 worden。',
        ],
      ],
      pitfalls:
        'Das muss nicht geprüft werden. 是「没有必要检查」，Das darf nicht geprüft werden. 是「不得检查」。不能把被动的 werden 替换成 wird 与必须词并用。worden 属不带情态的常见过程被动完成时，用于另一套结构。',
      recap:
        '选择语义和时态，确定谁是主语，再核对分词＋werden 与情态变位的顺序。',
    },
    [
      [
        'c01',
        '「这些样品必须检测」，过程被动。',
        'Die Proben müssen untersucht werden.',
        'Die Proben muss untersucht werden.',
        'Die Proben müssen untersuchen werden.',
        '复数主语 müssen，动作分词 untersucht。',
      ],
      [
        'c02',
        '规定禁止复制。',
        'Die Datei darf nicht kopiert werden.',
        'Die Datei muss nicht kopiert werden.',
        'Die Datei kann nicht kopieren.',
        'nicht dürfen 是禁止。',
      ],
      [
        'c03',
        '「没有必要重新签」。',
        'Das muss nicht neu unterschrieben werden.',
        'Das darf nicht neu unterschrieben werden.',
        'Das wird nicht unterschreiben können.',
        'nicht müssen 表没有必要重签。',
      ],
      [
        'c04',
        '从句的标准末端？',
        'geprüft werden muss',
        'muss geprüft werden（普通 dass 从句）',
        'prüfen werden muss',
        '正常 dass 从句情态变位在末。',
      ],
      [
        'f05',
        'Die Pakete ___ heute abgeholt werden.（müssen）',
        'müssen',
        '主语为复数。',
      ],
      [
        'f06',
        'Der Termin ___ verschoben werden.（müssen，过去时）',
        'musste',
        '单数过去情态为 musste。',
      ],
      [
        'f07',
        'Die Bestellung kann noch ___ werden.（ändern，分词）',
        'geändert',
        '动作使用第二分词。',
      ],
      [
        'f08',
        'Die Rechnung muss ___ werden.（bezahlen，分词）',
        'bezahlt',
        'be- 不加 ge。',
      ],
      [
        'f09',
        'Das Material darf morgen geliefert ___.',
        'werden',
        '被动不定式保留 werden 原形。',
      ],
      [
        'f10',
        'Es ist sicher, dass die Tickets kontrolliert werden ___.（müssen）',
        'müssen',
        'Tickets 复数，情态变位最后。',
      ],
      [
        'f11',
        'Die Lampe ___ nicht eingeschaltet werden.（dürfen，现在时）',
        'darf',
        '单数 darf，表示禁止。',
      ],
      [
        'f12',
        'Die Akte hat kopiert werden ___.（表示过去不得不，完成时）',
        'müssen',
        '完成时用 Ersatzinfinitiv，情态原形。',
      ],
      [
        'f13',
        'Die Datei wird gerade ___.（drucken，单纯过程被动）',
        'gedruckt',
        '无情态动词时是 wird + 第二分词。',
      ],
      [
        'f14',
        'Das Schild ist entfernt ___.（无情态的过程被动完成时）',
        'worden',
        '完成时普通被动末位 worden。',
      ],
      [
        'c15',
        '从两种格式中选含情态动词的被动完成时。',
        'Das Paket hat geprüft werden müssen.',
        'Das Paket hat geprüft werden gemusst.',
        'Das Paket ist geprüft worden.',
        'haben 与替代不定式 müssen，第三项无情态。',
      ],
      [
        'c16',
        '下面哪个是「允许临时使用」？',
        'Der Raum darf vorübergehend genutzt werden.',
        'Der Raum muss vorübergehend genutzt werden.',
        'Der Raum darf nicht genutzt werden.',
        'dürfen 给许可，肯定句不带 nicht。',
      ],
      [
        'o17',
        '以 Bis Montag 开头排「周一之前这份清单必须核对」。动作分词在 werden 前。',
        ['bis Montag', 'muss', 'die Liste', 'geprüft', 'werden.'],
        '句首时间短语后 muss，末端为被动不定式。',
      ],
      [
        'o18',
        '只排 dass 从句「两张证件必须被提交」。用 die Ausweise，普通现在时。',
        ['dass', 'die Ausweise', 'eingereicht', 'werden', 'müssen'],
        '普通从句把变位情态置末，复数 müssen。',
      ],
    ],
  ),
  unit(
    'passive-state',
    [
      'https://grammis.ids-mannheim.de/sgt/2237',
      'https://grammis.ids-mannheim.de/progr%40mm/6762',
    ],
    {
      start:
        'Die Tür wird geschlossen. 和 Die Tür ist geschlossen. 可以先后出现在同一个现场。前者是有人正在关门，后者说现在门关着。写流程和状态通知时，选错助动词会把任务是否已结束说反。',
      rule: 'werden + 第二分词是过程被动，聚焦事件本身。sein + 第二分词常作状态被动，聚焦行动完成后的结果。过去时过程用 wurde，状态用 war。过程被动现在完成时另有 ist … worden，它仍讲已经发生的事件。',
      chart: [
        '同一动词的三种读取',
        ['句子', '结构', '焦点'],
        [
          ['Die Tür wird kontrolliert.', 'werden + 分词', '检查这个过程'],
          ['Die Tür ist kontrolliert.', 'sein + 分词', '当前处于已验查状态'],
          [
            'Die Tür ist kontrolliert worden.',
            'sein + 分词 + worden',
            '检查事件已经发生',
          ],
          [
            'Die Tür war verschlossen.',
            '过去 sein + 分词',
            '过去当时的结果状态',
          ],
        ],
      ],
      method:
        '先问读者关注「发生了什么」还是「此刻/彼时是什么状态」。看到 seit zwei Stunden 时常在说状态持续，看到 gestern 并叙述具体动作时往往叙述事件，但时间词只是线索。区分不及物动词的 sein 完成时，如 ist angekommen 不是被动。',
      examples: [
        [
          'Die Leitung wird jetzt gesperrt. Ab zehn ist sie gesperrt.',
          '线路现在正在被关闭。从十点起它处于关闭状态。',
          '第一句介绍封锁过程。',
          '第二句讲封锁后的可用状态，选 sein。',
        ],
        [
          'Das Tor war schon verschlossen, als wir ankamen.',
          '我们到的时候门已经锁上了。',
          '参照是到达那一刻。',
          'war verschlossen 说明当时的状态，不必说是谁锁的。',
        ],
        [
          'Der Antrag ist heute genehmigt worden. Jetzt ist er genehmigt.',
          '这份申请今天获准了。现在它已处于获批状态。',
          'worden 保留审批事件焦点。',
          '后一句只有 ist 和分词，改作结果状态。',
        ],
      ],
      pitfalls:
        '形容词化过去分词与状态被动有时边界不清，例如 sehr interessiert 可能主要是形容词。也不能把 sein + 所有分词看成状态被动，Die Gäste sind angekommen 是不及物动作的完成时。',
      recap: '先判事件还是状态，再核对有无 worden、动词是否有可被施加的对象。',
    },
    [
      [
        'c01',
        '当前状态是门锁着。',
        'Die Tür ist abgeschlossen.',
        'Die Tür wird abgeschlossen.',
        'Die Tür ist abgeschlossen worden.（报告事件）',
        '说明当前结果时用 sein＋分词。',
      ],
      [
        'c02',
        '哪句报告已发生的过程事件，用完成时？',
        'Der Raum ist geöffnet worden.',
        'Der Raum ist geöffnet.',
        'Der Raum wird geöffnet.',
        'worden 标明过程被动完成时。',
      ],
      [
        'c03',
        '哪项是主动完成时，不是状态被动？',
        'Die Gäste sind angekommen.',
        'Die Sitzplätze sind reserviert.',
        'Die Fenster sind verriegelt.',
        'ankommen 不及物，这里用 sein 完成时。',
      ],
      [
        'f04',
        'Seit acht Uhr ___ der Saal geschlossen.（当前状态）',
        'ist',
        '持续从八点到当下使用 sein。',
      ],
      [
        'f05',
        'Der Saal ___ um acht geschlossen.（过去过程被动，强调关门动作）',
        'wurde',
        '事件过去用 wurde。',
      ],
      [
        'f06',
        'Die Akten ___ schon sortiert, als ich kam.（过去当时状态，sein）',
        'waren',
        '复数 Akten，状态用 waren。',
      ],
      [
        'f07',
        'Der Bericht ist veröffentlicht ___.（过程被动完成时）',
        'worden',
        'worden 区分已发生事件和结果状态。',
      ],
      [
        'f08',
        'Die Leuchte ___ auseinandergenommen.（现在，正在拆灯具）',
        'wird',
        '正在进行动作，用 wird。',
      ],
      [
        'f09',
        'Die beiden Straßen ___ inzwischen gesperrt.（只描述当前状态）',
        'sind',
        '复数状态主语用 sind。',
      ],
      [
        'f10',
        'Seit dem Morgen ist die Haustür ___.（verriegeln，结果状态分词）',
        'verriegelt',
        'ver- 不加 ge，sein 与分词组合。',
      ],
      [
        'f11',
        'Das Problem ___ gestern gelöst.（过去时过程被动）',
        'wurde',
        'wurde 表解决事件，而非单纯状态。',
      ],
      [
        'f12',
        'Das Konto war bereits ___.（sperren，过去状态）',
        'gesperrt',
        'sperren 分词 gesperrt。',
      ],
      [
        'c13',
        '哪一项更适合网站显示「申请已获批」这条当前状态？',
        'Der Antrag ist genehmigt.',
        'Der Antrag wird genehmigt.',
        'Der Antrag wurde gerade geprüft.',
        'ist genehmigt 表当前审批结果。',
      ],
      [
        'c14',
        '„ist eingeschlafen“ 中 haben/sein 的角色？',
        'sein 构成主动完成时',
        'sein 构成过程被动',
        'werden 的被动替代',
        'einschlafen 为不及物的状态变化，用 sein 组主动完成时。',
      ],
      [
        'o15',
        '以 Seit Montag 开头排「从周一起设备已修好可用」，聚焦结果状态。',
        ['seit Montag', 'ist', 'das Gerät', 'repariert.'],
        '持续的结果使用 ist repariert。',
      ],
      [
        'o16',
        '以 Gestern 开头排「昨天文件被替换了」，用过程被动完成时。',
        ['gestern', 'ist', 'die Datei', 'ersetzt', 'worden.'],
        '第二分词后另有 worden，讲已发生事件。',
      ],
    ],
  ),
]
