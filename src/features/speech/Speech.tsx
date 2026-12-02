import { useContext, useEffect, useId, useRef, useState } from 'react'
import { LearningContext } from '../learning/context'
import { Button } from '../../components/ui'
import { SpeakerHigh } from '@phosphor-icons/react'
import { germanVoices } from './voices'
export function SpeechButton({
  text,
  compact = false,
}: {
  text: string
  compact?: boolean
}) {
  const learning = useContext(LearningContext)
  return (
    <SpeechPlayer
      key={text}
      text={text}
      voiceURI={learning?.preferences?.voiceURI ?? null}
      compact={compact}
    />
  )
}
function SpeechPlayer({
  text,
  voiceURI,
  compact,
}: {
  text: string
  voiceURI: string | null
  compact: boolean
}) {
  const [message, setMessage] = useState(''),
    [phase, setPhase] = useState<'idle' | 'preparing' | 'playing'>('idle'),
    busy = useRef(false),
    utteranceRef = useRef<SpeechSynthesisUtterance | null>(null),
    active = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const statusId = useId()
  useEffect(
    () => () => {
      active.current++
      busy.current = false
      const wasSpeaking = utteranceRef.current !== null
      utteranceRef.current = null
      if (timer.current) clearTimeout(timer.current)
      try {
        if (wasSpeaking) speechSynthesis.cancel()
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
    utteranceRef.current = utterance
    const finish = () => {
      if (request !== active.current) return false
      active.current++
      if (timer.current) clearTimeout(timer.current)
      busy.current = false
      utteranceRef.current = null
      setPhase('idle')
      return true
    }
    utterance.onstart = () => {
      if (request !== active.current) return
      setPhase('playing')
      setMessage('正在朗读德语。')
    }
    utterance.onend = () => {
      if (finish()) setMessage('朗读完成，可以再次播放。')
    }
    utterance.onerror = () => {
      if (finish()) setMessage('设备语音未能播放，已降级为文字，不影响学习。')
    }
    try {
      setPhase('preparing')
      setMessage('正在准备德语语音，请稍候。')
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
    // 同一轮事件尚未重新渲染时也不能重复排入语音队列。
    if (busy.current) return
    busy.current = true
    try {
      performSpeak()
      if (!utteranceRef.current) busy.current = false
    } catch {
      active.current++
      if (timer.current) clearTimeout(timer.current)
      busy.current = false
      utteranceRef.current = null
      setPhase('idle')
      setMessage('语音引擎不可用，文字学习可继续。')
    }
  }
  return (
    <div
      className={
        compact ? 'speech-control speech-control-compact' : 'speech-control'
      }
    >
      <Button
        variant="quiet"
        className="speech-button"
        aria-label={`朗读德语：${text}`}
        aria-describedby={statusId}
        aria-busy={phase !== 'idle'}
        data-state={phase}
        title={`朗读 ${text}`}
        disabled={phase !== 'idle'}
        onClick={(event) => {
          event.stopPropagation()
          speak()
        }}
      >
        <SpeakerHigh size={20} aria-hidden="true" />
        <span className={compact ? 'sr-only' : undefined}>
          {phase === 'preparing'
            ? '准备中'
            : phase === 'playing'
              ? '朗读中'
              : '朗读'}
        </span>
      </Button>
      <p
        id={statusId}
        role="status"
        className={
          phase !== 'idle' || message === '朗读完成，可以再次播放。'
            ? 'sr-only'
            : undefined
        }
      >
        {message}
      </p>
    </div>
  )
}
