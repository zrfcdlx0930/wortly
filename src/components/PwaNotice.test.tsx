import { render, screen, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { PwaNotice } from './PwaNotice'
const state = vi.hoisted(() => ({
  busy: true,
  options: {} as { onNeedReload?: () => void },
}))
vi.mock('../features/learning/context', () => ({
  useLearning: () => ({ busy: state.busy, ready: true }),
}))
vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: (options: typeof state.options) => {
    state.options = options
    return {
      offlineReady: [false, vi.fn()],
      needRefresh: [true, vi.fn()],
      updateServiceWorker: vi.fn(),
    }
  },
}))
describe('PWA更新保护', () => {
  it('保存中禁用更新，其他标签页触发更新也等事务结束再重载', () => {
    const reload = vi.fn()
    state.busy = true
    const view = render(<PwaNotice reload={reload} />)
    expect(screen.getByRole('button', { name: '更新' })).toBeDisabled()
    act(() => state.options.onNeedReload?.())
    expect(reload).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('等待本次保存')
    state.busy = false
    view.rerender(<PwaNotice reload={reload} />)
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
