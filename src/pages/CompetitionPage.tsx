import { Link } from 'react-router-dom'
import { PageHeading } from '../components/ui'
export function CompetitionPage() {
  return (
    <section className="competition-page">
      <PageHeading
        title="比赛与开发演示"
        description="这是独立演示入口。演示使用未审核夹具与独立数据库，不计入正式学习。"
      />
      <p className="demo-notice">
        <span className="demo-label">隔离演示</span>
        80个候选仍为draft，本页不代表语言审核或发布通过。
      </p>
      <div className="study-links">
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
      <Link className="back-link" to="/">
        返回正式首页
      </Link>
    </section>
  )
}
