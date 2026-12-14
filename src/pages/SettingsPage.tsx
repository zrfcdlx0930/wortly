import { Archive, Flag, SpeakerHigh } from '@phosphor-icons/react'
import { BackLink, PageHeading } from '../components/ui'
import { BackupPanel } from '../features/backup/BackupPanel'
import { SpeechSettings } from '../features/speech/SpeechSettings'
import { InstallInfo } from '../components/InstallInfo'
import { AppearanceSettings } from '../features/appearance/AppearanceSettings'
import { useLearning } from '../features/learning/context'
import {
  GoalSelector,
  LearningSaveStatus,
  LearningStorageStatus,
} from '../features/learning/LearningStatus'

export function SettingsPage() {
  const { ready, error, scope } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  return (
    <>
      <BackLink />
      <PageHeading
        german="Einstellungen"
        title="按照自己的节奏。"
        description="每日目标、学习记录与语音偏好保存在当前浏览器，可导出JSON备份。"
      />
      {scope === 'demo' && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示设置</span>
          这里的备份与设置只作用于演示库。
        </p>
      )}
      <div className="settings-list">
        <AppearanceSettings />
        <section className="setting-section">
          <Flag size={26} aria-hidden="true" />
          <div>
            <h2>每日学习目标</h2>
            <p>默认每天 10 词，最多 100 词。每组最多 5 词。</p>
            <GoalSelector />
            <LearningSaveStatus />
          </div>
          <span className="small-tag">本机保存</span>
        </section>
        <section className="setting-section">
          <Archive size={26} aria-hidden="true" />
          <div>
            <h2>数据与备份</h2>
            <BackupPanel />
          </div>
          <span className="small-tag">JSON</span>
        </section>
        <section className="setting-section">
          <SpeakerHigh size={26} aria-hidden="true" />
          <div>
            <h2>德语发音</h2>
            <SpeechSettings />
          </div>
          <span className="small-tag">设备可选</span>
        </section>
      </div>
      <section className="offline-info">
        <InstallInfo />
        <h2>关于离线使用</h2>
        <p>
          <a
            href={`${import.meta.env.BASE_URL}licenses/THIRD-PARTY-NOTICES.txt`}
          >
            查看第三方软件与字体许可
          </a>
        </p>
        <p>
          生产版本首次联网并完成缓存后，可离线使用已打包内容与本机进度。首次未缓存不能保证离线启动；外部来源需联网。离线发音依赖设备本地德语声音，不承诺所有设备可用。
        </p>
        <p>
          可通过支持 PWA 的浏览器菜单安装 Wortly；iOS 可在 Safari
          中使用“添加到主屏幕”。
        </p>
      </section>
    </>
  )
}
