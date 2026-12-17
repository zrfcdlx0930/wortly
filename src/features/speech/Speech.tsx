import { useContext, useEffect, useId, useRef, useState } from 'react'
import { LearningContext } from '../learning/context'
import { Button } from '../../components/ui'
import { SpeakerHigh } from '@phosphor-icons/react'
import { playSpeech } from './library'
export function SpeechButton({
  text,
  compact = false,
  audioKey,
}: {
  text: string
  compact?: boolean
  audioKey?: string
}) {
  const learning = useContext(LearningContext)
  return (
    <SpeechPlayer
      key={text}
      audioKey={audioKey}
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
  audioKey,
}: {
  text: string
  voiceURI: string | null
  compact: boolean
  audioKey?: string
}) {
  const [{ phase, message }, setStatus] = useState({
    phase: 'idle',
    message: '',
  })
  const label =
    phase === 'preparing' ? '准备中' : phase === 'playing' ? '朗读中' : '朗读'
  const active = useRef(false)
  const stop = useRef<(() => void) | undefined>(undefined)
  const statusId = useId()
  useEffect(() => () => stop.current?.(), [])

  function speak() {
    // 同一事件内的重复点按也只启动一次。
    if (active.current) return
    active.current = true
    stop.current = playSpeech(
      text,
      voiceURI,
      (status) => {
        active.current = status.phase !== 'idle'
        setStatus(status)
      },
      audioKey &&
        (import.meta.env.DEV || import.meta.env.VITE_WORTLY_AUDIO_VOICE)
        ? import('./catalog').then(({ clipFor }) => clipFor(audioKey, text))
        : undefined,
    )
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
        aria-label={
          '朗读德语：' +
          text +
          (phase === 'idle' || compact ? '' : ' · ' + label)
        }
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
        {phase === 'playing' ? (
          <svg
            aria-hidden="true"
            className="playing-bars"
            width="20"
            height="20"
            viewBox="0 0 20 20"
          >
            {[7, 13, 18, 10, 6].map((height, i) => (
              <rect
                key={i}
                x={i * 4}
                y={(20 - height) / 2}
                width="3"
                height={height}
                rx="1.5"
                fill="currentColor"
              />
            ))}
          </svg>
        ) : (
          <SpeakerHigh size={20} aria-hidden="true" />
        )}
        <span className={compact ? 'sr-only' : undefined}>{label}</span>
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
