import { useEffect, useState } from 'react'
import { Button } from './ui'

interface InstallPrompt extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
export function InstallInfo() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null),
    [message, setMessage] = useState(''),
    [installed, setInstalled] = useState(
      () => window.matchMedia?.('(display-mode: standalone)').matches ?? false,
    )
  useEffect(() => {
    const offer = (event: Event) => {
      event.preventDefault()
      setPrompt(event as InstallPrompt)
    }
    const done = () => {
      setInstalled(true)
      setPrompt(null)
      setMessage('浏览器已报告安装完成。')
    }
    window.addEventListener('beforeinstallprompt', offer)
    window.addEventListener('appinstalled', done)
    return () => {
      window.removeEventListener('beforeinstallprompt', offer)
      window.removeEventListener('appinstalled', done)
    }
  }, [])
  async function install() {
    if (!prompt) return
    try {
      await prompt.prompt()
      const choice = await prompt.userChoice
      setMessage(
        choice.outcome === 'accepted'
          ? '已接受浏览器安装请求，实际结果以系统为准。'
          : '已取消安装，仍可在浏览器正常使用。',
      )
      setPrompt(null)
    } catch {
      setMessage('当前无法调起安装，请使用浏览器菜单。')
    }
  }
  return (
    <div>
      <h3>安装到设备</h3>
      <p>
        {installed
          ? '当前以独立应用方式运行。'
          : '安装通常需要HTTPS或本机地址、已缓存页面和支持PWA的浏览器。未出现按钮时可查看浏览器菜单；iOS Safari用“添加到主屏幕”。'}
      </p>
      {prompt && !installed && (
        <Button
          variant="secondary"
          onClick={() => {
            void install()
          }}
        >
          安装Wortly
        </Button>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  )
}
