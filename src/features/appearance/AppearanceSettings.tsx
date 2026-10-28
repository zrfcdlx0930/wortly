import { useSyncExternalStore } from 'react'
import { MoonStars } from '@phosphor-icons/react'
import {
  setTheme,
  parseTheme,
  subscribeTheme,
  themeMessage,
  themeSnapshot,
} from './theme'
export function AppearanceSettings() {
  const choice = useSyncExternalStore(
    subscribeTheme,
    themeSnapshot,
    () => 'light',
  )
  const message = useSyncExternalStore(subscribeTheme, themeMessage, () => '')
  return (
    <section className="setting-section appearance-section">
      <MoonStars size={26} aria-hidden="true" />
      <div>
        <h2>外观主题</h2>
        <p>首次使用默认浅色，也可选择深色或跟随系统。</p>
        <label className="field-label" htmlFor="appearance-theme">
          主题
        </label>
        <select
          id="appearance-theme"
          value={choice}
          onChange={(event) => setTheme(parseTheme(event.target.value))}
        >
          <option value="system">跟随系统</option>
          <option value="light">浅色</option>
          <option value="dark">深色</option>
        </select>
        <p>此设备外观独立保存，不包含在学习数据备份中。</p>
        {message && <p role="status">{message}</p>}
      </div>
      <span className="small-tag">本机外观</span>
    </section>
  )
}
