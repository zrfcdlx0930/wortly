import { unit } from './unit'

export default [
  unit(
    'adjective-paradigms',
    [
      'https://grammis.ids-mannheim.de/kontrastive-grammatik/3627',
      'https://www.duden.de/deklination/adjektive/neu',
    ],
    {
      start:
        'ein roter Stift、den roten Stift、rotes Papier 三段词都描述颜色，但形容词尾巴不同。中级学习的任务是能在购买记录、说明与过去叙述中灵活判断，而不是逐个死背同一个颜色词。',
      rule: '先明确是名词前的定语。再联合格、性、数和限定词类型选表。定冠词后通常由冠词明确性数格，形容词用 -e 或 -en。ein 类的零词尾格需要形容词补足标记。无冠词时形容词多承担强变化。',
      chart: [
        '对照三类变化',
        ['位置', '定冠词类', 'ein 类', '无冠词'],
        [
          [
            '主格阳性',
            'der frische Wind',
            'ein frischer Wind',
            'frischer Wind',
          ],
          ['第四格中性', 'das rote Papier', 'ein rotes Papier', 'rotes Papier'],
          [
            '第三格阴性',
            'mit der weichen Bürste',
            'mit einer weichen Bürste',
            'mit weicher Bürste',
          ],
          [
            '第三格复数',
            'mit den neuen Geräten',
            'mit meinen neuen Geräten',
            'mit neuen Geräten',
          ],
          [
            '第二格中性',
            'des warmen Wassers',
            'eines warmen Wassers',
            'warmen Wassers',
          ],
        ],
      ],
      method:
        '从整个名词短语找中心名词，不从位置猜格。先定格，再看定冠词、ein 类或无冠词。若是 ein 类，注意阳性主格、中性主格及中性第四格三个零词尾格。词尾定好后再处理拼写，例如 hoch→hoh-，dunkel→dunkl-。若名词是第三格复数，还要单独检查名词的 -n。',
      examples: [
        [
          'Ich suche einen schmalen Tisch. Ein schmaler Tisch passt besser.',
          '我在找一张窄桌子。窄桌子更合适。',
          '第四格阳性的 einen 已有 -en 标记，形容词 schmalen。',
          '第二句桌子是主语，ein 无尾，由 schmaler 标出阳性。',
        ],
        [
          'Wir reinigen die Fläche mit warmem Wasser.',
          '我们用温水清洁表面。',
          'mit 要第三格，Wasser 中性且前面无冠词。',
          '用 -em 标出这些信息，形成 warmem。',
        ],
        [
          'Der Geruch frischen Kaffees zieht durch den Raum.',
          '新鲜咖啡的香气飘过整个房间。',
          'Kaffees 是阳性第二格无冠词。',
          '形容词强变化在这个格使用 -en，不类推为 frisches。',
        ],
      ],
      pitfalls:
        '多个定语常按同一结构变化，如 mit kaltem klarem Wasser。限定量词后的变格随特定词和语境变化，本课以稳定的 die、mein、zwei 等为主。die beiden kleinen Kinder 和 zwei kleine Kinder 不能按同一限定词规则直接替换。',
      recap: '先判断是不是名词前的形容词 → 格/性/数 → 限定词 → 拼写和名词尾。',
    },
    [
      [
        'c01',
        '第一格阳性、ein 类。',
        'ein schmaler Weg',
        'ein schmale Weg',
        'ein schmalen Weg',
        '阳性主格 ein 无尾，形容词显性 -er。',
      ],
      [
        'c02',
        '无冠词第三格中性。',
        'mit klarem Wasser',
        'mit klares Wasser',
        'mit klaren Wasser',
        '中性第三格强变化 -em。',
      ],
      [
        'c03',
        '用定冠词，第三格复数普通复数 Hefte。',
        'mit den alten Heften',
        'mit den alten Hefte',
        'mit den altem Heften',
        '定冠词后 -en，名词第三格复数加 -n。',
      ],
      [
        'f04',
        'Ein ___ Plan liegt auf dem Tisch.（genau）',
        'genauer',
        '阳性第一格零标记 ein，用 -er。',
      ],
      [
        'f05',
        'Wir brauchen frisches Brot und ___ Käse.（mild，无冠词）',
        'milden',
        'Käse 阳性第四格强变化 -en。',
      ],
      [
        'f06',
        'Sie arbeitet mit einer ___ Lampe.（neu，填完整形容词）',
        'neuen',
        'einer 后阴性第三格用 -en。',
      ],
      [
        'f07',
        'Nach ___ Prüfung ruhe ich mich aus.（kurz，无冠词）',
        'kurzer',
        'nach 固定第三格，阴性无冠词 -er。',
      ],
      [
        'f08',
        'Der Duft ___ Brotes war deutlich.（geröstet，无冠词）',
        'gerösteten',
        '阳性中性第二格强变化都用 -en。',
      ],
      [
        'f09',
        'Ich wähle ein ___ Blatt.（leer）',
        'leeres',
        '中性第四格 ein 零词尾，用 -es。',
      ],
      [
        'f10',
        'Mit ___ Tüchern geht es schneller.（trocken，无冠词）',
        'trockenen',
        '第三格复数无冠词强变化 -en。',
      ],
      [
        'f11',
        'Wir rufen unsere ___ Nachbarn an.（neu）',
        'neuen',
        '物主限定词 unsere 标复数，后用 -en。',
      ],
      [
        'f12',
        'Auf dem Foto sieht man die ___ Decke.（hoch，第四格）',
        'hohe',
        '定冠词后阴性四格 -e，词干 hoh-。',
      ],
      [
        'f13',
        'Lena liest zwei ___ Artikel.（neu）',
        'neue',
        '基数 zwei 后按无普通冠词的第四格复数 -e。',
      ],
      [
        'f14',
        'Der Rand eines ___ Glases ist gesprungen.（dünn）',
        'dünnen',
        'eines 后第二格定语用 -en。',
      ],
      [
        'f15',
        'Mit ___ Milch schmeckt es gut.（warm，无冠词）',
        'warmer',
        'Milch 阴性，第三格强变化 -er。',
      ],
      [
        'c16',
        '哪一句的形容词是表语，无需定语词尾？',
        'Die Bürste bleibt weich.',
        'die weiche Bürste',
        'mit einer weichen Bürste',
        'bleibt 后独立说明性质，不需定语尾。',
      ],
      [
        'c17',
        '哪项是阳性属格的无冠词搭配？',
        'der Geschmack starken Kaffees',
        'der Geschmack starkes Kaffees',
        'der Geschmack starker Kaffees',
        '阳性属格强变化也是 -en。',
      ],
      [
        'o18',
        '以 Der Duft 开头排「新鲜烘焙的面包的香气令人愉快」，把属格放 Duft 后。',
        ['der Duft', 'frisch gebackenen Brotes', 'ist', 'angenehm.'],
        'Brotes 中性第二格，定语 gebackenen -en，frisch 作状语不变。',
      ],
    ],
  ),
  unit(
    'adjective-case',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://grammis.ids-mannheim.de/terms/view/1897',
    ],
    {
      start:
        'Das ist mir wichtig. 并非「重要的我」而是「这个对我重要」。有些形容词作表语时还需要说相对于谁、对谁重要、与谁相似。这个补充对象也有相应的格或固定介词。',
      rule: 'ähnlich、bekannt、wichtig、egal 等常配第三格的对比或体验对象。几个形容词可带表示度量的第四格，如 einen Meter breit。还有固定介词的表语搭配，如 stolz auf + 第四格，zufrieden mit + 第三格。',
      chart: [
        '三类补足方式',
        ['形容词', '需要什么', '例'],
        [
          [
            'ähnlich / wichtig',
            '第三格人或物',
            'dem Entwurf ähnlich / mir wichtig',
          ],
          ['breit / lang', '度量短语', 'einen Meter breit'],
          [
            'stolz / zufrieden',
            '固定介词及其格',
            'auf ihren Sohn stolz / mit dem Ergebnis zufrieden',
          ],
        ],
      ],
      method:
        '先看形容词本身要什么补足关系，再处理这个对象用直接的格还是介词。如果是固定介词，记整项搭配。例如 stolz auf 的格来自 auf 在该词义的约定。形容词自己处于表语位置时不因补足语变词尾。',
      examples: [
        [
          'Diese Skizze ist dem Plan sehr ähnlich.',
          '这幅草图和方案很相似。',
          'ähnlich 要相比较的对象，Plan 阳性第三格 dem。',
          'ähnlich 始终是表语原形。',
        ],
        [
          'Der Gang ist genau einen Meter breit.',
          '走廊正好一米宽。',
          'einen Meter 说明宽度，采用度量第四格。',
          '该短语不是 breit 的接收者。',
        ],
        [
          'Wir sind mit dem Ergebnis zufrieden.',
          '我们对结果满意。',
          'zufrieden 搭配 mit；mit 决定第三格。',
          '中性的 Ergebnis 用 dem。',
        ],
      ],
      pitfalls:
        'Ich bin ihr böse 的 ihr 是阴性第三格。不要以为所有形容词的补足语都可改成 für。für mich wichtig 也自然，但结构不同。题设选择必须指定目标搭配或给出明确的语境。',
      recap:
        '查形容词要求的补足类型，保持表语原形。用第三格的体验者、度量与介词搭配要分开。',
    },
    [
      [
        'c01',
        'Das Ergebnis ist ___ wichtig.（用无介词结构，对我）',
        'mir',
        'mich',
        'ich',
        '直接体验对象用第三格。',
      ],
      [
        'c02',
        '哪项是「我对这份结果满意」？',
        'Ich bin mit dem Ergebnis zufrieden.',
        'Ich bin auf das Ergebnis zufrieden.',
        'Ich bin den Ergebnis zufrieden.',
        'zufrieden mit + 第三格。',
      ],
      [
        'c03',
        '「一米宽」的标准说法？',
        'einen Meter breit',
        'einem Meter breit',
        'ein Meter breite',
        '度量短语用第四格，表语 breit 不变。',
      ],
      [
        'f04',
        'Das Gesicht ist ___ bekannt.（对你，无介词）',
        'dir',
        '以第三格表示体验者。',
      ],
      [
        'f05',
        'Ihr Sohn ist ___ Vater ähnlich.（她儿子的父亲，第三格定冠词）',
        'dem',
        'ähnlich 配第三格阳性冠词 dem。',
      ],
      [
        'f06',
        'Der Fehler ist ___ egal.（对他，无介词）',
        'ihm',
        'er 的第三格是 ihm。',
      ],
      [
        'f07',
        'Die Brücke ist ___ Meter breit.（一米，拼出冠词）',
        'einen',
        '度量第四格阳性 einen。',
      ],
      [
        'f08',
        'Sie ist stolz ___ ihr Team.（固定介词）',
        'auf',
        'stolz auf + 第四格。',
      ],
      [
        'f09',
        'Lina ist zufrieden ___ ihrem Platz.',
        'mit',
        'zufrieden mit + 第三格。',
      ],
      [
        'f10',
        'Ich bin ___ nicht böse.（对您，敬称直接补足）',
        'Ihnen',
        'böse 可配体验者第三格，敬称大写。',
      ],
      [
        'f11',
        'Das Passwort ist ___ bisher unbekannt.（对我们，无介词）',
        'uns',
        'wir 的第三格 uns。',
      ],
      [
        'c12',
        '哪一项中的词语表示度量，而不是所涉及的人？',
        'einen Monat alt',
        'ihr wichtig',
        'dem Original ähnlich',
        '时间度量 einen Monat 是第四格。',
      ],
      [
        'f13',
        'Das Glas ist einen Zentimeter ___.（dick，作表语）',
        'dick',
        '表语没有额外的词尾。',
      ],
      [
        'o14',
        '以 Das Muster 开头排「这个图案跟原图很像」，把原图短语放在 sehr 前面。',
        ['das Muster', 'ist', 'dem Original', 'sehr ähnlich.'],
        '相似对象第三格，中性 dem；ähnlich 保持原形。',
      ],
    ],
  ),
]
