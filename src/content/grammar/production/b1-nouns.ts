import { unit } from './unit'

export default [
  unit(
    'noun-weak',
    [
      'https://www.duden.de/deklination',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        'der Student 进了句子后，有时变成 den Studenten 或 dem Studenten。这不是复数，也不只因为冠词换格。德语有一组阳性名词，在单数第一格之外名词本身也常带 -n／-en。',
      rule: '典型弱变化名词如 Student、Junge、Kunde、Mensch，单数第一格保留词典形，其他三格加 -(e)n。复数也常以 -(e)n 结尾，须靠冠词和语境判数量。以 -ant、-ent、-ist 结尾的多个人称词可作为查词线索。',
      chart: [
        '两个弱变化词',
        ['格', 'Student', 'Junge'],
        [
          ['第一格', 'der Student', 'der Junge'],
          ['第四格', 'den Studenten', 'den Jungen'],
          ['第三格', 'dem Studenten', 'dem Jungen'],
          ['第二格', 'des Studenten', 'des Jungen'],
        ],
      ],
      method:
        '先判断是不是阳性单数，再看词典是否给出弱变化。如果在第一格保持词条形；若是其他格，根据词干选 -n 或 -en。Junge 已有 -e，加 -n；Student 加 -en。最后检查冠词与格是否一致。',
      examples: [
        [
          'Der Fotograf wartet. Ich sehe den Fotografen.',
          '摄影师在等。我看见这位摄影师。',
          '第一句是主语 Fotograf，没加尾。',
          '第二句是第四格对象，den 之后还要写 Fotografen。',
        ],
        [
          'Die Leiterin erklärt dem Praktikanten den Ablauf.',
          '负责人向实习生解释流程。',
          'Praktikant 是第三格接受者，冠词 dem。',
          '这是弱变化名词，形式 Praktikanten。',
        ],
        [
          'Wir prüfen den Ausweis des Kunden.',
          '我们查验这位顾客的证件。',
          'des Kunden 是所属第二格。',
          'Kunde 加 -n，不套普通阳性的 -(e)s。',
        ],
      ],
      pitfalls:
        '不是所有阳性职业词都弱变。der Lehrer → dem Lehrer。复数是 den Lehrern。Name 属相近混合类，第二格 des Namens。das Herz 是中性特殊形态，使用时查词典。',
      recap:
        '按词典识别弱变类别，再按单数第一格和其他格选尾。不要用 -en 猜数量。',
    },
    [
      [
        'c01',
        'der Student 的单数第四格是哪项？',
        'den Studenten',
        'den Student',
        'die Studenten',
        '阳性弱变第四格冠词 den，名词带 -en。',
      ],
      [
        'c02',
        '哪一个句中的 Studenten 是复数？',
        'Die Studenten warten.',
        'Den Studenten sehe ich.（明确一人）',
        'Dem Studenten helfe ich.',
        '定冠词 die 与复数 warten 标出复数。',
      ],
      [
        'c03',
        '哪个单数名词通常不弱变？',
        'der Lehrer',
        'der Praktikant',
        'der Kunde',
        'Lehrer 单数第三格仍是 Lehrer。',
      ],
      [
        'f04',
        'Nora trifft den ___.（der Junge，单数）',
        'Jungen',
        'Junge 加 -n。',
      ],
      [
        'f05',
        'Die Chefin hilft dem ___.（der Praktikant，单数）',
        'Praktikanten',
        '第三格弱变加 -en。',
      ],
      [
        'f06',
        'Ich suche den ___.（der Zeuge，单数）',
        'Zeugen',
        '第四格弱变 Zeuge 加 -n。',
      ],
      [
        'f07',
        'Das Fahrrad des ___ steht hier.（der Nachbar，弱变单数）',
        'Nachbarn',
        '第二格弱变使用 Nachbarn。',
      ],
      [
        'f08',
        'Der ___ hat die Frage beantwortet.（der Kunde，单数）',
        'Kunde',
        '第一格保持 Kunde。',
      ],
      [
        'f09',
        'Wir sprechen mit dem ___.（der Journalist，单数）',
        'Journalisten',
        '这一词弱变，第三格加 -en。',
      ],
      [
        'f10',
        'Die Schreibweise des ___ ist ungewöhnlich.（der Name，填属格）',
        'Namens',
        'Name 属混合类，第二格 Namens。',
      ],
      [
        'f11',
        'Ada fotografiert den ___.（der Elefant，单数）',
        'Elefanten',
        'Elefant 弱变，第四格加 -en。',
      ],
      [
        'f12',
        'Ich sehe den ___.（der Lehrer，单数）',
        'Lehrer',
        'Lehrer 不属弱变。',
      ],
      [
        'c13',
        '哪个表示「这位顾客」（单数第三格）？',
        'dem Kunden',
        'den Kunden',
        'dem Kunde',
        'dem 加弱变的 Kunden。',
      ],
      [
        'c14',
        'des Menschen 的 -en 说明什么？',
        '弱变的第二格单数',
        '必为复数',
        '第一格单数',
        'des 表单数属格，Menschen 带弱变尾。',
      ],
      [
        'o15',
        '以 Wir 开头排「今天我们接这位实习生」，时间放对象前，前缀末尾。',
        ['wir', 'holen', 'heute', 'den Praktikanten', 'ab.'],
        '第四格弱变，den Praktikanten。',
      ],
    ],
  ),
  unit(
    'noun-genitive',
    [
      'https://www.duden.de/deklination',
      'https://www.goethe.de/ins/de/de/prf/grm.html',
    ],
    {
      start:
        'die Farbe des Tisches 把桌子和颜色放在同一个名词短语里，说明「谁的、哪一部分的」。第二格在新闻、说明和书面短语中常用，也能表达来源或归属。',
      rule: '名词后可接第二格表示所属或关联。阳性和中性用 des/eines，普通名词多加 -(e)s。阴性和复数的定冠词是 der，名词通常不添第二格专用尾。单音节和 s 音结尾常见 -es。',
      chart: [
        '定冠词第二格',
        ['性数', '短语', '观察'],
        [
          ['阳性', 'des Plans', '冠词 des，名词 -(e)s'],
          ['阴性', 'der Reise', '冠词 der'],
          ['中性', 'des Glases', '冠词 des，Glas + -es'],
          ['复数', 'der Fahrgäste', '冠词 der，保留复数'],
        ],
      ],
      method:
        '先找被说明的名词，再问所属是谁。通常先写中心名词，再写第二格短语，例如 der Titel des Buches。所有者的性数决定冠词与词尾。人名如 Leas Fahrrad 常提前，用 -s，已有 s 音结尾常用省字符如 Max’ Fahrrad。',
      examples: [
        [
          'Die Nummer des Zimmers steht auf der Karte.',
          '房间号印在卡片上。',
          '中心是 Nummer，所属的是 Zimmer。',
          'Zimmer 中性，用 des Zimmers。',
        ],
        [
          'Die Meinung der Kollegin ist wichtig.',
          '女同事的意见很重要。',
          'Kollegin 阴性，第二格 der。',
          '主语中心是 Meinung，动词看它。',
        ],
        [
          'Die Fragen der Gäste wurden gesammelt.',
          '客人的问题被收集起来。',
          'Gäste 是复数，冠词 der。',
          '保留普通复数 Gäste，不写 Gästen。',
        ],
      ],
      pitfalls:
        '弱变化阳性不同，如 der Plan des Studenten。口语常有 von + 第三格替代，如 die Tasche von Lea。题设若要求第二格就保留第二格形式。der 可表其他格，结合整个短语判断。',
      recap: '找归属项 → 定该项性数 → 选冠词并检查名词尾。',
    },
    [
      [
        'c01',
        '哪个短语用第二格正确？',
        'der Titel des Buches',
        'der Titel dem Buch',
        'der Titel des Buch',
        'Buch 中性，冠词 des，名词加 -es。',
      ],
      [
        'c02',
        '「这位女同事的号码」。',
        'die Nummer der Kollegin',
        'die Nummer die Kollegin',
        'die Nummer des Kollegin',
        '阴性第二格用 der。',
      ],
      [
        'c03',
        'die Stimmen der Zuschauer 中 der 是什么？',
        '复数第二格',
        '阳性第一格',
        '阴性第四格',
        'Zuschauer 为复数，der 说明所属。',
      ],
      [
        'f04',
        'Die Tür ___ Autos ist offen.（第二格定冠词）',
        'des',
        'Auto 中性。',
      ],
      [
        'f05',
        'Die Mitte des ___ ist frei.（der Platz，第二格用 -es）',
        'Platzes',
        '末尾 tz 后常见 -es。',
      ],
      [
        'f06',
        'Der Klang ___ Musik ist leise.（阴性定指）',
        'der',
        'Musik 阴性，第二格 der。',
      ],
      [
        'f07',
        'Die Farbe des ___ gefällt mir.（das Sofa，第二格）',
        'Sofas',
        'Sofa 中性，第二格加 -s。',
      ],
      [
        'f08',
        'Der Ausweis des ___ fehlt.（der Student）',
        'Studenten',
        'Student 是弱变化。',
      ],
      [
        'f09',
        'Die Taschen ___ Kinder stehen im Flur.（复数第二格）',
        'der',
        '所属者 Kinder 为复数，冠词 der。',
      ],
      [
        'f10',
        'Das ist ___ Jacke.（Lea 的，写人名属格）',
        'Leas',
        '人名前置，通常加 -s。',
      ],
      [
        'f11',
        'Der Eingang ___ Museums ist geschlossen.（定冠词）',
        'des',
        'Museum 中性，第二格 des。',
      ],
      [
        'c12',
        '哪项是口语里「莉娜的票」的替代？',
        'die Karte von Lina',
        'die Karte für Lina（给她用）',
        'die Karte mit Lina',
        'von + 人名表达归属。',
      ],
      [
        'f13',
        'Die Größe eines ___ steht auf dem Schild.（der Raum，允许词尾变体）',
        ['Raums', 'Raumes'],
        '有 -s 与 -es 变体。',
      ],
      [
        'o14',
        '以 Die Tür 开头排「房间的门关着」，把所属紧接 Tür。',
        ['die Tür', 'des Zimmers', 'ist', 'zu.'],
        'des Zimmers 是后置所属，主语中心词 Tür。',
      ],
    ],
  ),
]
