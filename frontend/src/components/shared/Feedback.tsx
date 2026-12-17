import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { errorMessage } from '@/lib/messages'

export function ErrorNotice({
  error,
  retry,
}: {
  error: unknown
  retry?: () => void
}) {
  const { t, language } = useI18n()
  const apiError = error instanceof ApiError ? error : undefined
  return (
    <div role="alert" className="error-notice">
      <AlertCircle size={20} className="mt-0.5" />
      <div className="min-w-0">
        <p className="font-semibold">
          {apiError?.status === 404
            ? t('This record could not be found', 'Eintrag nicht gefunden')
            : t(
                'Something needs your attention',
                'Bitte prüfen Sie den folgenden Hinweis',
              )}
        </p>
        <p className="mt-1 text-sm">{errorMessage(error, language)}</p>
        {apiError?.traceId && (
          <p className="mt-2 text-xs break-all">
            {t('Reference', 'Referenz')}: {apiError.traceId}
          </p>
        )}
        {retry && (
          <Button className="mt-3" variant="outline" size="sm" onClick={retry}>
            <RefreshCw size={15} />
            {t('Try again', 'Erneut versuchen')}
          </Button>
        )}
      </div>
    </div>
  )
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Inbox size={25} />
      </span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-600">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
export function Skeleton({ rows = 5 }: { rows?: number }) {
  const { t } = useI18n()
  return (
    <div
      aria-label={t('Loading data', 'Daten werden geladen')}
      role="status"
      className="p-6 space-y-5"
    >
      <span className="sr-only">
        {t('Loading data…', 'Daten werden geladen…')}
      </span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-9" />
      ))}
    </div>
  )
}
export function StaleNotice({
  onReload,
  busy,
}: {
  onReload: () => void
  busy?: boolean
}) {
  const { t } = useI18n()
  return (
    <div role="alert" className="error-notice">
      <AlertCircle size={20} />
      <div>
        <p className="font-semibold">
          {t(
            'Shipment changed elsewhere',
            'Sendung wurde zwischenzeitlich geändert',
          )}
        </p>
        <p className="mt-1 text-sm">
          {t(
            'Your changes have not been saved. Reload the latest shipment before reviewing and submitting again.',
            'Ihre Änderungen wurden nicht gespeichert. Laden Sie den aktuellen Stand und prüfen Sie die Sendung, bevor Sie erneut speichern.',
          )}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={onReload}
          disabled={busy}
        >
          {t(
            'Discard edits and reload latest',
            'Änderungen verwerfen und neu laden',
          )}
        </Button>
      </div>
    </div>
  )
}
