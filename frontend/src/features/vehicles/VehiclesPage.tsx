import { useAvailabilityLabels } from '@/lib/status'
import { useI18n } from '@/lib/i18n'
import { ResourcePage } from '@/components/shared/ResourcePage'
import { ResourceForm } from '@/components/shared/ResourceForm'
import { Field } from '@/components/shared/Field'
import { AvailabilityBadge } from '@/components/shared/StatusBadge'
import { vehicleSchema } from '@/types/api'
import { kilograms } from '@/lib/dates'
import { z } from 'zod'
const validation = z.object({
  plateNumber: z
    .string()
    .trim()
    .min(1, 'Plate number is required.')
    .max(20, 'Use at most 20 characters.'),
  type: z.enum(['Van', 'Truck']),
  maxPayloadKg: z
    .number({ error: 'Enter a valid capacity.' })
    .positive('Capacity must be greater than zero.')
    .max(9999999999.99, 'Capacity cannot exceed 9,999,999,999.99 kg.')
    .refine(
      (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.0001,
      'Use at most two decimal places.',
    ),
  status: z.enum(['Available', 'Maintenance', 'Inactive']),
})
export function VehiclesPage() {
  const { t } = useI18n()
  const availability = useAvailabilityLabels()
  const typeLabels = { Truck: t('Truck', 'Lkw'), Van: t('Van', 'Transporter') }
  return (
    <ResourcePage
      resource="vehicles"
      title={t('Vehicles', 'Fahrzeuge')}
      singular={t('vehicle', 'Fahrzeug')}
      description={t(
        'Keep your fleet capacity and operational availability in view.',
        'Prüfen Sie die Nutzlast und Verfügbarkeit Ihrer Fahrzeuge.',
      )}
      schema={vehicleSchema}
      editable
      columns={[
        {
          label: t('Registration', 'Kennzeichen'),
          render: (v) => (
            <strong className="plate-number">{v.plateNumber}</strong>
          ),
        },
        { label: t('Type', 'Typ'), render: (v) => typeLabels[v.type] },
        {
          label: t('Maximum payload', 'Maximale Nutzlast'),
          render: (v) => kilograms(v.maxPayloadKg),
        },
        {
          label: t('Availability', 'Verfügbarkeit'),
          render: (v) => <AvailabilityBadge value={v.status} />,
        },
      ]}
      renderForm={(item, close, setBusy) => (
        <ResourceForm
          resource="vehicles"
          schema={vehicleSchema}
          validation={validation}
          id={item?.id}
          defaults={
            item
              ? {
                  plateNumber: item.plateNumber,
                  type: item.type,
                  maxPayloadKg: item.maxPayloadKg,
                  status: item.status,
                }
              : {
                  plateNumber: '',
                  type: 'Truck',
                  maxPayloadKg: 10000,
                  status: 'Available',
                }
          }
          close={close}
          setBusy={setBusy}
          fields={['plateNumber', 'type', 'maxPayloadKg', 'status']}
          codes={{
            duplicate_value: ['plateNumber'],
            invalid_weight: ['maxPayloadKg'],
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <Field
                label={t('Registration plate', 'Kennzeichen')}
                error={errors.plateNumber?.message}
              >
                <input
                  className="control uppercase"
                  maxLength={20}
                  {...register('plateNumber')}
                />
              </Field>
              <Field
                label={t('Vehicle type', 'Fahrzeugtyp')}
                error={errors.type?.message}
              >
                <select className="control" {...register('type')}>
                  <option value="Truck">{typeLabels.Truck}</option>
                  <option value="Van">{typeLabels.Van}</option>
                </select>
              </Field>
              <Field
                label={t('Maximum payload (kg)', 'Maximale Nutzlast (kg)')}
                error={errors.maxPayloadKg?.message}
              >
                <input
                  className="control"
                  type="number"
                  min="0.01"
                  step="0.01"
                  {...register('maxPayloadKg', { valueAsNumber: true })}
                />
              </Field>
              <Field
                label={t('Availability', 'Verfügbarkeit')}
                error={errors.status?.message}
              >
                <select className="control" {...register('status')}>
                  <option value="Available">{availability.Available}</option>
                  <option value="Maintenance">
                    {availability.Maintenance}
                  </option>
                  <option value="Inactive">{availability.Inactive}</option>
                </select>
              </Field>
              <div className="info-note">
                {t(
                  'Capacity reductions and availability changes are checked against existing assignments by the server.',
                  'FleetFlow prüft bei Änderungen der Nutzlast oder Verfügbarkeit, ob bestehende Zuweisungen weiterhin möglich sind.',
                )}
              </div>
            </>
          )}
        </ResourceForm>
      )}
    />
  )
}
