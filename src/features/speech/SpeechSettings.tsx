import { useEffect, useId, useState } from 'react'
import { GlideSelect } from '../../components/GlideSelect'
import { useLearning } from '../learning/context'
import { defaultPreferences } from '../../domain/backup/model'
import { deviceGermanVoices } from './voices'

export function SpeechSettings() {
  const id = useId()
  const {
      preferences = defaultPreferences(),
      data,
      busy,
      runStorage,
    } = useLearning(),
    [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
      deviceGermanVoices(navigator.onLine),
    ),
    [error, setError] = useState('')
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const update = () => setVoices(deviceGermanVoices(navigator.onLine))
    speechSynthesis.addEventListener?.('voiceschanged', update)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    window.addEventListener('pageshow', update)
    return () => {
      speechSynthesis.removeEventListener?.('voiceschanged', update)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      window.removeEventListener('pageshow', update)
    }
  }, [])
  const voiceOptions = [
    { value: '', label: '自动选择（德国德语优先）' },
    ...voices.map((voice) => ({
      value: voice.voiceURI,
      label: `${voice.name} · ${voice.localService ? '本地' : '可能需联网'}`,
    })),
  ]
  if (
    preferences.voiceURI &&
    !voiceOptions.some((option) => option.value === preferences.voiceURI)
  )
    voiceOptions.splice(1, 0, {
      value: preferences.voiceURI,
      label: '已保存声音（当前不可用）',
    })

  async function save(next: typeof preferences) {
    if (!runStorage) return
    setError('')
    try {
      await runStorage(async (repo) => {
        if (!repo.savePreferences) throw new Error('设置存储不可用。')
        await repo.savePreferences(next, data.revision)
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '设置保存失败。')
    }
  }
  return (
    <div>
      <p>
        词卡优先播放 Kerstin
        合成的德语范读。以下设置用于音频不可用时的设备朗读。{' '}
        <a href="./licenses/kerstin.txt" target="_blank" rel="noreferrer">
          语音来源与许可
        </a>
      </p>
      <div className="voice-select">
        <label id={`${id}-label`} htmlFor={id}>
          德语声音
        </label>
        <GlideSelect
          id={id}
          value={preferences.voiceURI ?? ''}
          options={voiceOptions}
          disabled={busy || !runStorage}
          onChange={(voiceURI) =>
            void save({ ...preferences, voiceURI: voiceURI || null })
          }
        />
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
