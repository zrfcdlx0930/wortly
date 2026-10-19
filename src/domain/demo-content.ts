// 阶段01独立交互样板，不进入候选或正式词库集合。
export const exampleWords = [
  {
    article: 'der',
    word: 'Apfel',
    translation: '苹果',
    plural: 'die Äpfel',
    example: 'Ich esse einen Apfel.',
    exampleTranslation: '我吃一个苹果。',
    grammar:
      'Apfel 是阳性名词，记忆时把 der 和单词一起记。复数为 Äpfel，a 变为 ä。例句中 einen Apfel 作直接宾语，使用第四格。',
  },
  {
    article: 'das',
    word: 'Buch',
    translation: '书',
    plural: 'die Bücher',
    example: 'Das Buch ist interessant.',
    exampleTranslation: '这本书很有趣。',
    grammar:
      'Buch 是中性名词，与 das 一起记。复数为 Bücher，u 变为 ü，并加 -er。德语名词的首字母要大写。',
  },
  {
    article: 'die',
    word: 'Straße',
    translation: '街道',
    plural: 'die Straßen',
    example: 'Die Straße ist lang.',
    exampleTranslation: '这条街很长。',
    grammar:
      'Straße 是阴性名词，与 die 一起记。复数在词尾加 -n。字母 ß 是德语字母，不是字母 B。',
  },
] as const
