import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { Lookup } from '../components/Lookup'
import { setTheme } from '../features/appearance/theme'
import { GearSix, Moon, Sun } from '@phosphor-icons/react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { RouteEntrance } from './RouteEntrance'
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

const vocabularySamplePath = /^\/words\/(?:samples|vocabulary)(?:\/|$)/

export function App() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const scope =
    (import.meta.env.DEV && vocabularySamplePath.test(pathname)) ||
    /^\/(learn|review|reinforce|study|gender|grammar|settings|records)\/demo(?:\/|$)/.test(
      pathname,
    )
      ? 'demo'
      : 'real'
  return (
    <LearningProvider key={scope} scope={scope}>
      <AppShell previousPath={previousPath} />
    </LearningProvider>
  )
}

function AppShell({ previousPath }: { previousPath: RefObject<string> }) {
  const { pathname } = useLocation()
  const { ready, error, snapshot, scope } = useLearning()
  const genderRoutes = [
    '/gender',
    '/gender/demo',
    '/grammar/modules/nouns/gender',
    '/grammar/demo/modules/nouns/gender',
  ]
  const mainRef = useRef<HTMLElement>(null)
  const pressed = useRef<HTMLElement | null>(null)
  function releaseInk() {
    pressed.current?.removeAttribute('data-ink-press')
    pressed.current = null
  }
  const isDemo = pathname === '/demo' || pathname.startsWith('/words/')
  const isLearning =
    /^\/(learn|review|reinforce|study|gender)(?:\/|$)/.test(pathname) ||
    /^\/grammar\/.+\/(practice|gender)$/.test(pathname)

  const isGrammar = /^\/grammar(?:\/|$)/.test(pathname)
  const waitsForLearning =
    pathname === '/' ||
    isLearning ||
    isGrammar ||
    /^\/(records|settings)(?:\/|$)/.test(pathname)
  const loadingPage = vocabularySamplePath.test(pathname) ? (
    <p role="status">正在打开词汇样本…</p>
  ) : (
    <PageHeading
      title={
        isGrammar && !genderRoutes.includes(pathname)
          ? '正在打开语法中心'
          : '正在打开学习页面'
      }
      description="请稍候。"
    />
  )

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
    const name = pathname.startsWith('/grammar/')
      ? '语法中心'
      : pathname.startsWith('/words/')
        ? '候选词卡'
        : pathname.startsWith('/library/')
          ? '主题内容预览'
          : (names[pathname] ?? '页面未找到')
    document.title = `${name} · Wortly`
    mainRef.current?.focus({ preventScroll: true })
    mainRef.current?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [pathname])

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
            className="print-mark"
            src={import.meta.env.BASE_URL + 'icons/satz.svg'}
            width="36"
            height="36"
            alt=""
          />
          <span>
            Wortly<span className="brand-dot">.</span>
          </span>
        </Link>
        <div className="header-right">
          {scope === 'real' &&
            ready &&
            !error &&
            !isLearning &&
            pathname !== '/demo' && <Lookup key={pathname} />}
          <span className="level-tag">
            {ready
              ? `德语 ${snapshot?.selectedLevel ?? defaultStudyLevel}`
              : '德语'}
          </span>
          <button
            type="button"
            className="atlas-icon theme-switch"
            title="切换深浅外观"
            aria-label="切换深浅外观"
            onClick={() =>
              setTheme(
                document.documentElement.dataset.theme === 'dark'
                  ? 'light'
                  : 'dark',
              )
            }
          >
            <Moon size={21} aria-hidden="true" />
            <Sun size={22} aria-hidden="true" />
          </button>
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
        className={`main-content ${isDemo ? 'demo-main' : ''} ${isLearning ? 'learning-main' : ''} ${pathname.startsWith('/words/') ? 'preview-main' : ''}`}
        tabIndex={-1}
        ref={mainRef}
        onPointerDownCapture={(event) => {
          if (
            !event.isPrimary ||
            event.button !== 0 ||
            !(event.target instanceof Element)
          )
            return
          const control = event.target.closest<HTMLElement>(
            '.button-primary, .back-link, .flip-button, .grammar-levels .button',
          )
          if (!control || control.matches(':disabled')) return
          // 移动浏览器不一定及时设置 :active。只标记触点，不捕获手势或改变点击目标。
          if (event.pointerType !== 'mouse') {
            pressed.current = control
            control.dataset.inkPress = ''
          }
          const box = control.getBoundingClientRect()
          control.style.setProperty('--ink-x', event.clientX - box.left + 'px')
          control.style.setProperty('--ink-y', event.clientY - box.top + 'px')
        }}
        onPointerUpCapture={releaseInk}
        onPointerCancelCapture={releaseInk}
        onLostPointerCapture={releaseInk}
      >
        <PwaNotice />
        <Suspense fallback={loadingPage}>
          <RouteEntrance
            pathname={pathname}
            previousPath={previousPath}
            ready={ready || Boolean(error) || !waitsForLearning}
          >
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
                  element={<VocabularySamplePage />}
                />
              )}
              {VocabularySamplePage && (
                <Route
                  path="/words/vocabulary/:wordId?"
                  element={<VocabularySamplePage production />}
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
                      <GrammarPage practice={path.endsWith('/practice')} />
                    }
                  />
                ))}
              {['/learn', '/learn/demo', ...genderRoutes].map((path) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    genderRoutes.includes(path) ? (
                      <GenderPage />
                    ) : (
                      <LearningPage />
                    )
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
                    path.startsWith('/study') ? (
                      <StudyPage />
                    ) : (
                      <ReviewPage
                        mode={
                          path.startsWith('/reinforce') ? 'reinforce' : 'review'
                        }
                      />
                    )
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
          </RouteEntrance>
        </Suspense>
      </main>
      {!isDemo && !isLearning && <BottomNav demo={scope === 'demo'} />}
    </>
  )
}
