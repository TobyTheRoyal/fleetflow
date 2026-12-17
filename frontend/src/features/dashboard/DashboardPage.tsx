import { useCanManage } from '@/features/auth/context'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  CalendarDays,
  Package,
  Plus,
  Truck,
  AlertTriangle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { ShipmentFlow } from './ShipmentFlow'
import { EmptyState, ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { ShipmentTable } from '@/features/shipments/ShipmentTable'
import { request } from '@/lib/api'
import { dashboardSchema, shipmentSchema, pageSchema } from '@/types/api'
import { formatDate, number } from '@/lib/dates'
export function DashboardPage() {
  const { t } = useI18n()
  const canManage = useCanManage()
  const query = useQuery({
    queryKey: ['dashboard'],
    queryFn: ({ signal }) =>
      request('/api/v1/dashboard/summary', dashboardSchema, { signal }),
  })
  const urgent = useQuery({
    queryKey: ['shipments', 'urgent'],
    queryFn: ({ signal }) =>
      request(
        '/api/v1/shipments?deadline=Overdue&pageSize=3',
        pageSchema(shipmentSchema),
        { signal },
      ),
  })
  const data = query.data
  const metrics = data
    ? [
        {
          label: t('Total shipments', 'Sendungen gesamt'),
          count: data.totalNonCancelledShipments,
          note: t('Excluding cancellations', 'Ohne Stornierungen'),
          icon: Package,
          to: '/shipments',
          tone: 'blue',
        },
        {
          label: t('In transit', 'Unterwegs'),
          count: data.inTransitShipments,
          note: t('Currently on the road', 'Im Transport'),
          icon: Truck,
          to: '/shipments?status=InTransit',
          tone: 'teal',
        },
        {
          label: t('Overdue', 'Überfällig'),
          count: data.overdueShipments,
          note: t('Past the delivery deadline', 'Lieferfrist überschritten'),
          icon: AlertTriangle,
          to: '/shipments?deadline=Overdue',
          tone: 'amber',
        },
        {
          label: t('Due within 24 hours', 'Binnen 24 Std. fällig'),
          count: data.dueSoonShipments,
          note: t('Upcoming delivery deadlines', 'Anstehende Lieferfristen'),
          icon: Clock3,
          to: '/shipments?deadline=DueSoon',
          tone: 'violet',
        },
      ]
    : []
  return (
    <>
      <header className="dashboard-hero">
        <div className="dashboard-copy">
          <h1>{t('Operations overview', 'Betriebsübersicht')}</h1>
          {data && (
            <p>
              <CalendarDays size={17} />
              {query.isFetching
                ? t('Refreshing operations…', 'Daten werden aktualisiert…')
                : t('As of', 'Stand')}{' '}
              {formatDate(data.asOfUtc)} · {t('Vienna time', 'Wiener Zeit')}
            </p>
          )}
          {canManage && (
            <Button asChild>
              <Link to="/shipments/new">
                <Plus size={19} />
                {t('New shipment', 'Neue Sendung')}
              </Link>
            </Button>
          )}
        </div>
      </header>
      {query.isError && (
        <ErrorNotice error={query.error} retry={() => void query.refetch()} />
      )}
      {!data && query.isPending ? (
        <div className="panel">
          <Skeleton rows={6} />
        </div>
      ) : (
        data && (
          <>
            <div className="kpi-grid">
              {metrics.map(({ label, count, note, icon: Icon, to, tone }) => (
                <Link key={to} to={to} className={`kpi-card kpi-${tone}`}>
                  <div className="kpi-title">
                    <span className="kpi-icon">
                      <Icon size={21} />
                    </span>
                    <p className="kpi-label">{label}</p>
                    <ArrowUpRight size={17} />
                  </div>
                  <p className="kpi-number">{number.format(count)}</p>
                  <p className="kpi-note">{note}</p>
                </Link>
              ))}
            </div>
            <div className="dashboard-secondary">
              <ShipmentFlow data={data} />
              <section className="panel attention-panel">
                <div className="panel-heading">
                  <div>
                    <h2 className="flex items-center gap-2">
                      <AlertTriangle size={17} className="text-orange-700" />
                      {t('Needs attention', 'Handlungsbedarf')}
                    </h2>
                    <p>
                      {t(
                        'Overdue deliveries that need a closer look',
                        'Überfällige Lieferungen prüfen',
                      )}
                    </p>
                  </div>
                  <Link
                    className="text-button"
                    to="/shipments?deadline=Overdue"
                  >
                    {t('View all', 'Alle anzeigen')}
                    <ArrowRight size={14} />
                  </Link>
                </div>
                {urgent.isError ? (
                  <div className="p-5">
                    <ErrorNotice
                      error={urgent.error}
                      retry={() => void urgent.refetch()}
                    />
                  </div>
                ) : urgent.isPending ? (
                  <Skeleton rows={2} />
                ) : urgent.data.items.length === 0 ? (
                  <div className="attention-empty">
                    <CheckCircle2 size={19} />
                    <p>
                      {t(
                        'No overdue deliveries. You’re up to date.',
                        'Keine überfälligen Lieferungen.',
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="attention-list">
                    {urgent.data.items.map((s) => (
                      <Link key={s.id} to={`/shipments/${s.id}`}>
                        <span className="attention-mark">
                          <Clock3 size={18} />
                        </span>
                        <div>
                          <strong>{s.shipmentNumber}</strong>
                          <span>
                            {s.origin.city} → {s.destination.city}
                          </span>
                        </div>
                        <span className="attention-deadline">
                          {formatDate(s.deliveryDeadlineUtc)}
                          <ArrowUpRight size={14} />
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>{t('Recent shipments', 'Letzte Sendungen')}</h2>
                  <p>
                    {t(
                      'Your most recently created shipments',
                      'Zuletzt erstellte Sendungen',
                    )}
                  </p>
                </div>
                <Link className="text-button" to="/shipments">
                  {t('All shipments', 'Alle Sendungen')}
                  <ArrowRight size={15} />
                </Link>
              </div>
              {data.recentShipments.length > 0 ? (
                <ShipmentTable
                  shipments={data.recentShipments}
                  compact
                  asOf={data.asOfUtc}
                />
              ) : (
                <EmptyState
                  title={t('Your operation starts here', 'Ihre erste Sendung')}
                  description={t(
                    'Create your first shipment to see its progress and delivery priorities.',
                    'Erstellen Sie eine Sendung, um den Fortschritt und die nächsten Liefertermine zu sehen.',
                  )}
                  action={
                    canManage && (
                      <Button asChild>
                        <Link to="/shipments/new">
                          {t('Create shipment', 'Sendung erstellen')}
                        </Link>
                      </Button>
                    )
                  }
                />
              )}
            </section>
          </>
        )
      )}
    </>
  )
}
