import { useContext, useEffect, useRef, useState } from 'react'
import { LearningContext } from '../learning/context'
import { Button } from '../../components/ui'
import { SpeakerHigh } from '@phosphor-icons/react'
import { germanVoices } from './voices'
export function SpeechButton({ text }: { text: string }) {
  const learning = useContext(LearningContext)
  return (
    <SpeechPlayer
      key={text}
      text={text}
      voiceURI={learning?.preferences?.voiceURI ?? null}
    />
  )
}
function SpeechPlayer({
  text,
  voiceURI,
}: {
  text: string
  voiceURI: string | null
}) {
  const [message, setMessage] = useState(''),
    [speaking, setSpeaking] = useState(false),
    active = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      active.current++
      if (timer.current) clearTimeout(timer.current)
      try {
        if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
      } catch {
        /* 系统语音取消失败不影响卸载。 */
      }
    },
    [text],
  )
  function performSpeak() {
    setMessage('')
    if (
      typeof speechSynthesis === 'undefined' ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      setMessage('当前浏览器不支持语音，可继续正常学习。')
      return
    }
    const voices = germanVoices(speechSynthesis.getVoices(), navigator.onLine),
      voice = voices.find((item) => item.voiceURI === voiceURI) ?? voices[0]
    if (!voice) {
      setMessage(
        navigator.onLine
          ? '未找到可用的德语声音。可稍后重试，或在系统中添加德语语音；不会使用中文声音替代，不影响学习。'
          : '离线时没有可用的本地德语声音，文字学习仍可继续。',
      )
      return
    }
    const request = ++active.current
    speechSynthesis.cancel()
    if (timer.current) clearTimeout(timer.current)
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'de-DE'
    utterance.voice = voice
    const finish = () => {
      if (request !== active.current) return false
      active.current++
      if (timer.current) clearTimeout(timer.current)
      setSpeaking(false)
      return true
    }
    utterance.onend = finish
    utterance.onerror = () => {
      if (finish()) setMessage('设备语音未能播放，已降级为文字，不影响学习。')
    }
    try {
      setSpeaking(true)
      timer.current = setTimeout(() => {
        if (finish()) {
          try {
            speechSynthesis.cancel()
          } catch {
            /* 已停止等待，不阻塞学习。 */
          }
          setMessage('语音引擎未响应，文字学习可继续。')
        }
      }, 10000)
      speechSynthesis.speak(utterance)
    } catch {
      finish()
      setMessage('语音引擎不可用，文字学习可继续。')
    }
  }
  function speak() {
    try {
      performSpeak()
    } catch {
      active.current++
      if (timer.current) clearTimeout(timer.current)
      setSpeaking(false)
      setMessage('语音引擎不可用，文字学习可继续。')
    }
  }
  return (
    <div className="speech-control">
      <Button
        variant="quiet"
        className="speech-button"
        aria-label={`朗读德语：${text}`}
        title={`朗读 ${text}`}
        disabled={speaking}
        onClick={(event) => {
          event.stopPropagation()
          speak()
        }}
      >
        <SpeakerHigh size={20} aria-hidden="true" />
        <span>朗读</span>
      </Button>
      {message && <p role="status">{message}</p>}
    </div>
  )
}
