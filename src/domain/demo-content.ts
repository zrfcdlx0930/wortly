// 此处仅存放界面示例，不是正式审核的 A1 词库，也不参与持久化。
export const demoStats = {
  newWords: 3,
  dailyGoal: 5,
  due: 12,
  streak: 4,
  learned: 24,
  reviews: 36,
} as const

export const themes = [
  {
    id: 'greetings',
    name: '你好，世界',
    german: 'Hallo, Welt',
    description: '问候、自我介绍与礼貌表达',
    icon: 'chat',
  },
  {
    id: 'food',
    name: '吃点什么',
    german: 'Essen & Trinken',
    description: '从一颗苹果到一杯咖啡',
    icon: 'apple',
  },
  {
    id: 'family',
    name: '家人与朋友',
    german: 'Familie & Freunde',
    description: '介绍身边重要的人',
    icon: 'users',
  },
  {
    id: 'home',
    name: '我的小天地',
    german: 'Zu Hause',
    description: '房间、家具与日常物品',
    icon: 'house',
  },
  {
    id: 'city',
    name: '走进城市',
    german: 'In der Stadt',
    description: '认路、出行与城市生活',
    icon: 'map',
  },
  {
    id: 'time',
    name: '时间与数字',
    german: 'Zeit & Zahlen',
    description: '日期、时间与基础数字',
    icon: 'clock',
  },
  {
    id: 'life',
    name: '日常这件事',
    german: 'Mein Alltag',
    description: '学习、工作与日常动作',
    icon: 'sun',
  },
  {
    id: 'hobbies',
    name: '喜欢的事',
    german: 'Meine Freizeit',
    description: '兴趣、运动与闲暇时光',
    icon: 'ball',
  },
] as const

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
