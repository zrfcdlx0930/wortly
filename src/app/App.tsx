import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { BookOpen, ChartBar, House, GearSix } from '@phosphor-icons/react'
import { Link, Route, Routes, useLocation, useMatch } from 'react-router-dom'
import { HomePage } from '../pages/HomePage'
import { LibraryPage } from '../pages/LibraryPage'
import { RecordsPage } from '../pages/RecordsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { CompetitionPage } from '../pages/CompetitionPage'
import { DemoPage } from '../features/card-demo/DemoPage'
import { PwaNotice } from '../components/PwaNotice'
import { BackLink } from '../components/ui'
import { PreviewPage } from '../features/lexicon/PreviewPage'
import { ThemePage } from '../features/lexicon/ThemePage'
import { LearningProvider } from '../features/learning/LearningProvider'
import { PageHeading } from '../components/ui'
import { useLearning } from '../features/learning/context'
import { defaultStudyLevel } from '../domain/lexicon/study-levels'

const LearningPage = lazy(() => import('../features/learning/LearningPage'))
const ReviewPage = lazy(() => import('../features/review/ReviewPage'))
const StudyPage = lazy(() => import('../features/review/StudyPage'))
const GenderPage = lazy(() => import('../features/gender/GenderPage'))
const GrammarPage = lazy(() => import('../features/grammar/GrammarPage'))
const VocabularySamplePage = import.meta.env.DEV
  ? lazy(() => import('../features/lexicon/VocabularySamplePage'))
  : null

const navigation = [
  { to: '/', label: '词汇学习', icon: House },
  { to: '/grammar', label: '语法学习', icon: BookOpen },
  { to: '/records', label: '学习记录', icon: ChartBar },
]

export function App() {
  const location = useLocation()
  const scope =
    (import.meta.env.DEV &&
      /^\/words\/(samples|vocabulary)(?:\/|$)/.test(location.pathname)) ||
    /^\/(learn|review|reinforce|study|gender|grammar|settings|records)\/demo(?:\/|$)/.test(
      location.pathname,
    )
      ? 'demo'
      : 'real'
  return (
    <LearningProvider key={scope} scope={scope}>
      <AppShell />
    </LearningProvider>
  )
}

