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
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
describe('可选TTS降级', () => {
  it('延迟启动立即显示准备状态，快速点击只排入一次，启动和结束分别更新反馈', () => {
    let utterance: SpeechSynthesisUtterance | undefined
    const speak = vi.fn((value: SpeechSynthesisUtterance) => {
      utterance = value
    })
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [local],
      cancel: vi.fn(),
      speak,
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    open()
    const button = screen.getByRole('button', { name: /^朗读德语/ })
    act(() => {
      fireEvent.click(button)
      fireEvent.click(button)
    })
    expect(button).toHaveTextContent('准备中')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeDisabled()
    expect(speak).toHaveBeenCalledOnce()
    act(() => {
      utterance?.onstart?.({} as SpeechSynthesisEvent)
    })
    expect(button).toHaveTextContent('朗读中')
    act(() => {
      utterance?.onend?.({} as SpeechSynthesisEvent)
    })
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('aria-busy', 'false')
    expect(screen.getByRole('status')).toHaveTextContent('朗读完成')
    fireEvent.click(button)
    expect(speak).toHaveBeenCalledTimes(2)
  })
  it('超时释放按钮，旧语音的迟到回调不能覆盖新请求', () => {
    vi.useFakeTimers()
    const calls: SpeechSynthesisUtterance[] = []
    const cancel = vi.fn()
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [local],
      cancel,
      speak: (u: SpeechSynthesisUtterance) => {
        calls.push(u)
      },
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    open()
    const button = screen.getByRole('button', { name: /^朗读德语/ })
    fireEvent.click(button)
    act(() => {
      vi.advanceTimersByTime(10000)
    })
    expect(button).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent('未响应')
    expect(cancel).toHaveBeenCalledTimes(1)
    fireEvent.click(button)
    act(() => {
      calls[0]?.onstart?.({} as SpeechSynthesisEvent)
      calls[0]?.onend?.({} as SpeechSynthesisEvent)
      calls[0]?.onerror?.({} as SpeechSynthesisErrorEvent)
    })
    expect(button).toHaveTextContent('准备中')
    expect(button).toBeDisabled()
    act(() => {
      calls[1]?.onstart?.({} as SpeechSynthesisEvent)
    })
    expect(button).toHaveTextContent('朗读中')
  })
  it.each(['real', 'demo'] as const)(
    '%s模式旧开关关闭仍可显式朗读，且不写入任何学习或设置数据',
    (scope) => {
      const send = vi.fn(),
        runStorage = vi.fn(),
        speak = vi.fn()
      const context = {
        ...value,
        scope,
        data: emptyLearningState(scope),
        preferences: { version: 1 as const, ttsEnabled: false, voiceURI: null },
        send,
        runStorage,
      }
      const before = JSON.stringify(context.data)
      vi.stubGlobal('speechSynthesis', {
        getVoices: () => [local],
        cancel: vi.fn(),
        speak,
      })
      vi.stubGlobal(
        'SpeechSynthesisUtterance',
        class {
          constructor(public text: string) {}
        },
      )
      render(
        <LearningContext.Provider value={context}>
          <SpeechButton text="das Wasser" />
        </LearningContext.Provider>,
      )
      fireEvent.click(
        screen.getByRole('button', { name: '朗读德语：das Wasser' }),
      )
      expect(speak).toHaveBeenCalledOnce()
      expect(speak.mock.calls[0]![0]).toMatchObject({
        text: 'das Wasser',
        lang: 'de-DE',
        voice: local,
        rate: 0.9,
        pitch: 1,
      })
      expect(send).not.toHaveBeenCalled()
      expect(runStorage).not.toHaveBeenCalled()
      expect(JSON.stringify(context.data)).toBe(before)
      expect(context.preferences.ttsEnabled).toBe(false)
    },
  )
  it('同类声音优先de-DE，不改变原始声音列表，中文不能作为候选', () => {
    const austrian = { ...local, lang: 'de-AT', voiceURI: 'at' }
    const chinese = { ...local, lang: 'zh-CN', voiceURI: 'zh' }
    const input = [austrian, chinese, local]
    expect(germanVoices(input, true)).toEqual([local, austrian])
    expect(input).toEqual([austrian, chinese, local])
  })
  it('只有中文声音时友好提示，不交给系统默认声音', () => {
    const speak = vi.fn()
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ ...local, lang: 'zh-CN' }],
      cancel: vi.fn(),
      speak,
    })
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    open()
    fireEvent.click(screen.getByRole('button', { name: /^朗读德语/ }))
    expect(screen.getByRole('status')).toHaveTextContent('未找到可用的德语声音')
    expect(speak).not.toHaveBeenCalled()
  })
  it('声音延迟加载可再次点击，切词停止旧朗读，点击不冒泡翻卡', () => {
    let voices: SpeechSynthesisVoice[] = []
    const speak = vi.fn(),
      cancel = vi.fn(),
      flip = vi.fn()
    const engine = Object.assign(new EventTarget(), {
      getVoices: () => voices,
      speak,
      cancel,
    })
    vi.stubGlobal('speechSynthesis', engine)
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(public text: string) {}
      },
    )
    const wrap = (text: string) => (
      <div onClick={flip}>
        <SpeechButton text={text} />
      </div>
    )
    const view = render(wrap('das Wasser'))
    fireEvent.click(
      screen.getByRole('button', { name: '朗读德语：das Wasser' }),
    )
    expect(speak).not.toHaveBeenCalled()
    voices = [local]
    act(() => engine.dispatchEvent(new Event('voiceschanged')))
    expect(screen.getByRole('status')).toHaveTextContent('德语声音已就绪')
    expect(speak).not.toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', { name: '朗读德语：das Wasser' }),
    )
    expect(speak).toHaveBeenCalledOnce()
    view.rerender(wrap('der Apfel'))
    expect(cancel).toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: '朗读德语：der Apfel' }),
    ).toBeEnabled()
    expect(flip).not.toHaveBeenCalled()
  })
  it.each(['voices', 'speak', 'constructor'])(
    '设备接口抛异常也不阻塞：%s',
    (where) => {
      vi.stubGlobal('speechSynthesis', {
        getVoices: () => {
          if (where === 'voices') throw new Error('模拟设备限制')
          return [local]
        },
        cancel: vi.fn(),
        speak: () => {
          if (where === 'speak') throw new Error('模拟播放失败')
        },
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
      fireEvent.click(screen.getByRole('button', { name: /^朗读德语/ }))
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
    fireEvent.click(screen.getByRole('button', { name: /^朗读德语/ }))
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
    fireEvent.click(screen.getByRole('button', { name: /^朗读德语/ }))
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
    fireEvent.click(screen.getByRole('button', { name: /^朗读德语/ }))
    expect(screen.getByRole('button')).toBeDisabled()
    act(() => {
      utterance?.onerror?.({} as SpeechSynthesisErrorEvent)
    })
    expect(screen.getByRole('status')).toHaveTextContent('德语朗读失败')
    expect(screen.getByRole('button')).toBeEnabled()
  })
})
