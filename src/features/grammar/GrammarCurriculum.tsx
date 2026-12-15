import { ArrowRight, ArrowsLeftRight, Play } from '@phosphor-icons/react'
import { Link, useSearchParams } from 'react-router-dom'
import { BackLink, Button, DemoNotice, PageHeading } from '../../components/ui'
import {
  curriculumLevels,
  curriculumPoints,
  grammarCurriculum,
} from '../../content/grammar/curriculum'
import { genderPool, weakIds } from '../../domain/gender/model'
import type { GrammarCatalog } from '../../domain/grammar/catalog'
import { grammarQuestion, pointProgress } from '../../domain/grammar/progress'
import type { GrammarProgress } from '../../domain/grammar/progress'
import { useLearning } from '../learning/context'

const moduleDetails = {
  nouns: ['der', '名词的性、数与冠词'],
  verbs: ['ist', '人称变位、助动词与动词搭配'],
  adjectives: ['-er', '形容词词尾、比较与最高级'],
  pronouns: ['ich', '用代词指人、指物与回指'],
  prepositions: ['für', '地点、方向与介词支配的格'],
  tenses: ['war', '现在、过去与将来的表达'],
  sentences: ['weil', '动词位置、主从句与连接词'],
  advanced: ['wäre', '被动、虚拟式与进阶结构'],
} as const
const levels = ['全部', ...curriculumLevels] as const

type Props = {
  base: string
  moduleId?: string
  catalog: GrammarCatalog
  current: GrammarProgress
  progress: ReturnType<typeof pointProgress>
  activePoint: string | null | undefined
  weakPage: boolean
  startReinforcement: (id: string) => Promise<void>
}

