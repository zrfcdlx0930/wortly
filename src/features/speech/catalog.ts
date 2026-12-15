import type { Entry } from './library'

// 开发模式默认走官网。只有显式指定候选音色才读取试听样本。
const voice = import.meta.env.VITE_WORTLY_AUDIO_VOICE
const files = import.meta.env.VITE_WORTLY_AUDIO_VOICE?.startsWith('de_DE-')
  ? import.meta.glob<{ default: { items: Entry[] } }>(
      '../../../.competition-local/audio/manifest.json',
      { eager: true },
    )
  : {}
const production =
  voice === 'kerstin'
    ? import.meta.glob<{ default: Record<string, [string, string, number]> }>(
        '../../../.competition-local/audio/production.json',
        { eager: true },
      )
    : {}
// 开发服务器从官网按需读取原声，正式包仍优先使用随包生成的本地索引。
const cloud =
  import.meta.env.DEV && !voice
    ? import.meta.glob<{ default: Record<string, [string, string, number]> }>(
        './kerstin-index.json',
        { eager: true },
      )
    : {}
const records =
  Object.values(production)[0]?.default ?? Object.values(cloud)[0]?.default
const clips = new Map<string, Entry>()
for (const file of Object.values(files)) {
  for (const item of file.default.items)
    clips.set(item.id + '/' + item.slot, item)
}
export function clipFor(key: string | undefined, text: string) {
  const record = key && records?.[key]
  if (record && record[0] === text) {
    const [, sha256, bytes] = record
    return { sha256, bytes, path: 'kerstin/' + sha256 + '.mp3' }
  }
  const item = key && clips.get(key)
  return item && item.text === text ? item.audio[voice] : undefined
}
