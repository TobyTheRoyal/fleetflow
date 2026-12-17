import { useI18n } from '@/lib/i18n'
import { Clock3, Eye, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '@/features/auth/context'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { ErrorNotice } from '@/components/shared/Feedback'
export function DemoBanner() {
  const { t } = useI18n()
  const { user, logout } = useSession()
  const [now, setNow] = useState(() => Date.now())
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  const navigate = useNavigate()
  const expires = user?.demo?.expiresAtUtc
  useEffect(() => {
    if (!expires) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [expires])
  if (!user?.demo) return null
  const remaining = Math.max(
    0,
    Math.ceil((Date.parse(user.demo.expiresAtUtc) - now) / 1000),
  )
  return (
    <>
      <aside
        className="demo-banner"
        aria-label={t('Temporary demo session', 'Temporäre Demo-Sitzung')}
      >
        <strong>
          {user.role === 'Viewer' ? (
            <>
              <Eye size={18} />
              {t('Read-only demo', 'Demo im Lesemodus')}
            </>
          ) : (
            <>
              <Truck size={18} />
              {t('Isolated dispatcher sandbox', 'Private Disponenten-Demo')}
            </>
          )}
        </strong>
        <span className="demo-reminder">
          {t(
            'Fictional data only · Changes are temporary.',
            'Nur fiktive Daten · Änderungen sind vorübergehend.',
          )}
        </span>
        <span
          className="demo-timer"
          aria-label={t('Remaining session time', 'Verbleibende Sitzungszeit')}
        >
          <Clock3 size={16} />
          {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}{' '}
          {t('remaining', 'übrig')}
        </span>
        <button
          type="button"
          className="text-button"
          onClick={() => setConfirm(true)}
        >
          {t('End demo', 'Demo beenden')}
        </button>
      </aside>
      <Dialog
        open={confirm}
        onOpenChange={setConfirm}
        title={t('End this demo?', 'Demo beenden?')}
        description={t(
          'Your session will be revoked. Local edits will be discarded and this sandbox will be reset before reuse.',
          'Sie werden abgemeldet. Lokale Änderungen gehen verloren. Der Demo-Bereich wird vor der nächsten Nutzung zurückgesetzt.',
        )}
      >
        <div className="dialog-body">
          {error ? <ErrorNotice error={error} /> : null}
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await logout()
                navigate('/demo')
              } catch (failure) {
                setError(failure)
              } finally {
                setBusy(false)
              }
            }}
          >
            {busy
              ? t('Ending demo…', 'Demo wird beendet…')
              : t(
                  'End demo and discard edits',
                  'Demo beenden und Änderungen verwerfen',
                )}
          </Button>
        </div>
      </Dialog>
    </>
  )
}
