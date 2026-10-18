import { Archive, Flag, SpeakerHigh } from '@phosphor-icons/react'
import { BackLink, Button, PageHeading } from '../components/ui'

export function SettingsPage() {
  return (
    <>
      <BackLink />
      <PageHeading
        title="按照自己的节奏。"
        description="这里是设置框架，以下选项暂不可修改或保存。"
      />
      <div className="settings-list">
        <section className="setting-section">
          <Flag size={26} aria-hidden="true" />
          <div>
            <h2>每日学习目标</h2>
            <p id="goal-help">后续可调整每天认识的新词数量。</p>
            <label className="field-label" htmlFor="daily-goal">
              每日新词
            </label>
            <select
              id="daily-goal"
              disabled
              defaultValue="5"
              aria-describedby="goal-help"
            >
              <option value="5">5 个词 / 天（示例）</option>
            </select>
          </div>
          <span className="small-tag">尚未实现</span>
        </section>
        <section className="setting-section">
          <Archive size={26} aria-hidden="true" />
          <div>
            <h2>数据与备份</h2>
            <p>后续支持导出、导入 JSON 备份。当前没有正式学习数据。</p>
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
          生产版本首次联网打开并完成缓存后，可以离线打开这些页面和词卡样板。发音、AI
          与正式学习数据不在当前离线范围内。
        </p>
        <p>
          可通过支持 PWA 的浏览器菜单安装 Wortly；iOS 可在 Safari
          中使用“添加到主屏幕”。
        </p>
      </section>
    </>
  )
}
