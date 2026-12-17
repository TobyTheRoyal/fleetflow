import { useI18n } from '@/lib/i18n'
import './shipment-table.css'
import { Link } from 'react-router-dom'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import type { Shipment } from '@/types/api'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDate, isOverdue, kilograms, number } from '@/lib/dates'
export function ShipmentTable({
  shipments,
  compact = false,
  asOf,
}: {
  shipments: Shipment[]
  compact?: boolean
  asOf?: string
}) {
  const { t } = useI18n()
  const deliveryLabel = t('Delivery deadline', 'Lieferfrist')
  const assignmentLabel = t('Assignment', 'Zuweisung')
  return (
    <div
      className="table-scroll shipment-list"
      tabIndex={0}
      role="region"
      aria-label={t('Shipments table', 'Sendungstabelle')}
    >
      <table
        role="table"
        className={`data-table shipment-table ${compact ? 'compact-table' : ''}`}
      >
        <caption className="sr-only">
          {t(
            'Shipments · times in Europe/Vienna',
            'Sendungen · Zeiten in Europe/Vienna',
          )}
        </caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">
              {t('Shipment', 'Sendung')}
            </th>
            <th role="columnheader" scope="col">
              {t('Customer', 'Kunde')}
            </th>
            <th role="columnheader" scope="col">
              Route
            </th>
            <th role="columnheader" scope="col">
              Status
            </th>
            <th role="columnheader" scope="col">
              {deliveryLabel}
            </th>
            {!compact && (
              <th role="columnheader" scope="col">
                {assignmentLabel}
              </th>
            )}
            <th role="columnheader" scope="col">
              <span className="sr-only">{t('Open', 'Öffnen')}</span>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {shipments.map((shipment) => {
            const overdue = isOverdue(
              shipment,
              asOf ? Date.parse(asOf) : undefined,
            )
            return (
              <tr role="row" key={shipment.id}>
                <td role="cell" className="shipment-reference-cell">
                  <Link
                    className="shipment-reference"
                    to={`/shipments/${shipment.id}`}
                  >
                    {shipment.shipmentNumber}
                  </Link>
                  <div className="cell-secondary">
                    {kilograms(shipment.weightKg)} ·{' '}
                    {number.format(shipment.palletCount)}{' '}
                    {shipment.palletCount === 1
                      ? t('pallet', 'Palette')
                      : t('pallets', 'Paletten')}
                  </div>
                </td>
                <td role="cell" className="shipment-customer-cell">
                  <span className="cell-primary">
                    {shipment.customerName ??
                      t(
                        'Customer details available in shipment',
                        'Kundendetails in der Sendung',
                      )}
                  </span>
                </td>
                <td role="cell" className="shipment-route-cell">
                  <div className="route-cell">
                    <span>
                      <span className="sr-only">{t('From', 'Von')} </span>
                      {shipment.origin.city}
                      <span className="cell-secondary">
                        {shipment.origin.countryCode}
                      </span>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                    <span>
                      <span className="sr-only">{t('To', 'Nach')} </span>
                      {shipment.destination.city}
                      <span className="cell-secondary">
                        {shipment.destination.countryCode}
                      </span>
                    </span>
                  </div>
                </td>
                <td role="cell" className="shipment-status-cell">
                  <StatusBadge status={shipment.status} />
                </td>
                <td role="cell" className="shipment-deadline-cell">
                  <span className="card-field" aria-hidden="true">
                    {deliveryLabel}
                  </span>
                  <span className={overdue ? 'text-amber-700 font-medium' : ''}>
                    {formatDate(shipment.deliveryDeadlineUtc)}
                  </span>
                  {!compact && (
                    <span className="cell-secondary">
                      {t('Pickup', 'Abholung')}:{' '}
                      {formatDate(shipment.pickupWindowStartUtc)}
                    </span>
                  )}
                  {overdue && (
                    <span className="cell-secondary shipment-overdue text-amber-700">
                      <AlertTriangle size={12} />
                      {t('Overdue', 'Überfällig')}
                    </span>
                  )}
                </td>
                {!compact && (
                  <td role="cell" className="shipment-assignment-cell">
                    <span className="card-field" aria-hidden="true">
                      {assignmentLabel}
                    </span>
                    {shipment.assignedDriverId ? (
                      <>
                        <span className="cell-primary">
                          {shipment.assignedDriverName ??
                            t('Assigned driver', 'Fahrer zugewiesen')}
                        </span>
                        <div className="cell-secondary">
                          {shipment.assignedVehiclePlateNumber ??
                            t('Assigned vehicle', 'Fahrzeug zugewiesen')}
                        </div>
                      </>
                    ) : (
                      <span className="unassigned-label">
                        {t('Unassigned', 'Nicht zugewiesen')}
                      </span>
                    )}
                  </td>
                )}
                <td role="cell" className="shipment-open-cell">
                  <Link
                    to={`/shipments/${shipment.id}`}
                    className="row-link"
                    aria-label={t(
                      `View shipment ${shipment.shipmentNumber}`,
                      `Sendung öffnen · ${shipment.shipmentNumber}`,
                    )}
                  >
                    <span className="card-action">
                      {t('View shipment', 'Sendung öffnen')}
                    </span>
                    <ArrowRight size={16} />
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