export function GrammarCurriculum({
  base,
  moduleId,
  catalog,
  current,
  progress,
  activePoint,
  weakPage,
  startReinforcement,
}: Props) {
  const [params, setParams] = useSearchParams()
  const { scope, snapshot, pool, busy } = useLearning()
  const demo = scope === 'demo'
  const level = curriculumLevels.find((item) => item === params.get('level'))
  const search = level ? `?level=${level}` : ''
  const activeModule = grammarCurriculum.find(({ id }) => id === moduleId)
  const gender = snapshot?.gender
  const genderPath = `${base}/modules/nouns/gender${search}`
  const genderActive = gender?.session && gender.session.phase !== 'complete'
  const trainableNouns = new Set(genderPool(pool, scope).map(({ id }) => id))
  const pendingNouns = gender
    ? weakIds(gender).filter((id) => trainableNouns.has(id)).length
    : 0
  const weak = [...progress.entries()]
    .filter(([, record]) => record.weak)
    .sort(
      ([, a], [, b]) =>
        b.lastError!.sessionNumber - a.lastError!.sessionNumber ||
        b.lastError!.step - a.lastError!.step,
    )
  const activeLesson = catalog.points.find(({ id }) => id === activePoint)
  const previousLesson =
    current.session &&
    catalog.points.find(({ id }) => id === current.session?.pointId)
  const suggestedPath = demo ? `${base}/modules/verbs` : `${base}/modules/nouns`
  const nextPath = activeLesson
    ? `${base}/${activeLesson.id}/practice`
    : genderActive
      ? genderPath
      : previousLesson
        ? `${base}/${previousLesson.id}`
        : suggestedPath

  const filter = (
    <div className="grammar-levels" role="group" aria-label="课程等级">
      {levels.map((item) => (
        <Button
          key={item}
          variant={item === (level ?? '全部') ? 'primary' : 'quiet'}
          aria-pressed={item === (level ?? '全部')}
          onClick={() =>
            setParams(item === '全部' ? {} : { level: item }, { replace: true })
          }
        >
          {item}
        </Button>
      ))}
    </div>
  )
  const notice = demo && <DemoNotice>练习进度保存在演示模式中。</DemoNotice>

  if (weakPage) {
    const errors = current.attempts
      .filter(({ outcome }) => outcome === 'incorrect')
      .sort((a, b) => b.sessionNumber - a.sessionNumber || b.step - a.step)
    return (
      <div className="learning-page grammar-page">
        <BackLink to={base + search}>返回语法中心</BackLink>
        <PageHeading
          title="弱项强化"
          description="用新的练习巩固答错过的规则。"
        />
        {notice}
        {activeLesson && (
          <Link className="button button-secondary" to={nextPath}>
            继续未完成的语法练习
          </Link>
        )}
        <section className="learning-start-panel grammar-section">
          <h2>待强化知识点</h2>
          {!weak.length && <p>暂时没有待强化的知识点。</p>}
          {weak.length > 0 && (
            <ul className="grammar-list">
              {weak.map(([id, record]) => (
                <li key={id}>
                  <div>
                    <h3>
                      {catalog.points.find((item) => item.id === id)!.title}
                    </h3>
                    <p>
                      已在 {record.successfulSessions.size} / 2
                      个后续会话首次答对
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    disabled={busy || Boolean(activePoint)}
                    onClick={() => void startReinforcement(id)}
                  >
                    开始强化
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {pendingNouns > 0 && (
            <Link className="button button-secondary" to={genderPath}>
              冠词专项 · {pendingNouns} 词待强化
            </Link>
          )}
        </section>
        {errors.length > 0 && (
          <details className="learning-start-panel grammar-section">
            <summary>错题记录（{errors.length}）</summary>
            <ul className="grammar-list">
              {errors.map((attempt) => {
                const question = grammarQuestion(catalog, attempt.question)!
                return (
                  <li key={attempt.id}>
                    <div>
                      <Link to={`${base}/${attempt.primaryPointId}${search}`}>
                        {question.prompt}
                      </Link>
                      <p>{question.explanation}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </details>
        )}
      </div>
    )
  }

  if (moduleId) {
    if (!activeModule)
      return (
        <section className="empty-page">
          <BackLink to={base + search}>返回语法中心</BackLink>
          <PageHeading
            title="这个语法模块暂不可用"
            description="返回语法中心，选择其他模块。"
          />
        </section>
      )
    const rows = curriculumPoints.filter(
      (item) => item.moduleId === moduleId && (!level || item.level === level),
    )
    return (
      <div className="grammar-page grammar-module">
        <BackLink to={base + search}>返回语法中心</BackLink>
        <PageHeading
          title={activeModule.title}
          description={moduleDetails[activeModule.id][1]}
        />
        {notice}
        <div className="grammar-module-toolbar">{filter}</div>
        {!rows.length ? (
          <p className="learning-start-panel">
            这个模块没有 {level} 知识点，切换等级可查看其他内容。
          </p>
        ) : (
          <ul className="grammar-module-list">
            {rows.map((item) => {
              const available = catalog.points.some(({ id }) => id === item.id)
              const attempts = progress.get(item.id)
              const article = item.id === 'noun-gender'
              const pointPath = `${base}/${item.id}`
              const practicing = activePoint === item.id
              return (
                <li key={item.id} className="grammar-module-row">
                  <span className="grammar-level-mark">{item.level}</span>
                  <div className="grammar-module-row-copy">
                    <h2>{item.title}</h2>
                    <p>{item.goal}</p>
                    {article && (
                      <p>
                        已作答 {gender?.events.length ?? 0} 次 · 待强化{' '}
                        {pendingNouns} 词
                      </p>
                    )}
                    {attempts && (
                      <p>
                        已作答 {attempts.correct + attempts.wrong} 题 · 首答正确{' '}
                        {attempts.correct} 题
                      </p>
                    )}
                  </div>
                  <div className="grammar-actions">
                    {(article || available) && (
                      <Link
                        className="button button-quiet"
                        to={pointPath + search}
                      >
                        查看讲解
                      </Link>
                    )}
                    {available && (
                      <Link
                        className="button button-secondary"
                        to={
                          pointPath +
                          '/practice' +
                          search +
                          (practicing ? '' : search ? '&setup=1' : '?setup=1')
                        }
                      >
                        {practicing ? '继续练习' : '直接练习'}
                      </Link>
                    )}
                    {article && (
                      <Link className="button button-secondary" to={genderPath}>
                        {genderActive ? '继续词性训练' : '进入词性训练'}
                      </Link>
                    )}
                    {!article && !available && (
                      <span className="grammar-unavailable">暂未开放</span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    )
  }

  return (
    <div className="grammar-center">
      <div className="grammar-center-heading">
        <PageHeading
          german="Grammatik"
          title={demo ? '语法学习 · 课程演示' : '语法学习'}
          description={
            demo
              ? '从词尾到语序，一步一步读懂德语。'
              : '从词尾到语序，学会德语句子是怎么搭成的。'
          }
        >
          {!demo && (
            <svg
              viewBox="0 0 330 130"
              className="typewriter-art"
              aria-hidden="true"
            >
              <circle cx="222" cy="60" r="53" fill="var(--sun)" />
              <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
                <path
                  fill="none"
                  d="M21 118h299M58 111h34m104-57 80-8v-8h14v10l-92 20"
                />
                <g className="paper-sheet">
                  <path fill="var(--color-surface)" d="M100 68V7h103v61z" />
                  <path
                    strokeWidth="2"
                    d="M113 19h53m-53 7h81m-81 7h66m-66 7h28"
                  />
                </g>
                <path
                  fill="var(--roof)"
                  d="M79 55h146v19l22 29v14H56v-14l23-29z"
                />
                <path
                  d="M60 53h185m-173 12h158m-110 2q31 34 62 0"
                  fill="none"
                  strokeWidth="7"
                />
                <path fill="var(--paper)" d="M77 84h148l13 20H64z" />
                {[0, 1, 2].map((n) => (
                  <path
                    key={n}
                    d={`M${82 - n * 3} ${89 + n * 5}h${140 + n * 6}`}
                    strokeDasharray="7 3"
                  />
                ))}
                <path
                  d="M49 44h13v12H49zm195 0h14v12h-14zM116 110h71"
                  fill="currentColor"
                />
              </g>
              <path
                d="M26 39h30M2 47h40M283 85h31M278 91h48"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          )}
          {demo && <BackLink to="/grammar">返回正式语法中心</BackLink>}
        </PageHeading>
      </div>
      {notice}
      <div className="grammar-shortcuts">
        <Link className="grammar-shortcut grammar-shortcut-main" to={nextPath}>
          <span className="section-icon">
            <Play size={23} weight="duotone" aria-hidden="true" />
          </span>
          <span>
            <strong>继续学习</strong>
            <span>
              {activeLesson?.title ??
                (genderActive
                  ? '继续 Der / Die / Das 词性训练'
                  : (previousLesson?.title ??
                    (demo ? '从动词现在时变位开始' : '从名词与冠词开始')))}
            </span>
          </span>
          <ArrowRight size={21} aria-hidden="true" />
        </Link>
        <Link className="grammar-shortcut" to={base + '/weak' + search}>
          <span className="section-icon">
            <ArrowsLeftRight size={23} weight="duotone" aria-hidden="true" />
          </span>
          <span>
            <strong>弱项强化</strong>
            <span>
              {weak.length || pendingNouns
                ? `${weak.length} 个知识点 · ${pendingNouns} 个冠词练习词`
                : '暂无待强化内容'}
            </span>
          </span>
          <ArrowRight size={21} aria-hidden="true" />
        </Link>
      </div>
      <section aria-labelledby="grammar-modules-title">
        <div className="grammar-center-toolbar">
          <div>
            <h2 id="grammar-modules-title">语法模块</h2>
            <p aria-live="polite">
              {
                curriculumPoints.filter(
                  (item) => !level || item.level === level,
                ).length
              }{' '}
              个知识点
            </p>
          </div>
          {filter}
        </div>
        <ul className="grammar-module-grid">
          {grammarCurriculum.map(({ id, title }) => {
            const [type, description] = moduleDetails[id]
            const points = curriculumPoints.filter(
              (item) =>
                item.moduleId === id && (!level || item.level === level),
            )
            const practiced = points.filter(
              (item) =>
                progress.has(item.id) ||
                (item.id === 'noun-gender' && Boolean(gender?.events.length)),
            ).length
            return (
              <li key={id}>
                <Link
                  className="grammar-module-card"
                  to={`${base}/modules/${id}${search}`}
                >
                  <span className="type-sample" lang="de" aria-hidden="true">
                    {type}
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  {points.length > 0 && (
                    <span
                      key={level + '-ticks'}
                      className="module-ticks"
                      aria-hidden="true"
                    >
                      {points.map((item) => (
                        <i
                          key={item.id}
                          data-practiced={
                            progress.has(item.id) ||
                            (item.id === 'noun-gender' &&
                              Boolean(gender?.events.length))
                          }
                        />
                      ))}
                    </span>
                  )}
                  <span key={level} className="grammar-module-card-foot">
                    <span>
                      {points.length
                        ? `${points.length} 个知识点 · 已练 ${practiced}`
                        : `本模块暂无 ${level} 内容`}
                    </span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
