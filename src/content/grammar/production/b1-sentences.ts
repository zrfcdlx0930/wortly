import { unit } from './unit'

export default [
  unit(
    'subordinate-time',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59838242/grammatikuebersicht-nicos-weg-b1.pdf#page=6',
    ],
    {
      start:
        '说「我刚搬来时」、讲「小时候每逢下雨」或安排「你出发前」时，都需要把动作放到一条时间线上。als、wenn 和 bevor 不只是三个翻译为「当」的词，它们提示读者过去是否只发生一次，以及两个动作谁在前。',
      rule: 'als 常引过去一次性事件或一个不可重复的过去阶段。wenn 可表示过去反复，或现在与未来的发生时机。bevor 的从句给出较后的动作，主句发生在它之前。三者都是从属连词，标准下从句变位末置。',
      chart: [
        '按事件次数和顺序选',
        ['场景', '形式', '例'],
        [
          ['过去一次', 'als', 'Als die Tür aufging …'],
          ['过去反复', 'wenn', 'Immer wenn es regnete …'],
          ['现在或未来', 'wenn', 'Wenn du morgen ankommst …'],
          ['先主句，后从句', 'bevor', 'Ich packe, bevor der Bus kommt.'],
        ],
      ],
      method:
        '先圈参照区间。若目的是表达先后而非发生时点，检验「哪件在之前」再选 bevor 或可对照 nachdem。若目的是交代发生时机，问「过去仅一回（或一个阶段）吗」。选好连词后，把所有从句信息写在逗号内，动词放尾端。',
      examples: [
        [
          'Als wir in die Wohnung zogen, gab es noch keinen Aufzug.',
          '我们搬进这个公寓时还没有电梯。',
          '搬家是那次特定过去事件，用 als。',
          'zogen 在从句末，主句 gab 立刻跟逗号。',
        ],
        [
          'Immer wenn es schneite, nahm Ben die Bahn.',
          '每逢下雪，本就坐火车。',
          'immer 表示反复，用 wenn。',
          'schneite 的过去形式不意味着必须用 als。',
        ],
        [
          'Bevor du gehst, schick mir bitte die Adresse.',
          '你走之前，请发地址给我。',
          '发送先发生，离开后发生。',
          '较后动作恰好写在 bevor 从句，即便它在句子前面。',
        ],
      ],
      pitfalls:
        'als ich Kind war 可表示一个过去阶段，并不要求动作瞬间完成。wenn 也可以是条件，语境可能兼有「当」和「如果」。任务若要判定唯一语义应给出明确时间词。',
      recap: '先判断过去次数或先后关系，后检查从句末位与主句位置。',
    },
    [
      [
        'c01',
        '过去第一次到校时。___ ich zum ersten Mal zur Schule kam, regnete es.',
        'Als',
        'Wenn',
        'Bevor',
        '明确一次的过去事件用 als。',
      ],
      [
        'c02',
        '过去每次下雪。Immer ___ es schneite, blieben wir zu Hause.',
        'wenn',
        'als',
        'bevor',
        'immer 指反复，用 wenn。',
      ],
      [
        'c03',
        '把「出门之前关窗」写完整。',
        'Schließ das Fenster, bevor du gehst.',
        'Schließ das Fenster, nachdem du gehst.',
        'Schließ das Fenster, als du gehst.',
        '主句应早于出门，用 bevor。',
      ],
      [
        'f04',
        '___ wir gestern ankamen, war das Haus leer.（唯一那次）',
        'Als',
        '过去一次到达，用 Als。',
      ],
      [
        'f05',
        '___ du morgen Zeit hast, ruf mich an.（将来时机）',
        'Wenn',
        '未来时机用 Wenn。',
      ],
      [
        'f06',
        'Wir lasen, immer ___ es abends still wurde.',
        'wenn',
        '反复过去用 wenn。',
      ],
      [
        'f07',
        '___ der Film beginnt, kaufen wir Getränke.（开场前）',
        'Bevor',
        '购买在电影开场前。',
      ],
      [
        'f08',
        'Als Nora ein Kind ___, wohnte sie hier.（sein，过去）',
        'war',
        '描述一个过去阶段，用 als 与末端 war。',
      ],
      [
        'f09',
        'Bevor der Laden schließt, ___ ich noch Milch.（kaufen）',
        'kaufe',
        '整个从句提前，主句 kaufe 紧跟逗号。',
      ],
      [
        'f10',
        'Ich packe den Koffer, bevor mein Bruder ___.（ankommen）',
        'ankommt',
        '可分动词从句末一体书写。',
      ],
      [
        'f11',
        'Wenn der Zug endlich ___, steigen wir ein.（einfahren）',
        'einfährt',
        '从句末连写 einfährt。',
      ],
      [
        'c12',
        'Bevor Tom telefonierte, las er die E-Mail. 谁先？',
        '读邮件',
        '打电话',
        '同时',
        '主句 lesen 早于 bevor 从句。',
      ],
      [
        'f13',
        'Damals, ___ wir zum ersten Mal umgezogen sind, war es Herbst.',
        'als',
        '标记一次过去移动。',
      ],
      [
        'o14',
        '以 Bevor 开头排「公交车来之前，我们先买票」。从句只含公交车和到来。',
        ['bevor', 'der Bus', 'kommt,', 'kaufen', 'wir', 'Fahrkarten.'],
        'kommen 在从句末，主句 kaufen 紧跟。',
      ],
    ],
  ),
  unit(
    'subordinate-condition-concession',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/systematische-grammatik/2101',
    ],
    {
      start:
        '「如果下雨我们就取消」与「即使下雨我们也去」都提到雨，却有不同预期。条件让主句在某项前提下成立，让步则承认一个通常会阻碍结果的事实或情形，但结果仍然出现。',
      rule: 'wenn、falls 表条件，falls 常突出不确定的可能。obwohl 表让步，通常承认真实情况。auch wenn 可表示即便某种条件发生。它们的变位动词标准放在从句尾。trotzdem 是副词，用来承接反预期，可在独立主句第一位。',
      chart: [
        '先判逻辑关系',
        ['句子想表达', '入口', '例'],
        [
          [
            '满足前提才这样',
            'wenn / falls',
            'Falls es regnet, bleiben wir hier.',
          ],
          ['实际障碍也不改结果', 'obwohl', 'Obwohl es regnet, gehen wir.'],
          ['即使某条件成立', 'auch wenn', 'Auch wenn es regnet, gehen wir.'],
          ['独立句承接反差', 'trotzdem', 'Es regnet. Trotzdem gehen wir.'],
        ],
      ],
      method:
        '做个简短检验：前一项是真的还是只是计划中的可能，后一项是否受它制约。把从句换作名词时有时用 trotz + 第二格。写句时划出主从句边界，用逗号让从句末和主句变位相邻；也可把完整从句放主句后。',
      examples: [
        [
          'Falls die Leitung besetzt ist, rufe ich später an.',
          '如果线路占线，我稍后打。',
          '占线尚不确定，用 falls。',
          '从句 ist 末置，主句 rufe 紧接逗号。',
        ],
        [
          'Obwohl der Laden geöffnet ist, gehen wir nicht hinein.',
          '虽然店开着，我们也不进去。',
          '开着通常意味着可以进去，结果却相反。',
          '承认事实用 obwohl。',
        ],
        [
          'Das Angebot ist günstig. Trotzdem vergleichen wir die Preise.',
          '报价很划算，但我们仍比较价格。',
          '两个独立句，第二句用 trotzdem 表反差。',
          'Trotzdem 占首位，vergleichen 在第二位。',
        ],
      ],
      pitfalls:
        'wenn 也可表示时间，不能凭一个词机械认条件。obwohl 与 deshalb 逻辑相反，一个给逆预期，另一个给因果。falls 和 wenn 许多条件语境都可以，题目应指定有无替代或词形。',
      recap: '条件看前提，让步看反预期。换了连接词时一起检查语序。',
    },
    [
      [
        'c01',
        '「虽然门开着但我们不进」。选反预期连词。',
        'obwohl',
        'weil',
        'falls',
        '门开是已知事实，结果相反。',
      ],
      [
        'c02',
        '按说明「万一系统失败请打电话」。',
        'Falls das System ausfällt, rufen Sie an.',
        'Obwohl das System ausfällt, rufen Sie an.',
        'Das System fällt aus, deshalb kein Anruf.',
        'falls 提出尚未发生的条件。',
      ],
      [
        'c03',
        '哪项有独立主句 V2？',
        'Trotzdem arbeitet sie weiter.',
        'obwohl sie weiterarbeitet',
        'falls sie weiterarbeitet',
        'Trotzdem 占独立句首位。',
      ],
      [
        'f04',
        '___ es schon spät ist, arbeitet Nora weiter.（承认事实而相反）',
        'Obwohl',
        '用 Obwohl 写让步。',
      ],
      [
        'f05',
        'Bitte melden Sie sich, ___ Sie noch Fragen haben.（可用两种普通条件连接词）',
        ['wenn', 'falls'],
        '有疑问才联系，wenn 和 falls 皆可。',
      ],
      [
        'f06',
        'Falls der Termin ___, informieren wir Sie.（ausfallen）',
        'ausfällt',
        '从句末连写。',
      ],
      [
        'f07',
        'Obwohl wir wenig Zeit ___, bleiben wir ruhig.（haben）',
        'haben',
        '变位在从句末。',
      ],
      [
        'f08',
        'Das Wasser ist kalt. Trotzdem ___ er hinein.（gehen）',
        'geht',
        'Trotzdem 第一位，geht 第二。',
      ],
      [
        'f09',
        'Auch ___ niemand kommt, halten wir den Raum offen.',
        'wenn',
        'auch wenn 表即便情形发生。',
      ],
      [
        'f10',
        'Wir verschieben die Probe, ___ es sein muss.（指定用 wenn）',
        'wenn',
        '在必要条件成立时推迟。',
      ],
      [
        'c11',
        '„Obwohl es regnet, fahren wir.“ 前段怎么理解？',
        '在陈述雨是事实，结果仍去',
        '假设雨可能下且一定取消',
        '只是问什么时候下雨',
        'obwohl 承认逆预期情况。',
      ],
      [
        'c12',
        '标准书面句把反差从句放后，哪项正确？',
        'Sie fährt, obwohl die Straße nass ist.',
        'Sie fährt, obwohl ist die Straße nass.',
        'Sie fährt, obwohl die Straße ist nass.',
        '普通从句 ist 末位。',
      ],
      [
        'f13',
        'Falls der Bus nicht fährt, ___ wir zu Fuß.（gehen）',
        'gehen',
        '从句占首成分，主句变位跟逗号。',
      ],
      [
        'o14',
        '以 Obwohl 开头排「虽然票贵，我们买了它」。主句用现在时，代词 sie 放主语后。',
        ['obwohl', 'die Karte', 'teuer', 'ist,', 'kaufen', 'wir', 'sie.'],
        '让步从句谓语末，kaufen 紧跟逗号。',
      ],
    ],
  ),
  unit(
    'indirect-questions',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59838242/grammatikuebersicht-nicos-weg-b1.pdf',
    ],
    {
      start:
        'Fährt die Bahn noch? 是直接问题。加到 Wissen Sie …? 之后，就变成礼貌的间接问法，仍需要原来问题的内容，但句子位置改了。',
      rule: '直接一般问句嵌入另一句时用 ob 引导，疑问词问句保留原疑问成分。间接问题是从句，普通变位动词放末，用逗号与主句分开。整个句子要不要问号看主句是不是提问。',
      chart: [
        '从直接问题到间接问句',
        ['直接问', '引导成分', '间接形式'],
        [
          ['Ist er da?', 'ob', 'Ich weiß nicht, ob er da ist.'],
          ['Wann kommt er?', 'wann', 'Können Sie mir sagen, wann er kommt?'],
          [
            'Mit wem spricht sie?',
            'mit wem',
            'Ich frage, mit wem sie spricht.',
          ],
          ['Worauf warten sie?', 'worauf', 'Niemand weiß, worauf sie warten.'],
        ],
      ],
      method:
        '原问题用是或否回答就选 ob，不保留动词首位。原问题问具体信息就把完整疑问成分移到从句前端。加主语和其他成分，变位往末尾放。若主句是 Können Sie …?，整句用问号；Ich weiß nicht … 是陈述，可用句号。',
      examples: [
        [
          'Wissen Sie, ob der Bus noch fährt?',
          '您知道公交车还开不开吗？',
          '直接问题是 Fährt der Bus noch?，答案是是或否，用 ob。',
          'fährt 到从句末，外层 Wissen Sie 是问句。',
        ],
        [
          'Ich möchte wissen, wo der Kurs stattfindet.',
          '我想知道课程在哪儿举行。',
          '缺地点，保留 wo。',
          'stattfinden 末置并连写。',
        ],
        [
          'Sag mir bitte, an wen du geschrieben hast.',
          '请告诉我你给谁写了信。',
          '书写对象用 an wen 作为整块放从句首。',
          '完成时助动词 hast 放在分词后。',
        ],
      ],
      pitfalls:
        'dass 报告已陈述的内容，ob 保留未确定的是或否问题。wenn 不常代替普通的嵌入 ob。不应保留间接问句内部的直接问句动词首位，例如 *ob fährt der Bus。',
      recap:
        '先看原问句问是否或问细节，保持正确引导词，再检查末位、逗号和整句标点。',
    },
    [
      [
        'c01',
        'Ist der Laden offen? 嵌入 Ich weiß nicht…',
        'ob der Laden offen ist',
        'dass der Laden offen ist',
        'ob ist der Laden offen',
        '一般问句嵌入用 ob，变位在末。',
      ],
      [
        'c02',
        'Wann fährt der Zug ab? 选正确间接形式。',
        'wann der Zug abfährt',
        'ob der Zug wann abfährt',
        'wann fährt der Zug ab',
        '保留 Wann 的时间询问，末位一体 abfährt。',
      ],
      [
        'c03',
        '哪项的句号应由主句决定？',
        'Ich weiß nicht, wo er wohnt.',
        'Wissen Sie, wo er wohnt?',
        'Wo wohnt er?',
        '外层是陈述，不需要问号。',
      ],
      [
        'f04',
        'Weißt du, ___ Mia morgen kommt?（不知道来不来）',
        'ob',
        '是非信息用 ob。',
      ],
      [
        'f05',
        'Sag mir bitte, ___ das Büro ist.（问位置）',
        'wo',
        '直接的地方问题保留 wo。',
      ],
      [
        'f06',
        'Ich frage mich, ___ die Tür offen ist.（问为什么）',
        'warum',
        '询问原因保留 warum。',
      ],
      [
        'f07',
        'Können Sie sagen, ___ der Film beginnt?（问几点）',
        'wann',
        '把 Wann 原样作为从句疑问词。',
      ],
      [
        'f08',
        'Wir wissen nicht, mit ___ der Chef spricht.（和谁，问人）',
        'wem',
        'mit 后用第三格 wem。',
      ],
      [
        'f09',
        'Sag mir, ___ du wartest.（等什么，warten auf）',
        'worauf',
        '问非人介词对象保留 worauf。',
      ],
      [
        'f10',
        'Ich möchte wissen, ob du morgen ___.（mitkommen）',
        'mitkommst',
        '可分动词末端一体 mitkommst。',
      ],
      [
        'f11',
        'Weißt du, wann sie angekommen ___?（sie 指一人，完成时）',
        'ist',
        '助动词从句末用单数 ist。',
      ],
      [
        'c12',
        '哪一句保留未知的「是否」？',
        'Mia fragt, ob er kommt.',
        'Mia erzählt, dass er kommt.',
        'Mia bestätigt, dass er kommt.',
        'ob 引出未知问题。',
      ],
      [
        'f13',
        'Ich weiß nicht, ___ heute anruft.（问谁是来电者）',
        'wer',
        '直接问法 Wer ruft an?，嵌入后仍用 wer。',
      ],
      [
        'o14',
        '以 Können Sie 开头排「您能告诉我火车何时开吗」，间接问句在最后。',
        ['können', 'Sie', 'mir', 'sagen,', 'wann', 'der Zug', 'abfährt?'],
        'wann 引导细节问题，abfährt 末，外层问号。',
      ],
    ],
  ),
  unit(
    'object-order',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/progr%40mm/5252',
    ],
    {
      start:
        'Ich gebe dem Gast den Schlüssel. 和 Ich gebe ihn ihm. 都有两个对象。区别是一个说出名词，一个只用代词。按默认顺序表达陌生信息时，句子会更易理解。',
      rule: '在无特别强调的主句中，两名词短语常第三格接收者先于第四格事物。一个无重读人称代词常在名词对象前。两个都为无重读人称代词时，常第四格在第三格之前。这是中性信息顺序，突出信息可改序。',
      chart: [
        '最常练的四种组合',
        ['第三格', '第四格', '默认短语顺序'],
        [
          ['名词', '名词', 'dem Gast den Schlüssel'],
          ['代词', '名词', 'ihm den Schlüssel'],
          ['名词', '代词', 'ihn dem Gast'],
          ['代词', '代词', 'ihn ihm'],
        ],
      ],
      method:
        '先按动词和语义定角色，不从位置猜格。再标出两个对象是名词或代词。两个代词优先寻找第四格形式。句首若已经前置对象，应根据强调重新理解，不把中间语序表当硬禁令。',
      examples: [
        [
          'Die Fahrerin gibt dem Kind die Karte.',
          '司机把卡给孩子。',
          '两个对象都是名词，接收者 dem Kind 通常先。',
          'Die Fahrerin 是主语。',
        ],
        [
          'Ich gebe sie dem Kind.',
          '我把它给孩子。',
          'sie 是代替 die Karte 的第四格代词，优先靠前。',
          '名词性接收者在代词后。',
        ],
        [
          'Ich gebe sie ihm.',
          '我把它给他。',
          'sie 第四格，ihm 第三格。',
          '两个无重读代词默认第四格先。',
        ],
      ],
      pitfalls:
        '两个名词的已知/新信息与焦点可以改变顺序，不能把替代语序都判成不合语法。遇到不重读的 es，位置尤其靠前。把完整名词短语替换成代词时，冠词一起被替换。',
      recap:
        '先按格判角色，再按对象形式定中性顺序。若题目强调焦点，按题设处理。',
    },
    [
      [
        'c01',
        '两个都是无重读代词，默认哪个？',
        'sie ihm',
        'ihm sie',
        'ihm ihm',
        '默认第四格 sie 在第三格 ihm 前。',
      ],
      [
        'c02',
        '两个名词，按课上中性顺序选择。',
        'dem Gast den Beleg',
        'den Gast dem Beleg',
        'dem Gast dem Beleg',
        '接收者第三格，物第四格。',
      ],
      [
        'c03',
        '哪项是「我把它给那位女同事」，ein Heft 用 es 且不强调？',
        'Ich gebe es der Kollegin.',
        'Ich gebe ihr der Kollegin.',
        'Ich gebe es die Kollegin.',
        '代词 es 优先，Kollegin 作为第三格接收者。',
      ],
      [
        'f04',
        'Lea schickt ___ den Bericht.（给我，不重读）',
        'mir',
        '接收者用第三格 mir。',
      ],
      [
        'f05',
        'Ich reiche den Gästen die Karten. 把两宾语改成代词，填第四格：Ich reiche ___ ihnen.',
        'sie',
        'Karten 复数第四格 sie，先于 ihnen。',
      ],
      [
        'f06',
        'Nora zeigt dem Kind das Foto. 换接收者为代词：Nora zeigt ___ das Foto.',
        'ihm',
        'Kind 中性，第三格 ihm。',
      ],
      [
        'f07',
        'Wir legen es auf den Tisch. es 是什么格？用中文格号作答。',
        '第四格',
        'legen 直接对象为第四格 es。',
      ],
      [
        'f08',
        'Mia bringt mir den Schlüssel. 把钥匙换成代词，按默认次序。Mia bringt ___ mir.',
        'ihn',
        'Schlüssel 阳性第四格 ihn。',
      ],
      [
        'f09',
        '他把信寄给这位女负责人。按默认代词顺序补接收者：Er schickt ihn ___.',
        'ihr',
        'Leiterin 阴性第三格 ihr，在 ihn 后。',
      ],
      [
        'f10',
        'Wir geben dir die Bücher. 把书换成代词：Wir geben ___ dir.',
        'sie',
        '书是复数第四格。',
      ],
      [
        'c11',
        '哪项是一个代词优先于名词对象的例子？',
        'Sie bringt ihm die Mappe.',
        'Sie bringt dem Chef die Mappe.',
        'Sie bringt sie ihm.',
        'ihm 是代词，die Mappe 是名词对象。',
      ],
      [
        'c12',
        '为什么 den Tisch 不能被当作受赠者？',
        '它在给桌子的句子里是第四格物件',
        '因为它总在句末',
        '因为男性名词不接收',
        '角色由动词和情境决定，不能只看位置。',
      ],
      [
        'f13',
        'Der Paketbote reicht es ___.（给他们，代词）',
        'ihnen',
        '第三格复数 ihnen，位于无重读 es 之后。',
      ],
      [
        'o14',
        '以 Ich 开头依默认语序排「我把它给你」。用 es 和 dir。',
        ['ich', 'gebe', 'es', 'dir.'],
        '两无重读代词时 es 第四格先。',
      ],
    ],
  ),
]
