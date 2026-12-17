import { errorMessage } from '@/lib/messages'
import { useShipmentActions, type TransitionTarget } from './useShipmentActions'
import { useStatusLabels } from '@/lib/status'
import { useI18n } from '@/lib/i18n'
import { useState, type RefObject } from 'react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/shared/Field'
import { ErrorNotice, StaleNotice } from '@/components/shared/Feedback'
import { ApiError } from '@/lib/api'
import { useShipmentWrite } from '@/lib/queries'
import type { Shipment } from '@/types/api'
export function StatusDialog({
  shipment,
  target,
  close,
  returnFocusTo,
}: {
  shipment: Shipment
  target: TransitionTarget
  close: () => void
  returnFocusTo?: RefObject<HTMLElement | null>
}) {
  const { t, language } = useI18n()
  const statusLabel = useStatusLabels()
  const mutation = useShipmentWrite(shipment.id)
  const client = useQueryClient()
  const [reason, setReason] = useState('')
  const [failure, setFailure] = useState<unknown>(null)
  const [refreshing, setRefreshing] = useState(false)
  const stale = failure instanceof ApiError && failure.code === 'stale_version'
  const label = useShipmentActions()[target]
  const reload = async () => {
    setRefreshing(true)
    try {
      await client.invalidateQueries(
        { queryKey: ['shipments', shipment.id] },
        { throwOnError: true },
      )
      close()
    } catch (error) {
      toast.error(errorMessage(error, language))
    } finally {
      setRefreshing(false)
    }
  }
  return (
    <Dialog
      open
      returnFocusTo={returnFocusTo}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={label}
      description={`${shipment.shipmentNumber} · ${t('current version', 'aktuelle Version')} ${shipment.version}`}
      busy={mutation.isPending}
    >
      <form
        className="dialog-body space-y-5"
        onSubmit={async (event) => {
          event.preventDefault()
          if (mutation.isPending || stale) return
          setFailure(null)
          try {
            await mutation.mutateAsync({
              action: 'status',
              body: {
                version: shipment.version,
                status: target,
                reason: reason.trim() || null,
              },
            })
            toast.success(
              target === 'Cancelled'
                ? t('Shipment cancelled', 'Sendung storniert')
                : t(
                    `Shipment is now ${statusLabel[target].toLowerCase()}`,
                    `Sendungsstatus geändert auf „${statusLabel[target]}“`,
                  ),
            )
            close()
          } catch (error) {
            setFailure(error)
          }
        }}
      >
        {stale ? (
          <StaleNotice onReload={() => void reload()} busy={refreshing} />
        ) : failure ? (
          <ErrorNotice error={failure} />
        ) : null}
        <p className="text-sm leading-6 text-slate-600">
          {target === 'Cancelled'
            ? t(
                'This closes the shipment and releases its reservation. Cancellation is final and cannot be undone.',
                'Die Sendung wird geschlossen und die Reservierung freigegeben. Die Stornierung kann nicht rückgängig gemacht werden.',
              )
            : target === 'Delivered'
              ? t(
                  'Confirm that this shipment has been delivered. The delivery time will be recorded and the shipment will be closed.',
                  'Bestätigen Sie die Zustellung. Die aktuelle Uhrzeit wird als Zustellzeit erfasst und die Sendung abgeschlossen.',
                )
              : target === 'InTransit'
                ? t(
                    'Confirm pickup and departure. The actual pickup time will be recorded. Assignment and shipment details will then be locked.',
                    'Bestätigen Sie Abholung und Abfahrt. FleetFlow erfasst die Abholzeit. Danach können Sie die Zuweisung und die Sendungsdetails nicht mehr ändern.',
                  )
                : t(
                    'The driver and vehicle will be checked again before this transport is planned.',
                    'Vor der Planung prüft FleetFlow noch einmal, ob Fahrer und Fahrzeug verfügbar und geeignet sind.',
                  )}
        </p>
        <Field
          label={t('Reason (optional)', 'Begründung (optional)')}
          hint={t(
            'Recorded in the shipment timeline · maximum 1,000 characters.',
            'Erscheint im Sendungsverlauf · höchstens 1.000 Zeichen.',
          )}
        >
          <textarea
            className="control textarea"
            rows={3}
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <div className="dialog-actions">
          <Button
            variant="outline"
            onClick={close}
            disabled={mutation.isPending}
          >
            {t('Go back', 'Zurück')}
          </Button>
          <Button
            variant={target === 'Cancelled' ? 'danger' : 'default'}
            type="submit"
            disabled={mutation.isPending || stale || refreshing}
          >
            {mutation.isPending ? t('Saving…', 'Wird gespeichert…') : label}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
