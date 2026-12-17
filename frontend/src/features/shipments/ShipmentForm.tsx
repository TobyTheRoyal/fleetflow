import { errorMessage } from '@/lib/messages'
import { useStatusLabels } from '@/lib/status'
import { useI18n } from '@/lib/i18n'
import { useState } from 'react'
import { useController, useForm } from 'react-hook-form'
import type { FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Check,
  LoaderCircle,
  MapPin,
  Package,
  CalendarDays,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Field, FormSection } from '@/components/shared/Field'
import { ErrorNotice, StaleNotice } from '@/components/shared/Feedback'
import { useCustomerOptions, useShipmentWrite } from '@/lib/queries'
import { ApiError, request } from '@/lib/api'
import { applyServerErrors } from '@/lib/form-errors'
import { TIME_ZONE, formatDate, kilograms } from '@/lib/dates'
import { shipmentSchema } from '@/types/api'
import type { Shipment } from '@/types/api'
import { defaults, payload, shipmentFormSchema } from './validation'
import type { ShipmentFormValues } from './validation'
export function ShipmentForm({ initial }: { initial?: Shipment }) {
  const { t, language } = useI18n()
  const statusLabel = useStatusLabels()
  const [baseline, setBaseline] = useState(initial)
  const [error, setError] = useState<unknown>(null)
  const [reloading, setReloading] = useState(false)
  const navigate = useNavigate()
  const client = useQueryClient()
  const mutation = useShipmentWrite(initial?.id)
  const customers = useCustomerOptions()
  const options = customers.data?.pages.flatMap((p) => p.items) ?? []
  const form = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentFormSchema(baseline)),
    defaultValues: defaults(baseline),
    mode: 'onBlur',
  })
  const {
    register,
    formState: { errors, isSubmitting },
  } = form
  const customerField = useController({
    control: form.control,
    name: 'customerId',
  })
  const planned = baseline?.status === 'Planned'
  const stale = error instanceof ApiError && error.code === 'stale_version'
  const busy = isSubmitting || mutation.isPending
  const reload = async () => {
    if (!baseline) return
    setReloading(true)
    try {
      const fresh = await client.fetchQuery({
        queryKey: ['shipments', baseline.id],
        queryFn: ({ signal }) =>
          request(`/api/v1/shipments/${baseline.id}`, shipmentSchema, {
            signal,
          }),
        staleTime: 0,
      })
      setBaseline(fresh)
      form.reset(defaults(fresh))
      setError(null)
    } catch (failure) {
      toast.error(errorMessage(failure, language))
    } finally {
      setReloading(false)
    }
  }
  const submit = form.handleSubmit(async (values) => {
    if (mutation.isPending || stale) return
    setError(null)
    try {
      const body = payload(values, baseline)
      const saved = baseline
        ? await mutation.mutateAsync({
            action: 'update',
            body: { ...body, version: baseline.version },
          })
        : await mutation.mutateAsync({ action: 'create', body })
      toast.success(
        baseline
          ? t('Shipment updated', 'Sendung aktualisiert')
          : t('Shipment created', 'Sendung erstellt'),
      )
      navigate(`/shipments/${saved.id}`)
    } catch (failure) {
      setError(failure)
      applyServerErrors(
        failure,
        form.setError,
        [
          'customerId',
          'weightKg',
          'palletCount',
          'pickup',
          'deadline',
          'origin.countryCode',
          'destination.countryCode',
          'origin.street',
          'destination.street',
          'origin.city',
          'destination.city',
          'origin.postcode',
          'destination.postcode',
          'cargoDescription',
        ],
        {
          invalid_weight: ['weightKg'],
          vehicle_overloaded: ['weightKg'],
          invalid_schedule: ['deadline'],
          invalid_timestamp: ['pickup', 'deadline'],
          invalid_pallet_count: ['palletCount'],
          invalid_country: ['origin.countryCode', 'destination.countryCode'],
        },
        { pickupWindowStartUtc: 'pickup', deliveryDeadlineUtc: 'deadline' },
      )
    }
  })
  const locked = baseline && !['Draft', 'Planned'].includes(baseline.status)
  return (
    <>
      <Link
        to={baseline ? `/shipments/${baseline.id}` : '/shipments'}
        className="back-link"
      >
        <ArrowLeft size={15} />
        {baseline
          ? t('Back to shipment', 'Zurück zur Sendung')
          : t('Back to shipments', 'Zurück zu den Sendungen')}
      </Link>
      <PageHeader
        eyebrow={t('TRANSPORT ORDER', 'TRANSPORTAUFTRAG')}
        title={
          baseline
            ? t(
                `Edit ${baseline.shipmentNumber}`,
                `${baseline.shipmentNumber} bearbeiten`,
              )
            : t('Create shipment', 'Sendung erstellen')
        }
        description={
          planned
            ? t(
                'Only the cargo description can change after planning.',
                'Bei einer geplanten Sendung können Sie nur die Beschreibung der Ladung ändern.',
              )
            : t(
                'Add the customer, route, cargo and schedule for your transport order.',
                'Geben Sie an, für wen, wohin und wann Sie die Ladung transportieren.',
              )
        }
      />
      {locked ? (
        <div className="panel p-6">
          <p>
            {t(
              `This shipment is ${statusLabel[baseline.status].toLowerCase()}. Its details can no longer be edited.`,
              `Die Sendung hat den Status „${statusLabel[baseline.status]}“ und kann nicht mehr geändert werden.`,
            )}
          </p>
          <Button className="mt-4" asChild>
            <Link to={`/shipments/${baseline.id}`}>
              {t('Return to shipment', 'Zur Sendung')}
            </Link>
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={submit}
          className="shipment-form form-layout"
        >
          <div className="form-main">
            {stale ? (
              <StaleNotice onReload={() => void reload()} busy={reloading} />
            ) : error ? (
              <ErrorNotice error={error} />
            ) : null}
            {planned ? (
              <section className="panel p-6">
                <h2 className="font-semibold">
                  {t('Planned shipment details', 'Geplante Sendung')}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {baseline.customerName ??
                    t('Selected customer', 'Ausgewählter Kunde')}{' '}
                  · {baseline.origin.city} → {baseline.destination.city} ·{' '}
                  {kilograms(baseline.weightKg)}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {formatDate(baseline.pickupWindowStartUtc)} →{' '}
                  {formatDate(baseline.deliveryDeadlineUtc)} ({TIME_ZONE})
                </p>
                <p className="mt-4 text-sm text-slate-600">
                  {t(
                    'Route, customer, cargo weight and schedule are locked after planning.',
                    'Route, Kunde, Gewicht und Zeitplan können nach der Planung nicht mehr geändert werden.',
                  )}
                </p>
              </section>
            ) : (
              <>
                <FormSection
                  title={t('Customer', 'Kunde')}
                  description={t(
                    'Choose the company requesting this transport.',
                    'Wählen Sie das Unternehmen aus, das den Transport beauftragt hat.',
                  )}
                >
                  <div className="col-span-full">
                    <Field
                      label={t('Customer', 'Kunde')}
                      error={errors.customerId?.message}
                    >
                      <select className="control" {...customerField.field}>
                        <option value="">
                          {customers.isPending
                            ? t('Loading customers…', 'Kunden werden geladen…')
                            : t('Select a customer', 'Kunden auswählen')}
                        </option>
                        {baseline &&
                          !options.some(
                            (c) => c.id === baseline.customerId,
                          ) && (
                            <option value={baseline.customerId}>
                              {baseline.customerName ?? baseline.customerId}
                            </option>
                          )}
                        {options.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    {customers.isError && (
                      <ErrorNotice
                        error={customers.error}
                        retry={() => void customers.refetch()}
                      />
                    )}
                    {customers.hasNextPage && (
                      <button
                        type="button"
                        className="text-button mt-2"
                        onClick={() => void customers.fetchNextPage()}
                        disabled={customers.isFetchingNextPage}
                      >
                        {t('Load more customers', 'Weitere Kunden laden')}
                      </button>
                    )}
                    <Link
                      to="/customers"
                      className="field-hint inline-block mt-2 underline"
                    >
                      {t('Manage customers', 'Kunden verwalten')}
                    </Link>
                  </div>
                </FormSection>
                <FormSection
                  title="Route"
                  description={t(
                    'Enter complete pickup and delivery addresses.',
                    'Geben Sie die vollständige Abhol- und Lieferadresse ein.',
                  )}
                >
                  {(['origin', 'destination'] as const).map((side) => (
                    <div key={side} className="address-group">
                      <h3 className="flex items-center gap-2">
                        <MapPin size={16} />
                        {side === 'origin'
                          ? t('Pickup address', 'Abholadresse')
                          : t('Delivery address', 'Lieferadresse')}
                      </h3>
                      {(
                        [
                          {
                            key: 'street',
                            label: 'Street and number',
                            german: 'Straße und Hausnummer',
                          },
                          { key: 'city', label: 'City', german: 'Ort' },
                          {
                            key: 'postcode',
                            label: 'Postcode',
                            german: 'Postleitzahl',
                          },
                          {
                            key: 'countryCode',
                            label: 'Country code',
                            german: 'Ländercode',
                          },
                        ] as const
                      ).map(({ key, label, german }) => (
                        <Field
                          key={key}
                          label={t(
                            `${side === 'origin' ? 'Origin' : 'Destination'} ${label.toLowerCase()}`,
                            `${german} (${side === 'origin' ? 'Abholung' : 'Zustellung'})`,
                          )}
                          error={errors[side]?.[key]?.message}
                        >
                          <input
                            className="control"
                            autoComplete="off"
                            maxLength={
                              key === 'street'
                                ? 200
                                : key === 'city'
                                  ? 100
                                  : key === 'countryCode'
                                    ? 2
                                    : 20
                            }
                            {...register(
                              `${side}.${key}` as FieldPath<ShipmentFormValues>,
                            )}
                          />
                        </Field>
                      ))}
                    </div>
                  ))}
                </FormSection>
              </>
            )}
            <FormSection
              title={t('Cargo', 'Ladung')}
              description={t(
                'Describe the load and its handling requirements.',
                'Erfassen Sie die Ladung und Hinweise zur Handhabung.',
              )}
            >
              {!planned && (
                <>
                  <Field
                    label={t('Weight (kg)', 'Gewicht (kg)')}
                    error={errors.weightKg?.message}
                  >
                    <input
                      className="control"
                      type="number"
                      min="0.01"
                      max="9999999999.99"
                      step="0.01"
                      {...register('weightKg', { valueAsNumber: true })}
                    />
                  </Field>
                  <Field
                    label={t('Pallet count', 'Palettenanzahl')}
                    error={errors.palletCount?.message}
                  >
                    <input
                      className="control"
                      type="number"
                      min="0"
                      step="1"
                      {...register('palletCount', { valueAsNumber: true })}
                    />
                  </Field>
                </>
              )}
              <Field
                className="col-span-full"
                label={t(
                  'Cargo description (optional)',
                  'Beschreibung der Ladung (optional)',
                )}
                error={errors.cargoDescription?.message}
                hint={t(
                  'Maximum 1,000 characters.',
                  'Höchstens 1.000 Zeichen.',
                )}
              >
                <textarea
                  className="control textarea"
                  rows={3}
                  maxLength={1000}
                  placeholder={t(
                    'Describe the goods and any handling notes…',
                    'Beschreibung der Waren und Hinweise zur Handhabung…',
                  )}
                  {...register('cargoDescription')}
                />
              </Field>
            </FormSection>
            {!planned && (
              <FormSection
                title={t('Schedule', 'Zeitplan')}
                description={t(
                  `Enter local times in ${TIME_ZONE}. They are stored as UTC.`,
                  `Geben Sie die Ortszeit für ${TIME_ZONE} ein. Die Zeiten werden in UTC gespeichert.`,
                )}
              >
                <Field
                  label={t('Pickup time', 'Abholzeit')}
                  error={errors.pickup?.message}
                  hint={t(
                    'Europe/Vienna (CET/CEST)',
                    'Europe/Vienna (MEZ/MESZ)',
                  )}
                >
                  <input
                    className="control"
                    type="datetime-local"
                    {...register('pickup')}
                  />
                </Field>
                <Field
                  label={t('Delivery deadline', 'Lieferfrist')}
                  error={errors.deadline?.message}
                  hint={t(
                    'Must be later than pickup · Europe/Vienna',
                    'Muss nach der Abholung liegen · Europe/Vienna',
                  )}
                >
                  <input
                    className="control"
                    type="datetime-local"
                    {...register('deadline')}
                  />
                </Field>
              </FormSection>
            )}
            <div className="form-actions">
              <Button variant="outline" asChild>
                <Link
                  to={baseline ? `/shipments/${baseline.id}` : '/shipments'}
                >
                  {t('Cancel', 'Abbrechen')}
                </Link>
              </Button>
              <Button type="submit" disabled={busy || stale || reloading}>
                {busy ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {busy
                  ? t('Saving…', 'Wird gespeichert…')
                  : baseline
                    ? t('Save changes', 'Änderungen speichern')
                    : t('Create shipment', 'Sendung erstellen')}
              </Button>
            </div>
          </div>
          <aside className="form-aside">
            <div className="panel p-6">
              <span className="form-aside-icon">
                <Package size={24} />
              </span>
              <h2 className="mt-5 font-semibold">
                {baseline
                  ? t('Keep your team in sync', 'Zusammenarbeit im Team')
                  : t('Ready for dispatch', 'Nächste Schritte')}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                {baseline
                  ? t(
                      'Changes are saved with the shipment version you opened. If another operator updates it, you’ll be asked to reload first.',
                      'Wenn eine andere Person die Sendung in der Zwischenzeit ändert, müssen Sie vor dem Speichern die aktuelle Version laden.',
                    )
                  : t(
                      'New shipments start as Draft. Once saved, assign a driver and vehicle, then plan the transport.',
                      'Neue Sendungen werden als Entwurf gespeichert. Weisen Sie danach einen Fahrer und ein Fahrzeug zu, um den Transport zu planen.',
                    )}
              </p>
              <div className="form-note">
                <CalendarDays size={16} />
                <span>
                  {t(
                    'All schedule inputs use Europe/Vienna. Delivery times are displayed in the same zone.',
                    'Alle Zeiten werden in der Zeitzone Europe/Vienna eingegeben und angezeigt.',
                  )}
                </span>
              </div>
              {baseline && (
                <p className="mt-4 text-sm text-slate-600">
                  {t('Editing version', 'Sie bearbeiten Version')}{' '}
                  {baseline.version}
                </p>
              )}
            </div>
          </aside>
        </form>
      )}
    </>
  )
}
