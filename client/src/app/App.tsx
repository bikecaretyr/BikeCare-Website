import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/features/auth'
import { queryClient } from '@/shared/api/queryClient'
import { ThemeProvider } from '@/shared/theme'
import { ToastProvider } from '@/shared/ui'
import { ErrorBoundary } from './ErrorBoundary'
import { AppRoutes } from './router'
import { UpdatePrompt } from './UpdatePrompt'

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <AuthProvider>
              <AppRoutes />
              <ToastProvider />
              <UpdatePrompt />
            </AuthProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
