import { useShipmentActions, type TransitionTarget } from './useShipmentActions'
import { useI18n } from '@/lib/i18n'
import { useCanManage } from '@/features/auth/context'
import { ShipmentTimeline } from './ShipmentTimeline'
import { useStatusLabels } from '@/lib/status'
import { useState, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Pencil,
  Truck,
  CheckCircle2,
  MapPin,
  UserRound,
  Package,
  CalendarDays,
  Plus,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDate, kilograms, number, TIME_ZONE } from '@/lib/dates'
import { request } from '@/lib/api'
import { shipmentSchema } from '@/types/api'
import type { Shipment, ShipmentStatus } from '@/types/api'
import { AssignmentDialog, StatusDialog } from './ShipmentActions'
const next: Partial<Record<ShipmentStatus, TransitionTarget>> = {
  Draft: 'Planned',
  Planned: 'InTransit',
  InTransit: 'Delivered',
}
export function ShipmentDetailPage() {
  const { t } = useI18n()
  const statusLabel = useStatusLabels()
  const actions = useShipmentActions()
  const canManage = useCanManage()
  const { id } = useParams()
  const query = useQuery({
    queryKey: ['shipments', id],
    queryFn: ({ signal }) =>
      request(`/api/v1/shipments/${id}`, shipmentSchema, { signal }),
  })
  const trigger = useRef<HTMLElement | null>(null)
  const [dialog, setDialog] = useState<{
    type: 'assign' | 'status'
    shipment: Shipment
    target?: TransitionTarget
  } | null>(null)
  const shipment = query.data
  if (!shipment && query.isPending) return <Skeleton rows={8} />
  if (!shipment)
    return (
      <ErrorNotice error={query.error} retry={() => void query.refetch()} />
    )
  const editable = canManage && ['Draft', 'Planned'].includes(shipment.status)
  const action = next[shipment.status]
  const needsAssignment =
    shipment.status === 'Draft' &&
    (!shipment.assignedDriverId || !shipment.assignedVehicleId)
  return (
    <>
      <div className="flex flex-wrap justify-between gap-x-4">
        <Link className="back-link" to="/shipments">
          <ArrowLeft size={15} />
          {t('Back to shipments', 'Zurück zu den Sendungen')}
        </Link>
        <Link className="back-link" to={`/insights?shipmentId=${id}`}>
          {t(
            'Operational insights for this shipment',
            'Analyse dieser Sendung',
          )}
          <ArrowRight size={15} />
        </Link>
      </div>
      <div className="detail-header">
        <div>
          <p className="eyebrow">{t('SHIPMENT DETAILS', 'SENDUNGSDETAILS')}</p>
          <div className="flex flex-wrap items-center gap-4">
            <h1>{shipment.shipmentNumber}</h1>
            <StatusBadge status={shipment.status} />
          </div>
          <p className="page-description">
            {shipment.customerName ?? t('Customer', 'Kunde')} ·{' '}
            {t('Created', 'Erstellt am')} {formatDate(shipment.createdAtUtc)}
          </p>
        </div>
        <div className="detail-actions">
          {editable && (
            <Button variant="outline" asChild>
              <Link to={`/shipments/${id}/edit`}>
                <Pencil size={15} />
                {t('Edit shipment', 'Sendung bearbeiten')}
              </Link>
            </Button>
          )}
          {canManage && action && (
            <Button
              onClick={(event) => {
                trigger.current = event.currentTarget
                setDialog(
                  needsAssignment
                    ? { type: 'assign', shipment }
                    : { type: 'status', shipment, target: action },
                )
              }}
            >
              {action === 'Delivered' ? (
                <CheckCircle2 size={16} />
              ) : (
                <Truck size={16} />
              )}
              {needsAssignment
                ? t('Assign driver & vehicle', 'Fahrer und Fahrzeug zuweisen')
                : actions[action]}
            </Button>
          )}
        </div>
      </div>
      {query.isError && (
        <ErrorNotice error={query.error} retry={() => void query.refetch()} />
      )}
      <div
        className="workflow-strip"
        aria-label={t('Shipment progress', 'Sendungsfortschritt')}
      >
        {(['Draft', 'Planned', 'InTransit', 'Delivered'] as const).map(
          (stage, index) => (
            <div
              key={stage}
              className={`workflow-step ${['Draft', 'Planned', 'InTransit', 'Delivered'].indexOf(shipment.status) >= index ? 'complete' : ''}`}
            >
              <span>
                {['Draft', 'Planned', 'InTransit', 'Delivered'].indexOf(
                  shipment.status,
                ) > index ? (
                  <CheckCircle2 size={16} />
                ) : (
                  index + 1
                )}
              </span>
              <strong>{statusLabel[stage]}</strong>
              {index < 3 && <ArrowRight size={15} />}
            </div>
          ),
        )}
        {shipment.status === 'Cancelled' && (
          <span className="cancelled-progress">
            {t('Shipment cancelled', 'Sendung storniert')}
          </span>
        )}
      </div>
      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t('Route & schedule', 'Route und Zeitplan')}</h2>
                <p>
                  {t('Pickup and delivery details', 'Abholung und Zustellung')}{' '}
                  · {TIME_ZONE}
                </p>
              </div>
              <MapPin size={20} className="text-slate-400" />
            </div>
            <div className="route-detail">
              {(['origin', 'destination'] as const).map((side) => (
                <div key={side} className="route-stop">
                  <span className={`route-stop-dot ${side}`} />
                  <div>
                    <p className="eyebrow">
                      {side === 'origin'
                        ? t('PICKUP', 'ABHOLUNG')
                        : t('DELIVERY', 'ZUSTELLUNG')}
                    </p>
                    <h3>
                      {shipment[side].city}, {shipment[side].countryCode}
                    </h3>
                    <p>
                      {shipment[side].street}
                      <br />
                      {shipment[side].postcode} {shipment[side].city}
                    </p>
                    <div className="schedule-label">
                      <CalendarDays size={14} />
                      <span>
                        {side === 'origin'
                          ? t('Scheduled pickup', 'Geplante Abholung')
                          : t('Delivery deadline', 'Lieferfrist')}
                        <strong>
                          {formatDate(
                            side === 'origin'
                              ? shipment.pickupWindowStartUtc
                              : shipment.deliveryDeadlineUtc,
                          )}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {(shipment.actualPickupAtUtc || shipment.actualDeliveredAtUtc) && (
              <div className="actual-times">
                <div>
                  <span>{t('Actual pickup', 'Tatsächliche Abholung')}</span>
                  <strong>{formatDate(shipment.actualPickupAtUtc)}</strong>
                </div>
                <div>
                  <span>{t('Actual delivery', 'Tatsächliche Zustellung')}</span>
                  <strong>{formatDate(shipment.actualDeliveredAtUtc)}</strong>
                </div>
              </div>
            )}
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t('Cargo details', 'Ladung')}</h2>
                <p>
                  {t(
                    'Load information and handling notes',
                    'Angaben zur Fracht und Hinweise zur Handhabung',
                  )}
                </p>
              </div>
              <Package size={20} className="text-slate-400" />
            </div>
            <div className="cargo-summary">
              <div>
                <span>{t('Total weight', 'Gesamtgewicht')}</span>
                <strong>{kilograms(shipment.weightKg)}</strong>
              </div>
              <div>
                <span>{t('Pallet count', 'Palettenanzahl')}</span>
                <strong>{number.format(shipment.palletCount)}</strong>
              </div>
            </div>
            <p className="cargo-description">
              {shipment.cargoDescription ||
                t(
                  'No additional cargo description.',
                  'Keine weitere Beschreibung der Ladung vorhanden.',
                )}
            </p>
          </section>
          <ShipmentTimeline id={shipment.id} />
        </div>
        <aside className="detail-aside">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{t('Dispatch assignment', 'Zuweisung')}</h2>
                <p>
                  {t(
                    'Driver and vehicle for this transport',
                    'Fahrer und Fahrzeug für diesen Transport',
                  )}
                </p>
              </div>
            </div>
            <div className="assignment-summary">
              <div className="assignment-item">
                <span className="assignment-icon">
                  <UserRound size={19} />
                </span>
                <div>
                  <span>{t('Driver', 'Fahrer')}</span>
                  <strong>
                    {shipment.assignedDriverName ??
                      t('Not assigned', 'Nicht zugewiesen')}
                  </strong>
                </div>
              </div>
              <div className="assignment-item">
                <span className="assignment-icon">
                  <Truck size={19} />
                </span>
                <div>
                  <span>{t('Vehicle', 'Fahrzeug')}</span>
                  <strong>
                    {shipment.assignedVehiclePlateNumber ??
                      t('Not assigned', 'Nicht zugewiesen')}
                  </strong>
                </div>
              </div>
              {editable && !needsAssignment && (
                <Button
                  variant="outline"
                  className="w-full mt-5"
                  onClick={(event) => {
                    trigger.current = event.currentTarget
                    setDialog({ type: 'assign', shipment })
                  }}
                >
                  <Plus size={15} />
                  {t('Change assignment', 'Zuweisung ändern')}
                </Button>
              )}
              {editable &&
                shipment.status === 'Draft' &&
                !shipment.assignedDriverId && (
                  <p className="field-hint mt-3">
                    {t(
                      'Assign a driver and vehicle before planning.',
                      'Weisen Sie vor der Planung einen Fahrer und ein Fahrzeug zu.',
                    )}
                  </p>
                )}
            </div>
          </section>
          <section className="panel p-5">
            <p className="eyebrow">{t('CUSTOMER', 'KUNDE')}</p>
            <h2 className="mt-3 font-semibold">
              {shipment.customerName ??
                t('Selected customer', 'Ausgewählter Kunde')}
            </h2>
            <Link to="/customers" className="text-button mt-4">
              {t('Customer directory', 'Kundenverzeichnis')}
              <ArrowRight size={14} />
            </Link>
          </section>
          <section className="panel p-5">
            <p className="eyebrow">{t('RECORD DETAILS', 'DATENSATZ')}</p>
            <div className="record-meta">
              <span>
                Version<strong>{shipment.version}</strong>
              </span>
              <span>
                {t('Last updated', 'Zuletzt aktualisiert')}
                <strong>{formatDate(shipment.updatedAtUtc)}</strong>
              </span>
            </div>
            <p className="field-hint">
              {t(
                'Version checks protect changes made by other operators.',
                'Die Versionsprüfung schützt Änderungen anderer Teammitglieder vor dem Überschreiben.',
              )}
            </p>
            {editable && (
              <button
                className="text-button text-red-700 mt-5"
                onClick={(event) => {
                  trigger.current = event.currentTarget
                  setDialog({ type: 'status', shipment, target: 'Cancelled' })
                }}
              >
                <X size={14} />
                {actions.Cancelled}
              </button>
            )}
          </section>
        </aside>
      </div>
      {dialog?.type === 'assign' && (
        <AssignmentDialog
          returnFocusTo={trigger}
          shipment={dialog.shipment}
          close={() => setDialog(null)}
        />
      )}
      {dialog?.type === 'status' && dialog.target && (
        <StatusDialog
          returnFocusTo={trigger}
          shipment={dialog.shipment}
          target={dialog.target}
          close={() => setDialog(null)}
        />
      )}
    </>
  )
}
