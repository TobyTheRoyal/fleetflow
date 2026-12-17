import { Link } from 'react-router-dom'
import { ArrowUpRight, Lightbulb } from 'lucide-react'
import { formatDate, TIME_ZONE } from '@/lib/dates'
import { useI18n } from '@/lib/i18n'
import { useStatusLabels } from '@/lib/status'
import type { Finding } from './contracts'
import { germanStatement } from './messages'

const typeLabel: Record<Finding['type'], [string, string]> = {
  Overdue: ['Delivery overdue', 'Lieferung überfällig'],
  InTransitOverdue: [
    'In transit past deadline',
    'Trotz abgelaufener Frist unterwegs',
  ],
  DueSoon: [
    'Delivery due within 24 hours',
    'Lieferung innerhalb von 24 Stunden fällig',
  ],
  PickupWindowOpen: ['Pickup window started', 'Abholfenster hat begonnen'],
  UnassignedDraft: ['Assignment needed', 'Zuweisung fehlt'],
  AssignmentRequiresReview: ['Review resource eligibility', 'Zuweisung prüfen'],
}
const severityLabel: Record<Finding['severity'], string> = {
  Critical: 'Kritisch',
  High: 'Hoch',
  Medium: 'Mittel',
  Low: 'Niedrig',
}
export function SeverityBadge({ severity }: { severity: Finding['severity'] }) {
  const { t } = useI18n()
  const tone =
    severity === 'Critical'
      ? 'bg-rose-50 text-rose-800 border-rose-200'
      : severity === 'High'
        ? 'bg-amber-50 text-amber-900 border-amber-200'
        : severity === 'Medium'
          ? 'bg-blue-50 text-blue-800 border-blue-200'
          : 'bg-slate-50 text-slate-700 border-slate-200'
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${tone}`}
    >
      {t(severity, severityLabel[severity])}
    </span>
  )
}
export function FindingCard({ finding }: { finding: Finding }) {
  const { t } = useI18n()
  const statusLabel = useStatusLabels()
  const evidence = finding.evidence
  const assignment = (assigned: boolean, eligible: boolean) =>
    assigned
      ? eligible
        ? t('eligible', 'geeignet')
        : t('review required', 'Prüfung erforderlich')
      : t('not assigned', 'nicht zugewiesen')
  return (
    <article className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SeverityBadge severity={finding.severity} />
          <h3 className="text-lg font-semibold text-slate-900">
            {t(...typeLabel[finding.type])}
          </h3>
        </div>
        <Link
          className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
          to={`/shipments/${finding.shipmentId}`}
          aria-label={`${finding.shipmentNumber} ${t('shipment details', 'Sendungsdetails')}`}
        >
          {finding.shipmentNumber}
          <ArrowUpRight size={17} />
        </Link>
      </div>
      <p className="mt-3 leading-6 text-slate-700">
        {t(finding.explanation, germanStatement(finding.explanation))}
      </p>
      <div className="mt-3 flex gap-2 leading-6 text-slate-700">
        <Lightbulb size={18} className="mt-1 shrink-0 text-teal-700" />
        <p>
          <strong className="block font-semibold text-teal-800">
            {t('Suggested next step:', 'Empfehlung')}
          </strong>{' '}
          {t(
            finding.recommendedAction,
            germanStatement(finding.recommendedAction),
          )}
        </p>
      </div>
      <details className="mt-4 rounded-xl bg-slate-50 text-slate-700">
        <summary className="cursor-pointer rounded-xl px-4 py-3 font-medium hover:bg-slate-100">
          {t('Supporting evidence', 'Datengrundlage')}
        </summary>
        <dl className="grid gap-4 px-4 pt-1 sm:grid-cols-2">
          <div>
            <dt className="mb-1 text-sm text-slate-600">
              {t('Recorded status', 'Erfasster Status')}
            </dt>
            <dd>
              {statusLabel[evidence.status]} · Version {evidence.version}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-sm text-slate-600">
              {t('Delivery deadline', 'Lieferfrist')}
            </dt>
            <dd>{formatDate(evidence.deadlineUtc)}</dd>
          </div>
          <div>
            <dt className="mb-1 text-sm text-slate-600">
              {t('Pickup window starts', 'Beginn des Abholfensters')}
            </dt>
            <dd>{formatDate(evidence.pickupUtc)}</dd>
          </div>
          <div>
            <dt className="mb-1 text-sm text-slate-600">
              {t('Selected resources', 'Zuweisung')}
            </dt>
            <dd>
              {t('Driver', 'Fahrer')} ·{' '}
              {assignment(evidence.driverAssigned, evidence.driverEligible)}
            </dd>
            <dd>
              {t('Vehicle', 'Fahrzeug')} ·{' '}
              {assignment(evidence.vehicleAssigned, evidence.vehicleEligible)}
            </dd>
          </div>
        </dl>
        <p className="p-4 text-sm leading-6 text-slate-600">
          {t('Verified at', 'Geprüft am')} {formatDate(finding.timestampUtc)} ·{' '}
          {TIME_ZONE}.{' '}
          {t(
            'No GPS, traffic, weather or delay-cause data is available.',
            'Es liegen keine Daten zu GPS-Position, Verkehr, Wetter oder Verzögerungsursachen vor.',
          )}
        </p>
      </details>
    </article>
  )
}
