import { germanVoices } from './voices'

type SpeechStatus = {
  phase: 'idle' | 'preparing' | 'playing'
  message: string
}

let stopCurrent: (() => void) | undefined

const unavailable = () =>
  navigator.onLine
    ? '未找到可用的德语声音。可在系统中添加德语语音。'
    : '离线时没有可用的本地德语声音。'

export function playDeviceSpeech(
  text: string,
  voiceURI: string | null,
  update: (status: SpeechStatus) => void,
): () => void {
  if (
    typeof speechSynthesis === 'undefined' ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    update({ phase: 'idle', message: '当前浏览器不支持朗读。' })
    return () => {}
  }

  const synth = speechSynthesis
  let utterance: SpeechSynthesisUtterance | undefined
  let timer: ReturnType<typeof setTimeout> | undefined

  function finish(message = '', cancelNative = false, silent = false) {
    if (stopCurrent !== stop) return
    stopCurrent = undefined
    clearTimeout(timer)
    synth.removeEventListener?.('voiceschanged', voicesChanged)
    document.removeEventListener('visibilitychange', visibilityChanged)
    window.removeEventListener('pagehide', stop)
    window.removeEventListener('offline', wentOffline)
    if (!silent) update({ phase: 'idle', message })
    if (cancelNative && utterance) {
      try {
        synth.cancel()
      } catch {
        // 组件和页面已停止跟踪此请求，设备取消失败不影响退出。
      }
    }
  }

  function stop() {
    finish('', true)
  }

  function visibilityChanged() {
    if (document.hidden) stop()
  }

  function wentOffline() {
    if (!utterance?.voice?.localService) {
      finish('已离线，可重试本地德语声音。', true)
    }
  }

  function voicesChanged() {
    try {
      const voices = synth.getVoices()
      if (!voices.length) return
      // 让用户再次点按，保留 Safari 等浏览器要求的播放手势。
      finish(
        germanVoices(voices, navigator.onLine).length
          ? '德语声音已就绪，请再次点按朗读。'
          : unavailable(),
      )
    } catch {
      finish('语音引擎不可用。')
    }
  }

  try {
    // 清理旧请求后再调用系统取消。迟到的旧回调不能更新任一新请求。
    stopCurrent?.()
    stopCurrent = stop
    const listed = synth.getVoices()
    const voices = germanVoices(listed, navigator.onLine)
    const voice = voices.find((item) => item.voiceURI === voiceURI) ?? voices[0]
    if (!voice && (listed.length || !navigator.onLine)) {
      finish(unavailable())
    } else {
      document.addEventListener('visibilitychange', visibilityChanged)
      window.addEventListener('pagehide', stop)
      window.addEventListener('offline', wentOffline)
      update({ phase: 'preparing', message: '正在准备德语语音。' })
      if (!voice) {
        synth.addEventListener?.('voiceschanged', voicesChanged)
        timer = setTimeout(() => finish(unavailable()), 1500)
      } else {
        utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = voice.lang.trim().replaceAll('_', '-')
        utterance.voice = voice
        utterance.rate = 0.9
        utterance.pitch = 1
        utterance.onstart = () => {
          if (stopCurrent !== stop) return
          clearTimeout(timer)
          timer = setTimeout(
            () => finish('朗读未能完成，请重试。', true),
            Math.max(15000, text.length * 220 + 5000),
          )
          update({ phase: 'playing', message: '正在朗读德语。' })
        }
        utterance.onend = () => finish('朗读完成，可以再次播放。')
        utterance.onerror = ({ error }) =>
          finish(
            error === 'canceled' || error === 'interrupted'
              ? ''
              : '德语朗读失败，请重试或更换德语声音。',
          )
        timer = setTimeout(
          () => finish('语音引擎未响应，请重试。', true),
          10000,
        )
        if (synth.paused) synth.resume()
        synth.speak(utterance)
      }
    }
  } catch {
    finish('语音引擎不可用。', true)
  }

  return () => finish('', true, true)
}
