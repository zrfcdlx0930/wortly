// 稳定主题 ID 沿用阶段 01；名称可以迭代，ID 不随展示文案变化。
export const themeIds = [
  'greetings',
  'food',
  'family',
  'home',
  'city',
  'time',
  'life',
  'hobbies',
] as const
export type ThemeId = (typeof themeIds)[number]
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
] as const satisfies readonly {
  id: ThemeId
  name: string
  german: string
  description: string
  icon: string
}[]
