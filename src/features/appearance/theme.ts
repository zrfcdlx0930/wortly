export type ThemeChoice = 'light' | 'dark' | 'system'
export const themeKey = 'wortly-appearance-v1'
const listeners = new Set<() => void>()
export function parseTheme(value: string | null): ThemeChoice {
  return value === 'light' || value === 'dark' ? value : 'system'
}
function read(): ThemeChoice {
  try {
    return parseTheme(localStorage.getItem(themeKey))
  } catch {
    return 'system'
  }
}
let choice: ThemeChoice = read()
let message = ''
const system = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
function apply() {
  const dark = choice === 'dark' || (choice === 'system' && system())
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#141a17' : '#f7f9f5')
}
function notify() {
  apply()
  listeners.forEach((listener) => listener())
}
export function setTheme(value: ThemeChoice) {
  choice = value
  try {
    localStorage.setItem(themeKey, value)
    message = ''
  } catch {
    message =
      '外观已在当前页面生效，但浏览器无法保存。刷新后使用上次成功保存的选择，未保存时跟随系统。'
  }
  notify()
}
export function initializeTheme() {
  choice = read()
  apply()
  const media = window.matchMedia?.('(prefers-color-scheme: dark)')
  const update = () => {
    if (choice === 'system') notify()
  }
  if (media?.addEventListener) media.addEventListener('change', update)
  else media?.addListener?.(update)
  const storage = (event: StorageEvent) => {
    if (event.key === themeKey || event.key === null) {
      choice = read()
      message = ''
      notify()
    }
  }
  window.addEventListener('storage', storage)
  return () => {
    if (media?.removeEventListener) media.removeEventListener('change', update)
    else media?.removeListener?.(update)
    window.removeEventListener('storage', storage)
  }
}
export const themeSnapshot = () => choice
export const themeMessage = () => message
export const subscribeTheme = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
