import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './styles/fonts.css'
import '../tailwind.css'
import './styles/app.css'
import { App } from './app/App'
import './styles/theme.css'
import { initializeTheme } from './features/appearance/theme'
import { initializeInstall } from './features/pwa/install'

const stopTheme = initializeTheme()
const stopInstall = initializeInstall()
if (import.meta.hot) import.meta.hot.dispose(stopTheme)
if (import.meta.hot) import.meta.hot.dispose(stopInstall)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
)
