import { errorMessage } from '@/lib/messages'
import { useI18n } from '@/lib/i18n'
import { useAvailabilityLabels } from '@/lib/status'
import { useState, type RefObject } from 'react'
import { useController, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/shared/Field'
import { ErrorNotice, StaleNotice } from '@/components/shared/Feedback'
import { ApiError } from '@/lib/api'
import {
  useDriverOptions,
  useShipmentWrite,
  useVehicleOptions,
} from '@/lib/queries'
import { kilograms } from '@/lib/dates'
import type { Shipment } from '@/types/api'
const assignment = z.object({
  driverId: z.uuid({ error: 'Select a driver.' }),
  vehicleId: z.uuid({ error: 'Select a vehicle.' }),
})
export function AssignmentDialog({
  shipment,
  close,
  returnFocusTo,
}: {
  shipment: Shipment
  close: () => void
  returnFocusTo?: RefObject<HTMLElement | null>
}) {
  const { t, language } = useI18n()
  const availability = useAvailabilityLabels()
  const drivers = useDriverOptions()
  const vehicles = useVehicleOptions()
  const mutation = useShipmentWrite(shipment.id)
  const client = useQueryClient()
  const [failure, setFailure] = useState<unknown>(null)
  const [refreshing, setRefreshing] = useState(false)
  const form = useForm<z.infer<typeof assignment>>({
    resolver: zodResolver(assignment),
    defaultValues: {
      driverId: shipment.assignedDriverId ?? '',
      vehicleId: shipment.assignedVehicleId ?? '',
    },
  })
  // Keep the visible selection when a temporary option is replaced by the
  // loaded record. A native uncontrolled select can fall back to the first row.
  const driverField = useController({ control: form.control, name: 'driverId' })
  const vehicleField = useController({
    control: form.control,
    name: 'vehicleId',
  })
  const driverOptions = drivers.data?.pages.flatMap((p) => p.items) ?? []
  const vehicleOptions = vehicles.data?.pages.flatMap((p) => p.items) ?? []
  const stale = failure instanceof ApiError && failure.code === 'stale_version'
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
  const submit = form.handleSubmit(async (values) => {
    if (mutation.isPending || stale) return
    setFailure(null)
    try {
      await mutation.mutateAsync({
        action: 'assign',
        body: { ...values, version: shipment.version },
      })
      toast.success(t('Assignment saved', 'Zuweisung gespeichert'))
      close()
    } catch (error) {
      setFailure(error)
    }
  })
  return (
    <Dialog
      open
      returnFocusTo={returnFocusTo}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={t('Assign driver & vehicle', 'Fahrer und Fahrzeug zuweisen')}
      description={`${shipment.shipmentNumber} · ${kilograms(shipment.weightKg)} · ${t('version', 'Version')} ${shipment.version}`}
      busy={mutation.isPending}
    >
      <form noValidate onSubmit={submit} className="dialog-body space-y-5">
        {stale ? (
          <StaleNotice onReload={() => void reload()} busy={refreshing} />
        ) : failure ? (
          <ErrorNotice error={failure} />
        ) : null}
        <Field
          label={t('Driver', 'Fahrer')}
          error={form.formState.errors.driverId?.message}
        >
          <select className="control" {...driverField.field}>
            <option value="">
              {drivers.isPending
                ? t('Loading drivers…', 'Fahrer werden geladen…')
                : t('Select a driver', 'Fahrer auswählen')}
            </option>
            {shipment.assignedDriverId &&
              !driverOptions.some(
                (d) => d.id === shipment.assignedDriverId,
              ) && (
                <option value={shipment.assignedDriverId}>
                  {shipment.assignedDriverName ??
                    t('Current driver', 'Bisheriger Fahrer')}{' '}
                  {t('(current)', '(aktuell)')}
                </option>
              )}
            {driverOptions.map((driver) => (
              <option
                value={driver.id}
                key={driver.id}
                disabled={!driver.active}
              >
                {driver.firstName} {driver.lastName} · {driver.employeeNumber}
                {!driver.active ? ` · ${availability.Inactive}` : ''}
              </option>
            ))}
          </select>
        </Field>
        {drivers.hasNextPage && (
          <button
            type="button"
            className="text-button"
            disabled={drivers.isFetchingNextPage}
            onClick={() => void drivers.fetchNextPage()}
          >
            {t('Load more drivers', 'Weitere Fahrer laden')}
          </button>
        )}
        {drivers.isError && (
          <ErrorNotice
            error={drivers.error}
            retry={() => void drivers.refetch()}
          />
        )}
        <Field
          label={t('Vehicle', 'Fahrzeug')}
          error={form.formState.errors.vehicleId?.message}
        >
          <select className="control" {...vehicleField.field}>
            <option value="">
              {vehicles.isPending
                ? t('Loading vehicles…', 'Fahrzeuge werden geladen…')
                : t('Select a vehicle', 'Fahrzeug auswählen')}
            </option>
            {shipment.assignedVehicleId &&
              !vehicleOptions.some(
                (v) => v.id === shipment.assignedVehicleId,
              ) && (
                <option value={shipment.assignedVehicleId}>
                  {shipment.assignedVehiclePlateNumber ??
                    t('Current vehicle', 'Bisheriges Fahrzeug')}{' '}
                  {t('(current)', '(aktuell)')}
                </option>
              )}
            {vehicleOptions.map((vehicle) => (
              <option
                value={vehicle.id}
                key={vehicle.id}
                disabled={
                  vehicle.status !== 'Available' ||
                  vehicle.maxPayloadKg < shipment.weightKg
                }
              >
                {vehicle.plateNumber} · {kilograms(vehicle.maxPayloadKg)} ·{' '}
                {availability[vehicle.status]}
                {vehicle.maxPayloadKg < shipment.weightKg
                  ? t(' · Insufficient payload', ' · Nutzlast zu gering')
                  : ''}
              </option>
            ))}
          </select>
        </Field>
        {vehicles.hasNextPage && (
          <button
            type="button"
            className="text-button"
            disabled={vehicles.isFetchingNextPage}
            onClick={() => void vehicles.fetchNextPage()}
          >
            {t('Load more vehicles', 'Weitere Fahrzeuge laden')}
          </button>
        )}
        {vehicles.isError && (
          <ErrorNotice
            error={vehicles.error}
            retry={() => void vehicles.refetch()}
          />
        )}
        <div className="info-note">
          {t(
            'Only active drivers and available vehicles with enough payload can be selected. Scheduled reservations are checked by the server when you submit. Choose another resource if a conflict is reported.',
            'Nur aktive Fahrer und verfügbare Fahrzeuge mit ausreichender Nutzlast sind auswählbar. Beim Speichern prüft FleetFlow die Reservierungen. Wählen Sie bei einer Überschneidung einen anderen Fahrer oder ein anderes Fahrzeug.',
          )}
        </div>
        <div className="dialog-actions">
          <Button
            variant="outline"
            onClick={close}
            disabled={mutation.isPending}
          >
            {t('Cancel', 'Abbrechen')}
          </Button>
          <Button
            type="submit"
            disabled={
              mutation.isPending ||
              stale ||
              refreshing ||
              drivers.isPending ||
              vehicles.isPending
            }
          >
            {mutation.isPending
              ? t('Saving…', 'Wird gespeichert…')
              : t('Save assignment', 'Zuweisung speichern')}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
