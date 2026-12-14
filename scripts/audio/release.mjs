import fs from 'node:fs'
import { createHash } from 'node:crypto'
const sha = (data) => createHash('sha256').update(data).digest('hex')

export function prepareKerstin(entries) {
  const dir = '.competition-local/audio/'
  const recordings = new Map()
  const index = {}
  const expected = new Map()
  for (const word of entries) {
    const article =
      word.partOfSpeech === 'noun' && word.grammar.article.state === 'provided'
        ? word.grammar.article.value
        : ''
    const key = word.id + '/'
    expected.set(
      key + 'word',
      article ? article + ' ' + word.lemma : word.lemma,
    )
    if (article) expected.set(key + 'bare', word.lemma)
    expected.set(key + 'basic', word.examples[0].de)
    expected.set(key + 'advanced', word.examples[1].de)
  }
  for (let i = 0; i < 4; i++) {
    const part = JSON.parse(fs.readFileSync(dir + 'part-' + i + '.json'))
    const voice = part.voices['de_DE-kerstin-low']
    if (voice.revision !== '474e1b5e3c10d640')
      throw Error('Kerstin 模型版本不符')
    for (const row of part.items) {
      const key = row.id + '/' + row.slot
      const clip = row.audio['de_DE-kerstin-low']
      if (
        expected.get(key) !== row.text ||
        clip.path !== voice.revision + '/' + sha(row.text) + '.mp3'
      )
        throw Error('音频文本不符 ' + key)
      expected.delete(key)
      const file = dir + clip.path
      const data = fs.readFileSync(file)
      if (data.length !== clip.bytes || sha(data) !== clip.sha256)
        throw Error('音频文件损坏 ' + key)
      recordings.set(clip.sha256, file)
      index[key] = [row.text, clip.sha256, clip.bytes]
    }
  }
  if (expected.size) throw Error('缺少音频 ' + expected.keys().next().value)
  fs.writeFileSync(dir + 'production.json', JSON.stringify(index))
  return recordings
}
