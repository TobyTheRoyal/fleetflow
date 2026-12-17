import { useI18n } from '@/lib/i18n'
import { QueryClientProvider } from '@tanstack/react-query'
import type { PropsWithChildren } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { PortfolioBootstrap } from '@/features/demo/PortfolioBootstrap'
import { SessionProvider } from '@/features/auth/session'
import { createQueryClient } from '@/lib/query-client'
const queryClient = createQueryClient()
export function AppProviders({ children }: PropsWithChildren) {
  const { t } = useI18n()
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <PortfolioBootstrap>
          {(enabled) => (
            <SessionProvider portfolioMode={enabled}>
              {children}
            </SessionProvider>
          )}
        </PortfolioBootstrap>
      </BrowserRouter>
      <Toaster
        containerAriaLabel={t('Notifications', 'Benachrichtigungen')}
        toastOptions={{
          closeButtonAriaLabel: t(
            'Dismiss notification',
            'Benachrichtigung schließen',
          ),
        }}
        richColors
        closeButton
        position="bottom-right"
      />
    </QueryClientProvider>
  )
}