function AppShell() {
  const location = useLocation()
  const { ready, snapshot, scope } = useLearning()
  const isLibrary = useMatch('/library/*')
  const inGrammar = useMatch('/grammar/*')
  const inRecords = useMatch('/records/*')
  const grammarBase = scope === 'demo' ? '/grammar/demo' : '/grammar'
  const genderRoutes = [
    '/gender',
    '/gender/demo',
    '/grammar/modules/nouns/gender',
    '/grammar/demo/modules/nouns/gender',
  ]
  const mainRef = useRef<HTMLElement>(null)
  const isDemo =
    location.pathname === '/demo' || location.pathname.startsWith('/words/')
  const isLearning =
    /^\/(learn|review|reinforce|study|gender)(?:\/|$)/.test(
      location.pathname,
    ) || /^\/grammar\/.+\/(practice|gender)$/.test(location.pathname)

  useLayoutEffect(() => {
    if (ready)
      document
        .getElementById('startup-splash')
        ?.classList.add('startup-splash--ready')
  }, [ready])

  useEffect(() => {
    const names: Record<string, string> = {
      '/': '词汇学习',
      '/library': '主题词库',
      '/records': '学习记录',
      '/settings': '设置',
      '/competition': '比赛与开发演示',
      '/demo': '词卡交互演示',
      '/learn': '新词学习',
      '/gender': '词性专项训练',
      '/grammar': '语法中心',
      '/gender/demo': '隔离词性训练',
      '/learn/demo': '隔离学习演示',
      '/review': '到期复习',
      '/review/demo': '隔离复习演示',
      '/reinforce': '薄弱点强化',
      '/reinforce/demo': '隔离强化演示',
      '/study': '今日安排',
      '/study/demo': '隔离复习与强化演示',
      '/settings/demo': '隔离演示设置',
      '/records/demo': '隔离演示记录',
    }
    const name = location.pathname.startsWith('/grammar/')
      ? '语法中心'
      : location.pathname.startsWith('/words/')
        ? '候选词卡'
        : location.pathname.startsWith('/library/')
          ? '主题内容预览'
          : (names[location.pathname] ?? '页面未找到')
    document.title = `${name} · Wortly`
    mainRef.current?.focus({ preventScroll: true })
    mainRef.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
        }}
      >
        跳到主要内容
      </a>
      <header className="app-header">
        <Link className="brand" to="/" aria-label="Wortly 学习首页">
          <img
            src={`${import.meta.env.BASE_URL}icons/wortly.svg`}
            width="36"
            height="36"
            alt=""
          />
          <span>
            Wortly<span className="brand-dot">.</span>
          </span>
        </Link>
        <div className="header-right">
          <span className="level-tag">
            {ready
              ? `德语 ${snapshot?.selectedLevel ?? defaultStudyLevel}`
              : '德语'}
          </span>
          <Link
            className="icon-button"
            to={scope === 'demo' ? '/settings/demo' : '/settings'}
            aria-label="设置"
          >
            <GearSix size={23} aria-hidden="true" />
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        aria-busy={!ready}
        className={`main-content ${isDemo ? 'demo-main' : ''} ${isLearning ? 'learning-main' : ''} ${location.pathname.startsWith('/words/') ? 'preview-main' : ''}`}
        tabIndex={-1}
        ref={mainRef}
      >
        <PwaNotice />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:themeId" element={<ThemePage />} />
          <Route path="/records" element={<RecordsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/competition" element={<CompetitionPage />} />
          <Route path="/settings/demo" element={<SettingsPage />} />
          <Route path="/records/demo" element={<RecordsPage />} />
          <Route path="/demo" element={<DemoPage />} />
          {VocabularySamplePage && (
            <Route
              path="/words/samples/:wordId?"
              element={
                <Suspense fallback={<p role="status">正在打开词汇样本…</p>}>
                  <VocabularySamplePage />
                </Suspense>
              }
            />
          )}
          {VocabularySamplePage && (
            <Route
              path="/words/vocabulary/:wordId?"
              element={
                <Suspense fallback={<p role="status">正在打开词汇预览…</p>}>
                  <VocabularySamplePage production />
                </Suspense>
              }
            />
          )}
          <Route path="/words/:wordId" element={<PreviewPage />} />
          {['/grammar', '/grammar/demo']
            .flatMap((base) => [
              base,
              base + '/weak',
              base + '/modules/:moduleId',
              base + '/:pointId',
              base + '/:pointId/practice',
            ])
            .map((path) => (
              <Route
                key={path}
                path={path}
                element={
                  <Suspense
                    fallback={
                      <PageHeading
                        title="正在打开语法中心"
                        description="请稍候。"
                      />
                    }
                  >
                    <GrammarPage practice={path.endsWith('/practice')} />
                  </Suspense>
                }
              />
            ))}
          {['/learn', '/learn/demo', ...genderRoutes].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <Suspense
                  fallback={
                    <PageHeading
                      title="正在打开学习页面"
                      description="请稍候。"
                    />
                  }
                >
                  {genderRoutes.includes(path) ? (
                    <GenderPage />
                  ) : (
                    <LearningPage />
                  )}
                </Suspense>
              }
            />
          ))}
          {[
            '/review',
            '/review/demo',
            '/reinforce',
            '/reinforce/demo',
            '/study',
            '/study/demo',
          ].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <Suspense
                  fallback={
                    <PageHeading
                      title="正在打开学习页面"
                      description="请稍候。"
                    />
                  }
                >
                  {path.startsWith('/study') ? (
                    <StudyPage />
                  ) : (
                    <ReviewPage
                      mode={
                        path.startsWith('/reinforce') ? 'reinforce' : 'review'
                      }
                    />
                  )}
                </Suspense>
              }
            />
          ))}
          <Route
            path="*"
            element={
              <section className="empty-page">
                <h1>这页还没有单词</h1>
                <p>你访问的页面不存在，回到首页继续探索吧。</p>
                <BackLink />
              </section>
            }
          />
        </Routes>
      </main>
      {!isDemo && !isLearning && (
        <nav className="bottom-nav" aria-label="主导航">
          {navigation.map(({ to, label, icon: Icon }) => {
            const active =
              to === '/grammar'
                ? inGrammar
                : to === '/records'
                  ? inRecords
                  : isLibrary || location.pathname === '/'
            const target =
              scope === 'demo'
                ? to === '/grammar'
                  ? grammarBase
                  : to === '/records'
                    ? '/records/demo'
                    : '/learn/demo'
                : to
            return (
              <Link
                key={to}
                to={target}
                aria-current={active ? 'page' : undefined}
                className={active ? 'nav-item active' : 'nav-item'}
              >
                <Icon size={23} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>
      )}
    </>
  )
}
