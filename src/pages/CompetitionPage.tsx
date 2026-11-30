import { Link } from 'react-router-dom'
import { PageHeading } from '../components/ui'
import { InstallInfo } from '../components/InstallInfo'
export function CompetitionPage() {
  return (
    <section className="competition-page">
      <PageHeading
        title="比赛与开发演示"
        description="朋友测试从这里开始。演示使用未审核夹具与独立数据库，不计入正式学习。"
      />
      <p className="demo-notice">
        <span className="demo-label">隔离演示</span>
        本页使用独立演示夹具，不计入正式学习；正式80词的发布决定不改变演示数据隔离。
      </p>
      <div className="study-links">
        <Link
          className="button button-secondary"
          to="/grammar/demo/modules/nouns"
        >
          语法与冠词演示
        </Link>
        <Link className="button button-primary" to="/learn/demo">
          隔离学习演示
        </Link>
        <Link className="button button-secondary" to="/study/demo">
          复习与强化演示
        </Link>
        <Link className="button button-secondary" to="/settings/demo">
          演示备份与设置
        </Link>
        <Link className="button button-secondary" to="/records/demo">
          演示学习记录
        </Link>
        <Link className="button button-quiet" to="/demo">
          早期词卡样板
        </Link>
      </div>
      <div className="competition-guide">
        <section className="offline-info">
          <h2>建议先体验一组5词</h2>
          <ol>
            <li>进入“演示备份与设置”，把每日新词设为5词。</li>
            <li>
              进入“隔离学习演示”，翻卡、展开语法、完成测验；可故意答错一次冠词，查看纠错与重练。
            </li>
            <li>
              完成后进入“复习与强化演示”，先回想、翻面，再选择Again、Hard或Good。
            </li>
            <li>
              没有到期词时，在“学习设置与存储说明”推进演示时间24小时；不会改变系统时间。
            </li>
          </ol>
          <p>
            学习中刷新可以继续。想重新体验，可在同一说明区重置演示进度。正式首页暂无已发布内容属于当前预期。
          </p>
        </section>
        <section className="offline-info">
          <InstallInfo />
          <details>
            <summary>离线、更新与反馈</summary>
            <p>
              首次联网等到“页面已缓存”后再断网刷新。更新时先联网切回应用，出现“新版本已就绪”后点“更新”，会保留已保存进度。
            </p>
            <p>
              Chrome与Edge各自保存本机数据，不会互相同步；语音取决于设备德语声音。卸载或清理数据前先导出演示备份。
            </p>
            <p>
              朋友测试构建安装后从本页启动；普通构建从正式首页启动，需要再次打开收到的体验链接。
            </p>
          </details>
          <p>
            <a href={`${import.meta.env.BASE_URL}test-guide.txt`} download>
              下载测试说明与反馈模板
            </a>
          </p>
          <p className="muted">
            构建标识：{import.meta.env.VITE_APP_BUILD ?? '本地开发版本'}
          </p>
        </section>
      </div>
      <Link className="back-link" to="/">
        返回正式首页
      </Link>
    </section>
  )
}
