import { playDeviceSpeech } from './device-speech'

export type Clip = { path: string; sha256: string; bytes: number }
export type Entry = {
  id: string
  slot: string
  text: string
  level: string
  lemma: string
  audio: Record<string, Clip>
}
type Status = Parameters<typeof playDeviceSpeech>[2]
const cacheName = 'wortly-speech-v1'
let stopCurrent: (() => void) | undefined

async function verify(response: Response, clip: Clip) {
  if (!response.ok) throw Error('音频不可用')
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength !== clip.bytes) throw Error('音频长度错误')
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  const checksum = Array.from(new Uint8Array(hash), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
  if (checksum !== clip.sha256) throw Error('音频校验失败')
  return new Blob([bytes], { type: 'audio/mpeg' })
}

export async function clearSpeechCache() {
  return caches.delete(cacheName)
}

async function loadClip(clip: Clip, signal: AbortSignal, requireCache = false) {
  const url = new URL('audio/' + clip.path, document.baseURI).href
  let cache: Cache | undefined
  try {
    cache = await window.caches?.open(cacheName)
  } catch {
    /* 禁用存储时仍可联网播放。 */
  }
  if (requireCache && !cache) throw Error('浏览器无法保存音频')
  const hit = await cache?.match(url).catch(() => undefined)
  if (hit) {
    try {
      return { blob: await verify(hit, clip), source: '缓存音频' }
    } catch {
      await cache?.delete(url).catch(() => false)
    }
  }
  if (!navigator.onLine || signal.aborted) throw Error('离线')
  const response = await fetch(url, { signal, cache: 'no-store' })
  const blob = await verify(response, clip)
  if (cache && !signal.aborted) {
    // 缓存写入失败时仍然播放本次已校验的内容。
    const write = cache.put(url, new Response(blob))
    if (requireCache) await write
    else void write.catch(() => undefined)
  }
  return { blob, source: '独立音频' }
}

export function playSpeech(
  text: string,
  voiceURI: string | null,
  update: Status,
  clip?: Clip | Promise<Clip | undefined>,
) {
  stopCurrent?.()
  const abort = new AbortController()
  let player: HTMLAudioElement | undefined
  let url: string | undefined
  let deviceStop: (() => void) | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  function release() {
    clearTimeout(timer)
    abort.abort()
    if (player) {
      player.onended = player.onerror = null
      player.pause()
      player.removeAttribute('src')
      player.load()
      player = undefined
    }
    if (url) URL.revokeObjectURL(url)
    url = undefined
  }
  function finish(message = '') {
    if (stopCurrent !== stop) return
    stopCurrent = undefined
    release()
    deviceStop?.()
    document.removeEventListener('visibilitychange', hidden)
    window.removeEventListener('pagehide', stop)
    update({ phase: 'idle', message })
  }
  function stop() {
    finish()
  }
  function hidden() {
    if (document.hidden) stop()
  }
  function device() {
    if (stopCurrent !== stop || abort.signal.aborted) return
    release()
    deviceStop = playDeviceSpeech(text, voiceURI, (status) => {
      if (status.phase === 'idle') finish(status.message)
      else
        update({
          ...status,
          message: clip ? '独立音频不可用，已切至设备朗读。' : status.message,
        })
    })
  }
  stopCurrent = stop
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', hidden)
  if (!clip) device()
  else {
    update({ phase: 'preparing', message: '正在加载音频。' })
    timer = setTimeout(device, 8000)
    // 索引和音频共用超时和取消机制，切换词条后不再发起旧请求。
    void Promise.resolve(clip)
      .then((entry) => {
        if (!entry || abort.signal.aborted) throw Error('音频未匹配或已取消')
        return loadClip(entry, abort.signal)
      })
      .then(async ({ blob, source }) => {
        if (abort.signal.aborted) return
        url = URL.createObjectURL(blob)
        player = new Audio(url)
        player.onended = () => finish('朗读完成，可以再次播放。')
        player.onerror = device
        await player.play()
        if (abort.signal.aborted) return
        clearTimeout(timer)
        update({ phase: 'playing', message: source + '播放中。' })
      })
      .catch(device)
  }
  return stop
}

export async function downloadLevel(
  items: Entry[],
  level: string,
  voice: string,
  signal: AbortSignal,
) {
  const clips = new Map<string, Clip>()
  for (const item of items) {
    const clip = item.audio[voice]
    if (item.level === level && clip) clips.set(clip.path, clip)
  }
  const estimate = await navigator.storage?.estimate?.()
  const bytes = [...clips.values()].reduce((n, c) => n + c.bytes, 0)
  if (estimate?.quota && estimate.quota - (estimate.usage ?? 0) < bytes)
    throw Error('可用空间不足')
  for (const clip of clips.values()) {
    signal.throwIfAborted()
    await loadClip(clip, signal, true)
  }
  return clips.size
}
