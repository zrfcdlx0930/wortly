import { unit } from './unit'

export default [
  unit(
    'noun-dative',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://static.dw.com/downloads/59838099/grammatikuebersicht-nicos-weg-a2.pdf',
    ],
    {
      start:
        '把包裹寄给谁、给哪位顾客一张收据、跟哪位邻居说话，德语常借第三格表达。它不仅回答「给谁」，也出现在一些动词和介词后面。先在常见句子里分清两个对象。',
      rule: '第三格 Dativ 常标记 geben、schicken、zeigen 的接收者，物件多是第四格。helfen、danken、antworten 可以直接要求第三格。mit、bei、von 等介词后固定用第三格。不要根据是否是人来选格。',
      chart: [
        '第三格名词短语',
        ['性数', '定冠词', '不定或否定'],
        [
          ['阳性', 'dem Freund', 'einem Freund'],
          ['阴性', 'der Mutter', 'einer Mutter'],
          ['中性', 'dem Kind', 'einem Kind'],
          ['复数', 'den Leuten', 'keinen Leuten'],
        ],
      ],
      method:
        '先找支配者。若对象有介词，由介词定格。没有介词时查动词的搭配，再区分接收者和被给出的东西。最后按性数选冠词，复数常检查名词末尾有没有需加的 -n。',
      examples: [
        [
          'Die Verkäuferin gibt dem Kunden den Beleg.',
          '女售货员把收据给了这位顾客。',
          '顾客是接收者，阳性第三格用 dem。',
          '收据是被给出的东西，Beleg 阳性第四格用 den。',
        ],
        [
          'Wir danken der Fahrerin für ihre Hilfe.',
          '我们感谢这位女司机的帮助。',
          'danken 配第三格，Fahrerin 阴性，冠词用 der。',
          'für 另起介词短语，不能拿它的格覆盖 der Fahrerin。',
        ],
        [
          'Mia spricht mit einem Kind.',
          '米娅和一个孩子说话。',
          'mit 本身指定第三格。',
          'Kind 中性，用 einem。',
        ],
      ],
      pitfalls:
        'Ich sehe den Mann 与 Ich helfe dem Mann 的人相同，格由 sehen 和 helfen 决定。第三格的 der Frau 不表阳性。复数 den Kindern 中 den 是冠词，-n 是第三格复数名词的额外变化，两处都要检查。',
      recap: '先找动词或介词，再判接收者或对象角色，最后查第三格冠词与复数尾。',
    },
    [
      [
        'c01',
        'Ich gebe ___ Kind das Heft.（定指）',
        'dem',
        'das',
        'den',
        'Kind 是中性接收者，用 dem。',
      ],
      [
        'c02',
        'Wer hilft ___ Frau?（特指，阴性）',
        'der',
        'die',
        'dem',
        'helfen 要第三格，阴性定冠词 der。',
      ],
      [
        'c03',
        'Er zeigt dem Gast den Weg. 被展示的是什么？',
        'den Weg',
        'dem Gast',
        'Er',
        'Weg 是被展示的路线，Gast 才是接收者。',
      ],
      [
        'f04',
        'Die Post bringt ___ Nachbarin ein Paket.（不定指）',
        'einer',
        '阴性第三格不定冠词 einer。',
      ],
      [
        'f05',
        'Ich danke ___ Techniker.（定指，阳性）',
        'dem',
        'danken 支配第三格。',
      ],
      [
        'f06',
        'Wir fahren mit ___ Bus.（定指，阳性）',
        'dem',
        'mit 固定用第三格。',
      ],
      [
        'f07',
        'Ben antwortet ___ Kind freundlich.（定指，中性）',
        'dem',
        'antworten 的回应对象用第三格。',
      ],
      [
        'f08',
        'Sie leiht ___ Freund ihren Stift.（一位朋友，阳性）',
        'einem',
        '接收者第三格不定冠词 einem。',
      ],
      [
        'f09',
        'Kannst du ___ Gästen die Tür öffnen?（定指，复数）',
        'den',
        '受益者是复数第三格，冠词 den。',
      ],
      [
        'f10',
        'Der Hund folgt ___ Frau.（定指）',
        'der',
        'folgen 的跟随对象用第三格。',
      ],
      [
        'c11',
        '哪句表示「我看见这位医生」？',
        'Ich sehe den Arzt.',
        'Ich sehe dem Arzt.',
        'Ich helfe dem Arzt.',
        'sehen 对象用第四格，不沿用 helfen 的第三格。',
      ],
      [
        'c12',
        '哪处由介词定第三格？',
        'von der Kollegin',
        'den Brief lesen',
        'das Kind sieht',
        'von 决定自己的短语用第三格。',
      ],
      [
        'o13',
        '排成「莉娜给孩子看照片」。以 Lina 开头，先接收者，再照片。',
        ['Lina', 'zeigt', 'dem Kind', 'das Foto.'],
        'zeigen 的接收者是第三格，照片是第四格。',
      ],
    ],
  ),
  unit(
    'noun-dative-plural',
    [
      'https://www.goethe.de/ins/de/de/prf/grm.html',
      'https://www.duden.de/deklination',
    ],
    {
      start:
        'mit den Freunden 和 die Freunde 说的是同一群朋友。除了 den，名词这里还多了一个 -n。读清单、说和谁一起时，常要把普通复数换成第三格复数。',
      rule: '先找词典的普通复数。第三格复数中，如果复数末尾没有 -n 或 -s，通常加 -n。如果已有 -n（含 -en），或是 -s 复数，名词不再加尾巴。定冠词一律 den。',
      chart: [
        '先看普通复数末尾',
        ['普通复数', '第三格短语', '判断'],
        [
          ['die Kinder', 'mit den Kindern', '-er 后再加 -n'],
          ['die Hände', 'mit den Händen', '-e 后再加 -n'],
          ['die Türen', 'mit den Türen', '已是 -n 结尾'],
          ['die Autos', 'mit den Autos', '-s 复数不加'],
        ],
      ],
      method:
        '确认语境真是多个对象，如 mit drei … 或 bei den …. 先按词条写出复数，保留变音与原词尾，再查最后一个字母。在无冠词短语 drei Kindern 中，只要第三格条件成立，名词仍要加尾。',
      examples: [
        [
          'Wir gehen mit drei Kindern ins Museum.',
          '我们和三个孩子一起去博物馆。',
          'mit 指定第三格，drei 指复数。',
          'Kinder 不以 -n 或 -s 结束，加 -n。',
        ],
        [
          'Mia hängt Bilder zwischen den Türen auf.',
          '米娅把图片挂在几扇门之间。',
          '此处在门之间的位置，使用第三格。',
          'Türen 已以 -n 结束，不能写 Tür en n。',
        ],
        [
          'Bei den Taxis wartet die Reisegruppe.',
          '旅行团在出租车旁等。',
          'bei 要第三格。',
          'Taxis 是 -s 复数，冠词改 den，名词保持。',
        ],
      ],
      pitfalls:
        '不要把 mit den Büchern 记成 Bücher 的普通复数。独立背 die Bücher，只有第三格才接 -n。不要把第三格复数规律套给单数，mit dem Buch 的 Buch 不加 -n。',
      recap:
        '先找普通复数，再看格。第三格复数记 den ，名词末尾已有 -n 或 -s 就不另加。',
    },
    [
      [
        'c01',
        '普通复数是 Bäume。选第三格。',
        'bei den Bäumen',
        'bei den Bäume',
        'bei dem Bäumen',
        '第三格复数 den，Bäume 加 -n。',
      ],
      [
        'c02',
        '普通复数是 Autos。选第三格。',
        'mit den Autos',
        'mit den Autosn',
        'mit die Autos',
        '复数 -s 不另加 -n。',
      ],
      [
        'c03',
        '哪种普通复数无需加 -n？',
        'die Blumen',
        'die Bücher',
        'die Freunde',
        'Blumen 已以 n 结尾。',
      ],
      [
        'f04',
        'Wir spielen mit den ___.（普通复数：Bälle）',
        'Bällen',
        'Bälle 加 -n。',
      ],
      [
        'f05',
        'Sie spricht mit den ___.（普通复数：Gäste）',
        'Gästen',
        'mit 指定第三格，Gäste 加 -n。',
      ],
      [
        'f06',
        'Er winkt den ___.（普通复数：Schüler）',
        'Schülern',
        'winken 的对象这里用第三格，词尾加 -n。',
      ],
      [
        'f07',
        'Wir telefonieren mit den ___.（普通复数：Nachbarinnen）',
        'Nachbarinnen',
        '本来以 -n 结束，不再加尾。',
      ],
      [
        'f08',
        'Lina kommt mit zwei ___.（普通复数：Babys）',
        'Babys',
        '虽然有 mit，-s 复数不加 -n。',
      ],
      [
        'f09',
        'Das passt zu diesen ___.（普通复数：Kleider）',
        'Kleidern',
        'zu 支配第三格，Kleider 加 -n。',
      ],
      [
        'f10',
        'Ich rede oft mit meinen ___.（普通复数：Eltern）',
        'Eltern',
        'Eltern 本来带末尾 n。',
      ],
      [
        'c11',
        '哪句只说单数？',
        'Ich spreche mit dem Lehrer.',
        'Ich spreche mit den Lehrern.',
        'Ich spreche mit drei Lehrern.',
        'dem Lehrer 是阳性第三格单数。',
      ],
      [
        'o12',
        '排成「我们和邻居们喝茶」，先放 Wir，最后放物品。',
        ['wir', 'trinken', 'mit den Nachbarn', 'Tee.'],
        'Nachbarn 的普通复数已含 n，第三格形态不再变化。',
      ],
    ],
  ),
]
