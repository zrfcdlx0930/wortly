// 阶段 01 的未开始界面常量，不读取或写入任何正式学习存储。
export const initialLearningState = {
  newWords: 0,
  due: 0,
  streak: 0,
  learned: 0,
  reviews: 0,
  themeProgress: '尚未开始',
  dimensions: [
    { name: '名词词性', hint: '把 der、die、das 和单词一起记', accuracy: null },
    { name: '名词复数', hint: '留意词尾，也留意变音', accuracy: null },
    { name: '中文释义', hint: '先认出意思，再放进例句', accuracy: null },
  ],
} as const
