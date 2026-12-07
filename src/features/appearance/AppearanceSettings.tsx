import { useSyncExternalStore } from 'react'
import { MoonStars } from '@phosphor-icons/react'
import { GlideSelect } from '../../components/GlideSelect'
import { setTheme, subscribeTheme, themeMessage, themeSnapshot } from './theme'
import type { ThemeChoice } from './theme'
const themeOptions = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
] as const

export function AppearanceSettings() {
  const choice = useSyncExternalStore<ThemeChoice>(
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
        <label
          id="appearance-theme-label"
          className="field-label"
          htmlFor="appearance-theme"
        >
          主题
        </label>
        <GlideSelect
          id="appearance-theme"
          value={choice}
          options={themeOptions}
          onChange={setTheme}
        />
        <p>此设备外观独立保存，不包含在学习数据备份中。</p>
        {message && <p role="status">{message}</p>}
      </div>
      <span className="small-tag">本机外观</span>
    </section>
  )
}
