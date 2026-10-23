interface InstallPrompt extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
interface InstallState {
  prompt: InstallPrompt | null
  installed: boolean
  standalone: boolean
  pending: boolean
  message: string
}
let state: InstallState = {
  prompt: null,
  installed: false,
  standalone: false,
  pending: false,
  message: '',
}
const listeners = new Set<() => void>()
function update(patch: Partial<InstallState>) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}
export const installSnapshot = () => state
export function subscribeInstall(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
// 页面启动即监听，避免浏览器在首页发出的一次性安装事件随路由丢失。
export function initializeInstall() {
  const media = window.matchMedia?.('(display-mode: standalone)')
  update({ standalone: media?.matches ?? false })
  const offer = (event: Event) => {
    event.preventDefault()
    update({ prompt: event as InstallPrompt, installed: false, message: '' })
  }
  const done = () =>
    update({
      installed: true,
      prompt: null,
      message: '浏览器已报告安装完成，可从系统应用列表打开。',
    })
  const display = () => update({ standalone: media?.matches ?? false })
  window.addEventListener('beforeinstallprompt', offer)
  window.addEventListener('appinstalled', done)
  media?.addEventListener?.('change', display)
  return () => {
    window.removeEventListener('beforeinstallprompt', offer)
    window.removeEventListener('appinstalled', done)
    media?.removeEventListener?.('change', display)
  }
}
export async function requestInstall() {
  if (!state.prompt || state.pending) return
  const prompt = state.prompt
  update({ prompt: null, pending: true, message: '正在等待浏览器安装确认…' })
  try {
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (!state.installed)
      update({
        message:
          choice.outcome === 'accepted'
            ? '已接受浏览器安装请求，实际结果以系统为准。'
            : '已取消安装，仍可在浏览器正常使用。',
      })
  } catch {
    update({ message: '当前无法调起安装，请使用浏览器菜单。' })
  } finally {
    update({ pending: false })
  }
}
