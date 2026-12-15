import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '../tailwind.css'
import './styles/app.css'
import { App } from './app/App'
import { loadBetaVocabulary } from './domain/lexicon/catalog'
import './styles/theme.css'
import './styles/satz.css'
import './styles/satz-motion.css'
import './styles/atlas.css'
import { initializeTheme } from './features/appearance/theme'
import { initializeInstall } from './features/pwa/install'

const stopTheme = initializeTheme()
const stopInstall = initializeInstall()
if (import.meta.hot) import.meta.hot.dispose(stopTheme)
if (import.meta.hot) import.meta.hot.dispose(stopInstall)

const root = document.getElementById('root')!
function mountApp() {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </React.StrictMode>,
  )
}

void loadBetaVocabulary().then(mountApp, (error: unknown) => {
  console.error(error)
  root.textContent = '词库加载失败，请刷新页面。'
})
