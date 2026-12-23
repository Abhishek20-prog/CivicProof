import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import router from './routes/AppRoutes'
import { useAuthStore } from './stores/auth'
import { initializeTheme } from './stores/theme'
import { ToastProvider } from './components/ui/Toast'
import './i18n'
import './index.css'

useAuthStore.getState().initialize()
initializeTheme()

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
