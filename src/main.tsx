import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initAuthListeners } from './lib/auth'
import { initNativeShell, syncNativeChrome } from './lib/native'
import { initTheme } from './lib/theme'

const theme = initTheme()
void initNativeShell().then(() => syncNativeChrome(theme))
void initAuthListeners()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
