import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { API_BASE_URL } from './config/api'

// Wake the free servers while the visitor is still reading the page
fetch(`${API_BASE_URL}/uploads/warmup`, { mode: 'no-cors' }).catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
