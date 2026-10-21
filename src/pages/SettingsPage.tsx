import { Archive, Flag, SpeakerHigh } from '@phosphor-icons/react'
import { BackLink, Button, PageHeading } from '../components/ui'
import { useLearning } from '../features/learning/context'
import {
  GoalSelector,
  LearningSaveStatus,
  LearningStorageStatus,
} from '../features/learning/LearningStatus'

export function SettingsPage() {
  const { ready, error } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  return (
    <>
      <BackLink />
      <PageHeading
        title="按照自己的节奏。"
        description="每日目标保存在当前浏览器；备份和发音尚未实现。"
      />
      <div className="settings-list">
        <section className="setting-section">
          <Flag size={26} aria-hidden="true" />
          <div>
            <h2>每日学习目标</h2>
            <p>默认10词，可按自己的节奏调整。</p>
            <GoalSelector />
            <LearningSaveStatus />
          </div>
          <span className="small-tag">本机保存</span>
        </section>
        <section className="setting-section">
          <Archive size={26} aria-hidden="true" />
          <div>
            <h2>数据与备份</h2>
            <p>学习进度使用本机IndexedDB；JSON导入导出备份尚未实现。</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" disabled>
                导出备份
              </Button>
              <Button variant="secondary" disabled>
                导入备份
              </Button>
            </div>
          </div>
          <span className="small-tag">尚未实现</span>
        </section>
        <section className="setting-section">
          <SpeakerHigh size={26} aria-hidden="true" />
          <div>
            <h2>德语发音</h2>
            <p>发音方式与自动播放选项将在后续加入，本阶段不提供语音。</p>
            <label className="disabled-toggle">
              <input type="checkbox" disabled />
              自动播放单词发音
            </label>
          </div>
          <span className="small-tag">尚未实现</span>
        </section>
      </div>
      <section className="offline-info">
        <h2>关于离线使用</h2>
        <p>
          <a
            href={`${import.meta.env.BASE_URL}licenses/THIRD-PARTY-NOTICES.txt`}
          >
            查看第三方软件与字体许可
          </a>
        </p>
        <p>
          生产版本首次联网打开并完成缓存后，可离线学习已打包内容并保存或恢复本机进度。外部来源链接需联网；本阶段没有发音或在线AI功能。
        </p>
        <p>
          可通过支持 PWA 的浏览器菜单安装 Wortly；iOS 可在 Safari
          中使用“添加到主屏幕”。
        </p>
      </section>
    </>
  )
}
