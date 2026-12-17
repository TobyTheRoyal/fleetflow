import { useI18n } from '@/lib/i18n'
import { ResourcePage } from '@/components/shared/ResourcePage'
import { ResourceForm } from '@/components/shared/ResourceForm'
import { Field } from '@/components/shared/Field'
import { AvailabilityBadge } from '@/components/shared/StatusBadge'
import { driverSchema } from '@/types/api'
import { z } from 'zod'
const validation = z.object({
  employeeNumber: z
    .string()
    .trim()
    .min(1, 'Employee number is required.')
    .max(40, 'Use at most 40 characters.'),
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required.')
    .max(100, 'Use at most 100 characters.'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required.')
    .max(100, 'Use at most 100 characters.'),
  active: z.boolean(),
  licenseCategory: z.string().trim().max(30, 'Use at most 30 characters.'),
})
export function DriversPage() {
  const { t } = useI18n()
  return (
    <ResourcePage
      resource="drivers"
      title={t('Drivers', 'Fahrer')}
      singular={t('driver', 'Fahrer')}
      description={t(
        'Manage your driving team and dispatch eligibility.',
        'Verwalten Sie Ihr Fahrerteam und legen Sie fest, wer für neue Aufträge verfügbar ist.',
      )}
      schema={driverSchema}
      editable
      columns={[
        {
          label: t('Driver', 'Fahrer'),
          render: (d) => (
            <div className="person-cell">
              <span className="person-initials" aria-hidden="true">
                {d.firstName[0]}
                {d.lastName[0]}
              </span>
              <strong>
                {d.firstName} {d.lastName}
              </strong>
            </div>
          ),
        },
        {
          label: t('Employee number', 'Personalnummer'),
          render: (d) => <span className="mono">{d.employeeNumber}</span>,
        },
        {
          label: t('Licence category', 'Führerscheinklasse'),
          render: (d) => d.licenseCategory || '—',
        },
        {
          label: 'Status',
          render: (d) => (
            <AvailabilityBadge value={d.active ? 'Active' : 'Inactive'} />
          ),
        },
      ]}
      renderForm={(item, close, setBusy) => (
        <ResourceForm
          resource="drivers"
          schema={driverSchema}
          validation={validation}
          id={item?.id}
          defaults={
            item
              ? {
                  employeeNumber: item.employeeNumber,
                  firstName: item.firstName,
                  lastName: item.lastName,
                  active: item.active,
                  licenseCategory: item.licenseCategory ?? '',
                }
              : {
                  employeeNumber: '',
                  firstName: '',
                  lastName: '',
                  active: true,
                  licenseCategory: '',
                }
          }
          close={close}
          setBusy={setBusy}
          fields={[
            'employeeNumber',
            'firstName',
            'lastName',
            'active',
            'licenseCategory',
          ]}
          codes={{ duplicate_value: ['employeeNumber'] }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <Field
                label={t('Employee number', 'Personalnummer')}
                error={errors.employeeNumber?.message}
              >
                <input
                  className="control"
                  maxLength={40}
                  {...register('employeeNumber')}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label={t('First name', 'Vorname')}
                  error={errors.firstName?.message}
                >
                  <input
                    className="control"
                    maxLength={100}
                    {...register('firstName')}
                  />
                </Field>
                <Field
                  label={t('Last name', 'Nachname')}
                  error={errors.lastName?.message}
                >
                  <input
                    className="control"
                    maxLength={100}
                    {...register('lastName')}
                  />
                </Field>
              </div>
              <Field
                label={t(
                  'Licence category (optional)',
                  'Führerscheinklasse (optional)',
                )}
                error={errors.licenseCategory?.message}
              >
                <input
                  className="control"
                  maxLength={30}
                  {...register('licenseCategory')}
                />
              </Field>
              <label className="checkbox-field">
                <input type="checkbox" {...register('active')} />
                <span>
                  <strong>{t('Active driver', 'Aktiver Fahrer')}</strong>
                  <span>
                    {t(
                      'Eligible for new assignments. Existing reservations may prevent deactivation.',
                      'Kann neue Aufträge übernehmen. Bei laufenden Aufträgen ist eine Deaktivierung unter Umständen nicht möglich.',
                    )}
                  </span>
                </span>
              </label>
            </>
          )}
        </ResourceForm>
      )}
    />
  )
}
