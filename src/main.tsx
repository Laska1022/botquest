import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito'
import '@fontsource/fredoka/latin-700.css'
import './style.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator)
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {})
  })
