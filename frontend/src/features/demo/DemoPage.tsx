import { Brand } from '@/components/shared/Brand'
import { LanguageSwitch } from '@/components/shared/LanguageSwitch'
import { useI18n } from '@/lib/i18n'
import { useEntryTitle } from '@/lib/use-entry-title'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Eye,
  Truck,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Clock3,
  LockOpen,
} from 'lucide-react'
import { request } from '@/lib/api'
import { sessionSchema, useSession } from '@/features/auth/context'
import { Button } from '@/components/ui/button'
import { ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { demoAvailabilitySchema } from './contracts'
export function DemoPage() {
  const { t } = useI18n()
  useEntryTitle(t('Portfolio demo', 'Portfolio-Demo'))
  const session = useSession()
  const navigate = useNavigate()
  const availability = useQuery({
    queryKey: ['demo', 'availability'],
    enabled: session.portfolioMode === true,
    retry: false,
    queryFn: ({ signal }) =>
      request('/api/v1/demo', demoAvailabilitySchema, { signal }),
  })
  const start = useMutation({
    retry: false,
    mutationFn: (mode: 'Viewer' | 'Dispatcher') =>
      request('/api/v1/demo/sessions', sessionSchema, {
        method: 'POST',
        body: { mode },
      }),
    onSuccess: (user) => {
      session.signedIn(user)
      navigate('/')
    },
    onError: () => {
      void availability.refetch()
    },
  })
  if (!session.portfolioMode) return <Navigate to="/login" replace />
  if (session.user) return <Navigate to="/" replace />
  const minutes = availability.data?.leaseMinutes
  const options = [
    {
      mode: 'Viewer',
      icon: Eye,
      heading: t('Look around', 'In Ruhe umsehen'),
      description: t(
        'Browse shipments, deadlines and fleet availability. Explore the dashboard and insights with read-only access.',
        'Entdecken Sie Sendungen, Lieferfristen und den Fuhrpark im Lesemodus. Alle Daten bleiben unverändert.',
      ),
      count: availability.data?.viewerAvailable,
      title: t('Explore Read-Only Demo', 'Demo im Lesemodus öffnen'),
    },
    {
      mode: 'Dispatcher',
      icon: Truck,
      heading: t('Take the dispatch desk', 'Selbst disponieren'),
      description: t(
        'Plan a shipment, assign a driver and follow it to delivery in a private workspace. See live updates in a second tab.',
        'Planen Sie eine Sendung, weisen Sie einen Fahrer zu und erfassen Sie die Zustellung. Ein zweiter Tab zeigt Änderungen live.',
      ),
      count: availability.data?.dispatcherAvailable,
      title: t('Start Interactive Demo', 'Interaktive Demo starten'),
    },
  ] as const
  return (
    <main className="demo-page">
      <div className="demo-hero">
        <div className="entry-bar">
          <Brand />
          <LanguageSwitch />
        </div>
        <div className="demo-intro">
          <p className="eyebrow">{t('Portfolio demo', 'Portfolio-Demo')}</p>
          <h1>
            {t('A working logistics workspace.', 'Logistik hautnah erleben.')}
          </h1>
          <p>
            {t(
              'From pickup to delivery, explore how a dispatch team keeps shipments moving.',
              'Begleiten Sie eine Sendung von der Abholung bis zur Zustellung und lernen Sie die Disposition kennen.',
            )}
          </p>
          <div className="demo-benefits">
            <span>
              <LockOpen size={18} />
              {t('No sign-up or password', 'Ohne Anmeldung')}
            </span>
            {minutes && (
              <span>
                <Clock3 size={18} />
                {t(`Up to ${minutes} minutes`, `Bis zu ${minutes} Minuten`)}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="demo-content">
        {session.demoExpired && (
          <p role="status" className="demo-ended">
            {t(
              'Your temporary demo session has ended. Local edits were discarded to protect your privacy. Start a new session to continue.',
              'Ihre Demo ist beendet. Zum Schutz Ihrer Daten wurden lokale Änderungen verworfen. Starten Sie eine neue Sitzung, um fortzufahren.',
            )}
          </p>
        )}
        {availability.isPending && (
          <div className="panel mb-5">
            <Skeleton rows={2} />
          </div>
        )}
        {availability.isError && (
          <ErrorNotice
            error={availability.error}
            retry={() => void availability.refetch()}
          />
        )}
        {start.isError && <ErrorNotice error={start.error} />}
        <div className="demo-choices">
          {options.map(
            ({ mode, heading, title, icon: Icon, description, count }) => {
              const viewer = mode === 'Viewer'
              const seats = viewer
                ? t(
                    count === 1 ? 'read-only place' : 'read-only places',
                    count === 1 ? 'Platz' : 'Plätze',
                  )
                : t(
                    count === 1
                      ? 'interactive sandbox'
                      : 'interactive sandboxes',
                    count === 1 ? 'Arbeitsbereich' : 'Arbeitsbereiche',
                  )
              return (
                <section
                  key={mode}
                  className={`demo-choice ${viewer ? '' : 'interactive'}`}
                >
                  <div className="choice-heading">
                    <span className="choice-icon">
                      <Icon size={28} />
                    </span>
                    <span
                      className={`choice-availability ${count === 0 ? 'full' : ''}`}
                      role="status"
                    >
                      {count === undefined
                        ? t(
                            'Checking availability…',
                            'Verfügbarkeit wird geprüft…',
                          )
                        : `${count} ${seats} ${t('available', 'verfügbar')}`}
                    </span>
                  </div>
                  <h2>{heading}</h2>
                  <p>{description}</p>
                  <Button
                    variant={viewer ? 'outline' : 'default'}
                    disabled={
                      !availability.data ||
                      count === 0 ||
                      start.isPending ||
                      !session.ready
                    }
                    onClick={() => start.mutate(mode)}
                  >
                    {start.isPending && start.variables === mode
                      ? t('Preparing your workspace…', 'Demo wird vorbereitet…')
                      : title}
                    <ArrowRight size={19} />
                  </Button>
                </section>
              )
            },
          )}
        </div>
        <div className="demo-notes">
          <ShieldCheck size={23} />
          <div>
            <strong>
              {t('Fictional data only', 'Nur fiktive Daten verwenden')}
            </strong>
            <p>
              {t(
                'Each interactive session is private. Changes are discarded before the next visit. Admin access is disabled. Cloud AI requires approval and is subject to daily limits.',
                'Ihre interaktive Demo ist privat und wird vor der nächsten Nutzung zurückgesetzt. Der Admin-Zugang ist gesperrt. Für die Cloud-KI gelten eine separate Freigabe und ein Tageslimit.',
              )}
            </p>
          </div>
          <Button
            variant="outline"
            disabled={availability.isFetching || start.isPending}
            onClick={() => void availability.refetch()}
          >
            <RefreshCw
              size={17}
              className={availability.isFetching ? 'animate-spin' : ''}
            />
            {t('Refresh availability', 'Verfügbarkeit prüfen')}
          </Button>
        </div>
        <footer className="workspace-footer">
          <span>FleetFlow · C# / ASP.NET Core · React · PostgreSQL</span>
          <span>
            {t(
              'Free hosting may pause between visits.',
              'Das kostenlose Hosting kann zwischen Besuchen pausieren.',
            )}
          </span>
        </footer>
      </div>
    </main>
  )
}
