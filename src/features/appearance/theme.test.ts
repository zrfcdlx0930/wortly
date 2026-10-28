import { afterEach, describe, expect, it, vi } from 'vitest'
const cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.splice(0).forEach((fn) => fn())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})
async function open(dark = false) {
  vi.resetModules()
  let matches = dark
  const listeners = new Set<() => void>()
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return matches
    },
    addEventListener: (_type: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_type: string, cb: () => void) =>
      listeners.delete(cb),
  }))
  const theme = await import('./theme')
  cleanups.push(theme.initializeTheme())
  return {
    theme,
    system: (value: boolean) => {
      matches = value
      listeners.forEach((cb) => cb())
    },
  }
}
describe('独立外观偏好', () => {
  it('无保存偏好时默认浅色，不擅自写入；主动选择系统才跟随', async () => {
    const { theme, system } = await open(true)
    expect(theme.themeSnapshot()).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem(theme.themeKey)).toBeNull()
    theme.setTheme('system')
    expect(document.documentElement.dataset.theme).toBe('dark')
    system(false)
    expect(document.documentElement.dataset.theme).toBe('light')
    theme.setTheme('dark')
    system(false)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(theme.themeKey)).toBe('dark')
  })
  it('持久偏好重载保留，未知值安全回退浅色', async () => {
    localStorage.setItem('wortly-appearance-v1', 'light')
    const { theme } = await open(true)
    expect(theme.themeSnapshot()).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(theme.parseTheme('wrong')).toBe('light')
  })
  it('跨标签页同步及清除恢复默认', async () => {
    const { theme } = await open(true)
    localStorage.setItem(theme.themeKey, 'light')
    window.dispatchEvent(new StorageEvent('storage', { key: theme.themeKey }))
    expect(document.documentElement.dataset.theme).toBe('light')
    localStorage.clear()
    window.dispatchEvent(new StorageEvent('storage', { key: null }))
    expect(theme.themeSnapshot()).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })
  it('保存失败仍可切换，并如实提示不能持久保存', async () => {
    const { theme } = await open()
    theme.setTheme('light')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('模拟存储受限')
    })
    theme.setTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(theme.themeMessage()).toContain('无法保存')
    expect(theme.themeMessage()).toContain('上次成功')
    expect(localStorage.getItem(theme.themeKey)).toBe('light')
  })
  it.each(['light', 'dark', 'system'] as const)(
    '初始化保留已保存的%s，不覆盖原选择',
    async (saved) => {
      localStorage.setItem('wortly-appearance-v1', saved)
      const writes = vi.spyOn(Storage.prototype, 'setItem')
      const { theme } = await open(true)
      expect(theme.themeSnapshot()).toBe(saved)
      expect(document.documentElement.dataset.theme).toBe(
        saved === 'light' ? 'light' : 'dark',
      )
      expect(writes).not.toHaveBeenCalled()
      expect(localStorage.getItem(theme.themeKey)).toBe(saved)
    },
  )
  it('读取偏好失败时也默认浅色，不借机写入或修改学习数据', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw Error('模拟存储受限')
    })
    const { theme } = await open(true)
    expect(theme.themeSnapshot()).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
