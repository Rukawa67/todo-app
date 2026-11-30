import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { language, t } from './i18n.ts'

document.documentElement.lang = language
document.title = t.title
document.querySelector('meta[name="description"]')?.setAttribute('content', t.description)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
