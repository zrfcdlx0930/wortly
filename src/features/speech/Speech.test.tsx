import { render, screen, fireEvent, act } from '@testing-library/react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { LearningContext } from '../learning/context'
import type { LearningContextValue } from '../learning/context'
import { emptyLearningState } from '../../domain/learning/model'
import { SpeechButton } from './Speech'
import { germanVoices } from './voices'
const local = {
  name: '测试德语声音',
  voiceURI: 'test-local',
  lang: 'de-DE',
  localService: true,
  default: false,
} as SpeechSynthesisVoice
const value: LearningContextValue = {
  scope: 'demo',
  data: emptyLearningState('demo'),
  pool: [],
  day: '2026-10-21',
  now: new Date('2026-10-21T00:00:00Z'),
  clockWarning: null,
  ready: true,
  busy: false,
  error: null,
  message: null,
  send: async () => {},
  reload: async () => {},
  preferences: { version: 1, ttsEnabled: true, voiceURI: null },
}
function open() {
  render(
    <LearningContext.Provider value={value}>
      <SpeechButton text="der Apfel" />
    </LearningContext.Provider>,
  )
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
describe('可选TTS降级', () => {
  it.each(['voices', 'cancel', 'constructor'])(
    '设备接口抛异常也不阻塞：%s',
    (where) => {
      vi.stubGlobal('speechSynthesis', {
        getVoices: () => {
          if (where === 'voices') throw new Error('模拟设备限制')
          return [local]
        },
        cancel: () => {
          if (where === 'cancel') throw new Error('模拟取消失败')
        },
        speak: vi.fn(),
      })
      vi.stubGlobal(
        'SpeechSynthesisUtterance',
        class {
          constructor() {
            if (where === 'constructor') throw new Error('模拟引擎不可用')
          }
        },
      )
      open()
      fireEvent.click(screen.getByRole('button', { name: '朗读德语' }))
      expect(screen.getByRole('status')).toHaveTextContent('不可用')
      expect(screen.getByRole('button')).toBeEnabled()
    },
  )
  it('离线仅选择本地德语声音', () => {
    expect(
      germanVoices(
        [
          local,
          { ...local, voiceURI: 'remote', localService: false },
          { ...local, lang: 'en-US' },
        ],
        false,
      ),
    ).toEqual([local])
  })
  it('没有语音API不抛错、不阻止学习', () => {
    vi.stubGlobal('speechSynthesis', undefined)
    open()
    fireEvent.click(screen.getByRole('button', { name: '朗读德语' }))
    expect(screen.getByRole('status')).toHaveTextContent('不支持')
  })
  it('离线无本地声音时明确降级，不调用网络声音', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const speak = vi.fn()
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ ...local, localService: false }],
      speak,
      cancel: vi.fn(),
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    open()
    fireEvent.click(screen.getByRole('button', { name: '朗读德语' }))
    expect(screen.getByRole('status')).toHaveTextContent('离线')
    expect(speak).not.toHaveBeenCalled()
  })
  it('引擎错误后文字流程仍可继续且按钮恢复', () => {
    let utterance: SpeechSynthesisUtterance | undefined
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [local],
      speak: (value: SpeechSynthesisUtterance) => {
        utterance = value
      },
      cancel: vi.fn(),
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    open()
    fireEvent.click(screen.getByRole('button', { name: '朗读德语' }))
    expect(screen.getByRole('button')).toBeDisabled()
    act(() => {
      utterance?.onerror?.({} as SpeechSynthesisErrorEvent)
    })
    expect(screen.getByRole('status')).toHaveTextContent('降级为文字')
    expect(screen.getByRole('button')).toBeEnabled()
  })
})
