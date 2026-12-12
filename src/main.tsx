import '@fontsource-variable/quicksand'
import '@fontsource-variable/nunito'
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import '@/styles/globals.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

async function bootstrap() {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    const { startMockWorker } = await import('@/mocks/browser')
    await startMockWorker()
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
