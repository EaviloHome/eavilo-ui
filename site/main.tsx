import { createRoot } from 'react-dom/client'
import { initLocale, Tips } from '@eavilo/ui'
import '@eavilo/ui/styles.css'
import './styles/shell.css'
import './styles/gallery.css'
import './styles/article.css'
import { App } from './App'

initLocale()
createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <Tips />
  </>,
)
