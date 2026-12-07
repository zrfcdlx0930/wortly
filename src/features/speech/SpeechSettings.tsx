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
      deviceGermanVoices(true),
    ),
    [error, setError] = useState('')
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const update = () => setVoices(deviceGermanVoices(true))
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])
  const voiceOptions = [
    { value: '', label: '自动选择（本地德语优先）' },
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
        词卡单词旁的扬声器按钮始终可用，点击才朗读，不自动播放。优先本地德语声音、同类声音中优先de-DE；部分声音需联网，离线只尝试本地声音，无声音不影响学习。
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
