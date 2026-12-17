import { useI18n } from '@/lib/i18n'
import { errorMessage } from '@/lib/messages'
import { useSession } from '@/features/auth/context'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, RefreshCw, Activity } from 'lucide-react'
import { getReadiness } from '@/lib/health'
import { Button } from '@/components/ui/button'
export function SystemHealth() {
  const { user } = useSession()
  const { t, language } = useI18n()
  const health = useQuery({
    queryKey: ['health', 'ready'],
    queryFn: ({ signal }) => getReadiness(signal),
    refetchInterval: user?.demo
      ? false
      : () => (document.visibilityState === 'hidden' ? false : 60000),
  })
  const message = health.isPending
    ? t(
        'Checking API and database connection…',
        'Verbindung zu API und Datenbank wird geprüft…',
      )
    : health.isError
      ? errorMessage(health.error, language)
      : t(
          'API and PostgreSQL are connected.',
          'API und PostgreSQL sind verbunden.',
        )
  return (
    <div className="relative">
      <span
        data-testid="connection-status"
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {message}
      </span>
      <details className="health-details">
        <summary title={message}>
          <Activity
            size={20}
            className={`health-icon ${health.isError ? 'bad' : ''}`}
          />
          <span
            className={`health-dot ${health.isError ? 'bad' : health.isPending ? 'checking' : ''}`}
          />
          <span>
            {health.isError
              ? t('Connection issue', 'Verbindungsproblem')
              : health.isPending
                ? t('Connecting', 'Verbindungsaufbau')
                : t('Systems operational', 'Systeme verfügbar')}
          </span>
          <ChevronDown size={12} />
        </summary>
        <div className="health-popover">
          <h2 className="font-semibold text-sm">
            {t('Application connection', 'Systemverbindung')}
          </h2>
          <p className="mt-2 text-sm text-slate-500">{message}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void health.refetch()}
            disabled={health.isFetching}
          >
            <RefreshCw
              size={14}
              className={health.isFetching ? 'animate-spin' : ''}
            />
            {health.isFetching
              ? t('Checking…', 'Prüfung läuft…')
              : t('Check connection', 'Verbindung prüfen')}
          </Button>
        </div>
      </details>
    </div>
  )
}
