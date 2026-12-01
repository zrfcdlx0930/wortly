import { unit } from './unit'

export default [
  unit(
    'preposition-duration',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/vggf/2262?termini=both',
    ],
    {
      start:
        'seit drei Tagen、vor drei Tagen、ab Montag 都把一句话放到时间线上，却分别回答「一直多久」「发生在多久前」「从何时起生效」。最先分辨事件还在持续没有，比先背所有形式有效。',
      rule: 'seit 指从过去开始、到参照点仍持续，接第三格。vor 表过去的点，如 vor zwei Wochen，接第三格。ab 突出起始边界，可用 ab Montag 或 ab dem zweiten Mai；起点可以是现在、未来或叙述中的某时。bis 给终点，für 可给预计期限。',
      chart: [
        '六种时间线标记',
        ['你在问什么', '形式', '时间线'],
        [
          ['持续到现在', 'seit drei Wochen', '过去开始 → 仍在'],
          ['距今多久之前', 'vor drei Wochen', '过去某个点'],
          ['从哪时起有效', 'ab nächster Woche', '起始点 → 之后'],
          ['什么时候前结束', 'bis Freitag', '→ 截止'],
          ['打算持续多久', 'für zwei Monate', '规划的长度'],
        ],
      ],
      method:
        '先画开始点、说话时刻和终点。现今仍在的状态常用 seit 加现在时。一次过去事件常与 vor 加过去表达搭配。告诉别人某项安排从何时起，用 ab 指边界。若裸的数字长度不是到现在，还可用 drei Tage lang。',
      examples: [
        [
          'Seit zwei Monaten arbeite ich hier.',
          '我来这里工作已经两个月了。',
          '工作从过去开始，现今仍在。',
          '现在时 arbeite 配 seit，Monaten 有第三格复数的 -n。',
        ],
        [
          'Vor zwei Monaten bin ich hierhergezogen.',
          '我两个月前搬到这里。',
          '搬家是过去的一次事件，vor 定位这一点。',
          'sein 加分词说已经完成的搬迁。',
        ],
        [
          'Ab dem ersten Mai gelten neue Öffnungszeiten.',
          '新营业时间从五月一日起生效。',
          'ab 表生效边界，不表示已经持续多久。',
          '带冠词的日期短语这里用第三格 dem ersten Mai。',
        ],
      ],
      pitfalls:
        'seit 最终参照也可能由过去叙述提供，例如 Er wohnte damals schon seit einem Jahr dort. “到那时仍在”的意义和句子用过去时不冲突。bis zum Freitag 的第三格由 zu 带来，不是所有 bis 后都要同一个格。',
      recap:
        '持续到参照点用 seit，过去事件定位用 vor，起始边界用 ab。结合时态和名词尾检查。',
    },
    [
      [
        'c01',
        '现在仍住在这里，两年前开始。',
        'seit zwei Jahren',
        'vor zwei Jahren',
        'bis vor zwei Jahren',
        '持续至今用 seit。',
      ],
      [
        'c02',
        '两年前发生的一次会议。Das Treffen war ___.',
        'vor zwei Jahren',
        'seit zwei Jahren',
        'ab zwei Jahren',
        '一次过去事件用 vor。',
      ],
      [
        'c03',
        '从四月开始改票价。___ April ändern sich die Preise.',
        'Ab',
        'Seit（说明已经持续）',
        'Vor',
        '宣布起点用 Ab。',
      ],
      [
        'f04',
        'Nora arbeitet ___ drei Monaten im Team.（仍在）',
        'seit',
        '持续到现在。',
      ],
      [
        'f05',
        'Das Geschäft hat ___ zehn Minuten geschlossen.（十分钟前关门）',
        'vor',
        '过去动作的时点。',
      ],
      [
        'f06',
        '___ Montag können Sie online buchen.（从下周一生效，写句首）',
        'Ab',
        '起始边界 Ab。',
      ],
      ['f07', 'Wir bleiben ___ Sonntag.（直到周日）', 'bis', '终点 bis。'],
      [
        'f08',
        '___ zwei Wochen lerne ich jeden Abend.（持续两周，句首）',
        'Seit',
        '持续用 Seit。',
      ],
      [
        'f09',
        'Der Plan gilt ab ___ ersten Juli.（定冠词）',
        'dem',
        '带冠词的日期常用 dem。',
      ],
      [
        'f10',
        'Er ist vor drei ___ angekommen.（die Stunde 的第三格复数）',
        'Stunden',
        'vor 要第三格，Stunden 已以 -n 结束。',
      ],
      [
        'f11',
        'Sie hat das Zimmer ___ einen Monat gemietet.（租一个月，时段长度）',
        'für',
        'für 表计划时长，跟第四格。',
      ],
      [
        'c12',
        '哪句表示过去曾持续且当时仍如此？',
        'Damals arbeitete er seit einem Jahr dort.',
        'Vor einem Jahr findet er hier Arbeit.',
        'Ab heute gilt der Plan.',
        '过去叙述可以把 seit 的参照落在 damals。',
      ],
      [
        'f13',
        'Der Termin bleibt bis ___ Freitag offen.（正式表达，写 zu 与定冠词缩合）',
        'zum',
        'bis zum 中的 dem 由 zu 触发。',
      ],
      [
        'o14',
        '以 Vor einer Woche 开头排「一周前我们收到了这个包裹」，用完成时，分词最后。',
        ['vor einer Woche', 'haben', 'wir', 'das Paket', 'bekommen.'],
        'vor 给过去时点，完成时框架正确。',
      ],
    ],
  ),
  unit(
    'preposition-genitive',
    [
      'https://grammis.ids-mannheim.de/vggf/2262?termini=both',
      'https://www.duden.de/deklination',
    ],
    {
      start:
        '写通知时会用 wegen des Wetters、trotz der Kälte、während der Sitzung 精确地说原因、反差和同时发生。这里用第二格名词短语。先从书面常见形态入手，再认识口语里为何会听见第三格。',
      rule: '本课在正式书面场景练 wegen、trotz、während、innerhalb、außerhalb 加可识别的第二格。wegen 给原因，trotz 表尽管，während 表同时，innerhalb/außerhalb 表范围内外。它们可以直接接名词短语。若用从句，weil、obwohl 等结构另有动词语序。',
      chart: [
        '常见第二格短语',
        ['关系', '介词', '例'],
        [
          ['原因', 'wegen', 'wegen des Windes'],
          ['反预期', 'trotz', 'trotz des Windes'],
          ['同时', 'während', 'während der Sitzung'],
          [
            '界限',
            'innerhalb / außerhalb',
            'innerhalb eines Monats / außerhalb der Stadt',
          ],
        ],
      ],
      method:
        '先确认要表达的是因果还是反差。接名词时选择介词，再按其自己的性数找第二格形式。阳、中性常见 des 加名词 -(e)s，阴性和复数定冠词 der。若后面有独立主语和变位动词，则要区分介词和同形连词。',
      examples: [
        [
          'Wegen des starken Winds bleibt die Fähre im Hafen.',
          '由于风大，轮渡留在港里。',
          'wegen 提供停航原因。',
          'des Winds 是阳性属格，starken 是定冠词后的定语。',
        ],
        [
          'Trotz der Warnung ging Mina hinaus.',
          '尽管收到警告，米娜还是出去了。',
          '警告通常会让人不出门，此处实际相反。',
          'Warnung 阴性第二格冠词 der。',
        ],
        [
          'Während der Probe bleibt die Tür geschlossen.',
          '排练期间门保持关闭。',
          'während 后是名词短语。',
          '若改为 während die Gruppe probt，就是连词，从句动词末置。',
        ],
      ],
      pitfalls:
        '口语或某些地区常见 wegen dem Wetter 等第三格，另有部分句法环境本就接受第三格。不要泛称不合语法。本课题设要求正式书面属格时用 wegen des Wetters。hinter 和 während 拼写开头也不意味着同一种支配。',
      recap: '按关系选择介词，确定是否为名词短语，再按书面属格选词形。',
    },
    [
      [
        'c01',
        '因维修而关闭（正式公告）。',
        'wegen der Reparatur',
        'trotz der Reparatur',
        'während die Reparatur',
        'wegen 指原因，后接阴性第二格。',
      ],
      [
        'c02',
        '尽管下雨仍继续。___ des Regens arbeiten wir weiter.',
        'Trotz',
        'Wegen',
        'Innerhalb',
        '逆预期用 Trotz。',
      ],
      [
        'c03',
        '哪项后面是独立从句？',
        'während sie probt',
        'während der Probe',
        'während des Films',
        '有独立主语 sie 和变位动词 probt。',
      ],
      [
        'f04',
        'Wegen ___ Sturms fällt das Spiel aus.（阳性定冠词）',
        'des',
        'Sturm 阳性第二格冠词 des。',
      ],
      [
        'f05',
        'Trotz ___ Müdigkeit lernt sie weiter.（阴性定冠词）',
        'der',
        '第二格阴性 der。',
      ],
      [
        'f06',
        'Innerhalb ___ Monats erhalten Sie eine Antwort.（不定冠词）',
        'eines',
        'Monat 阳性第二格 eines。',
      ],
      [
        'f07',
        'Außerhalb ___ Öffnungszeiten ist das Büro zu.（复数）',
        'der',
        '第二格复数 der。',
      ],
      [
        'f08',
        'Während ___ Gesprächs klingelt das Telefon.（定冠词）',
        'des',
        'Gespräch 中性，第二格 des。',
      ],
      [
        'f09',
        'Der Weg ist wegen des starken ___ gesperrt.（der Regen，第二格）',
        'Regens',
        '阳性第二格 Regens。',
      ],
      [
        'f10',
        'Trotz ___ lauten Musik schlief Lina gut.（定冠词）',
        'der',
        'Musik 阴性第二格。',
      ],
      [
        'c11',
        '换成完整原因从句，哪项正确？',
        'weil das Wetter schlecht ist',
        'wegen das Wetter ist schlecht',
        'weil des schlechten Wetters',
        'weil 是连词，要完整从句。',
      ],
      [
        'f12',
        'Die Hilfe kommt innerhalb zweier ___.（der Tag 的第二格复数）',
        'Tage',
        '完整标准短语 innerhalb zweier Tage。',
      ],
      [
        'c13',
        '明确要求正式公告第二格，哪项满足？',
        'wegen des Wetters',
        'wegen dem Wetter',
        'wegen das Wetter',
        'des Wetters 是准确的第二格。',
      ],
      [
        'o14',
        '以 Trotz 开头排「尽管警告，他们仍下水」。介词短语给出复数施事前的第一个成分。',
        ['trotz der Warnung', 'gingen', 'sie', 'ins Wasser.'],
        'Trotz der Warnung 一成分，第二格 der，变位 gingen 在第二位。',
      ],
    ],
  ),
]
