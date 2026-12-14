import {
  playSpeech,
  clearSpeechCache,
  downloadLevel,
} from '../src/features/speech/library'
import type { Entry } from '../src/features/speech/library'
const status = document.querySelector('#status')!
const section = document.querySelector('section')!
const words = document.querySelector('.words')!
const nav = document.querySelector('nav')!
let stop: (() => void) | undefined
let download: AbortController | undefined
let current: HTMLButtonElement | undefined
function button(
  parent: Element,
  label: string,
  action: (b: HTMLButtonElement) => void,
) {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = () => action(b)
  parent.append(b)
  return b
}
function select(b: HTMLButtonElement) {
  for (const e of b.parentElement!.children)
    e.setAttribute('aria-pressed', String(e === b))
}
function reset() {
  download?.abort()
  stop?.()
  current?.setAttribute('aria-pressed', 'false')
  current = undefined
  status.textContent = '已停止播放'
}
function show(items: Entry[], id: string) {
  reset()
  section.replaceChildren()
  status.textContent = '选择同一行的不同声音，比较发音与语调。'
  for (const item of items.filter((i) => i.id === id)) {
    const row = document.createElement('article')
    const label = document.createElement('small')
    label.textContent = {
      word: '单词',
      basic: '基础例句',
      advanced: '进阶例句',
    }[item.slot]!
    const p = document.createElement('p')
    p.lang = 'de'
    p.textContent = item.text
    const controls = document.createElement('div')
    controls.className = 'controls'
    row.append(label, p, controls)
    section.append(row)
    for (const [name, key] of [
      ['设备朗读', ''],
      ['Thorsten', 'de_DE-thorsten-medium'],
      ['Kerstin', 'de_DE-kerstin-low'],
    ]) {
      button(controls, name, (b) => {
        reset()
        current = b
        b.setAttribute('aria-pressed', 'true')
        stop = playSpeech(
          item.text,
          null,
          (s) => {
            if (current !== b) return
            status.textContent = name + ' · ' + (s.message || '已停止播放')
            if (s.phase === 'idle') b.setAttribute('aria-pressed', 'false')
          },
          item.audio[key],
        )
      })
    }
  }
}
document.querySelector('#stop')!.addEventListener('click', reset)
document.querySelector('#clear')!.addEventListener('click', async () => {
  reset()
  try {
    await clearSpeechCache()
    status.textContent = '已清除试听缓存。'
  } catch {
    status.textContent = '此浏览器无法清理音频缓存。'
  }
})
async function init() {
  const { items } = (await fetch('audio/manifest.json').then((r) =>
    r.json(),
  )) as { items: Entry[] }
  for (const level of ['A1', 'A2', 'B1', 'B2']) {
    button(nav, level, (b) => {
      select(b)
      const packs = document.querySelector('#packs')!
      packs.replaceChildren()
      for (const [label, voice] of [
        ['Thorsten', 'de_DE-thorsten-medium'],
        ['Kerstin', 'de_DE-kerstin-low'],
      ]) {
        button(packs, label, async () => {
          reset()
          const request = new AbortController()
          download = request
          status.textContent = '正在保存 ' + level + ' · ' + label
          try {
            const count = await downloadLevel(
              items,
              level,
              voice,
              request.signal,
            )
            if (!request.signal.aborted)
              status.textContent =
                level + ' · ' + label + ' 已保存 ' + count + ' 条音频。'
          } catch {
            if (!request.signal.aborted)
              status.textContent = '保存未完成，请检查网络和可用空间后重试。'
          }
        })
      }
      words.replaceChildren()
      for (const item of items.filter(
        (i) => i.level === level && i.slot === 'word',
      )) {
        button(words, item.lemma, (w) => {
          select(w)
          show(items, item.id)
        })
      }
      words.querySelector('button')!.click()
    })
  }
  nav.querySelector('button')!.click()
}
void init().catch(() => (status.textContent = '试听清单加载失败，请刷新。'))
