import { useEffect, useState } from 'react'
import { useLearning } from '../learning/context'
import { defaultPreferences } from '../../domain/backup/model'
import { deviceGermanVoices } from './voices'

export function SpeechSettings() {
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
        使用浏览器/系统德语声音，点击才朗读；部分声音需联网，离线只尝试本地声音，无声音不影响学习。
      </p>
      <label>
        <input
          type="checkbox"
          checked={preferences.ttsEnabled}
          disabled={busy || !runStorage}
          onChange={(event) => {
            void save({ ...preferences, ttsEnabled: event.target.checked })
          }}
        />
        启用可选德语朗读
      </label>
      {preferences.ttsEnabled && (
        <label className="voice-select">
          德语声音
          <select
            aria-label="德语声音"
            value={preferences.voiceURI ?? ''}
            disabled={busy || !runStorage}
            onChange={(event) => {
              void save({
                ...preferences,
                voiceURI: event.target.value || null,
              })
            }}
          >
            <option value="">自动选择（本地优先）</option>
            {preferences.voiceURI &&
              !voices.some(
                (voice) => voice.voiceURI === preferences.voiceURI,
              ) && (
                <option value={preferences.voiceURI}>
                  已保存声音（当前不可用）
                </option>
              )}
            {voices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} · {voice.localService ? '本地' : '可能需联网'}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
