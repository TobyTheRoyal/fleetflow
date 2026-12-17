import { Link } from 'react-router-dom'
import type { Dashboard } from '@/types/api'
import { number } from '@/lib/dates'
import { useI18n } from '@/lib/i18n'
import { useStatusLabels } from '@/lib/status'

export function ShipmentFlow({ data }: { data: Dashboard }) {
  const { t } = useI18n()
  const labels = useStatusLabels()
  const total = data.totalNonCancelledShipments
  const stages = [
    { status: 'Draft', count: data.draftShipments },
    { status: 'Planned', count: data.plannedShipments },
    { status: 'InTransit', count: data.inTransitShipments },
    { status: 'Delivered', count: data.deliveredShipments },
  ] as const
  return (
    <section className="panel flow-panel">
      <div className="panel-heading">
        <h2>{t('Shipment flow', 'Sendungsstatus')}</h2>
        <Link to="/shipments" className="text-button">
          {t('View shipments', 'Zu den Sendungen')}
        </Link>
      </div>
      <div className="flow-chart">
        <div className="chart-ring" aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none" strokeWidth="10">
            <circle cx="50" cy="50" r="44" stroke="#e6efef" />
            {total > 0 &&
              stages.map(({ status, count }, index) => {
                const before = stages
                  .slice(0, index)
                  .reduce((sum, stage) => sum + stage.count, 0)
                const portion = (count / total) * 100
                return (
                  count > 0 && (
                    <circle
                      key={status}
                      className={`chart-${status}`}
                      cx="50"
                      cy="50"
                      r="44"
                      stroke="currentColor"
                      pathLength="100"
                      strokeDasharray={`${portion} ${100 - portion}`}
                      strokeDashoffset={(-100 * before) / total}
                      transform="rotate(-90 50 50)"
                    />
                  )
                )
              })}
          </svg>
          <div>
            <strong>{number.format(total)}</strong>
            <span>{t('Total', 'Gesamt')}</span>
          </div>
        </div>
        <div className="flow-stages">
          {stages.map(({ status, count }) => (
            <Link key={status} to={`/shipments?status=${status}`}>
              <span className={`flow-stage-dot chart-${status}`} />
              {labels[status]}
              <strong>{number.format(count)}</strong>
            </Link>
          ))}
        </div>
      </div>
      <p className="panel-footnote">
        {t(
          'Delivered shipments are included in the total. Cancelled shipments are excluded.',
          'Zugestellte Sendungen zählen zur Gesamtzahl. Stornierte Sendungen sind ausgenommen.',
        )}
      </p>
    </section>
  )
}
