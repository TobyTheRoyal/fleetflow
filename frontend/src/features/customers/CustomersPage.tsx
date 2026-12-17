import { useI18n } from '@/lib/i18n'
import { ResourcePage } from '@/components/shared/ResourcePage'
import { ResourceForm } from '@/components/shared/ResourceForm'
import { Field } from '@/components/shared/Field'
import { customerSchema } from '@/types/api'
import { z } from 'zod'
const validation = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Company name is required.')
    .max(200, 'Use at most 200 characters.'),
  contactName: z
    .string()
    .trim()
    .min(1, 'Contact name is required.')
    .max(150, 'Use at most 150 characters.'),
  email: z
    .email('Enter a valid email address.')
    .max(254, 'Use at most 254 characters.'),
  phone: z.string().trim().max(40, 'Use at most 40 characters.'),
})
export function CustomersPage() {
  const { t } = useI18n()
  return (
    <ResourcePage
      resource="customers"
      title={t('Customers', 'Kunden')}
      singular={t('customer', 'Kunden')}
      description={t(
        'The companies and contacts behind every shipment.',
        'Unternehmen und Ansprechpartner für Ihre Sendungen.',
      )}
      schema={customerSchema}
      columns={[
        {
          label: t('Company', 'Unternehmen'),
          render: (c) => <strong>{c.name}</strong>,
        },
        { label: t('Contact', 'Kontakt'), render: (c) => c.contactName },
        {
          label: t('Email', 'E-Mail'),
          render: (c) => (
            <a className="table-link" href={`mailto:${c.email}`}>
              {c.email}
            </a>
          ),
        },
        { label: t('Phone', 'Telefon'), render: (c) => c.phone || '—' },
      ]}
      renderForm={(_, close, setBusy) => (
        <ResourceForm
          resource="customers"
          schema={customerSchema}
          validation={validation}
          defaults={{ name: '', contactName: '', email: '', phone: '' }}
          close={close}
          setBusy={setBusy}
          fields={['name', 'contactName', 'email', 'phone']}
          codes={{ invalid_email: ['email'] }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <Field
                label={t('Company name', 'Firmenname')}
                error={errors.name?.message}
              >
                <input
                  className="control"
                  maxLength={200}
                  autoComplete="organization"
                  {...register('name')}
                />
              </Field>
              <Field
                label={t('Contact name', 'Ansprechpartner')}
                error={errors.contactName?.message}
              >
                <input
                  className="control"
                  maxLength={150}
                  autoComplete="name"
                  {...register('contactName')}
                />
              </Field>
              <Field label={t('Email', 'E-Mail')} error={errors.email?.message}>
                <input
                  className="control"
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  {...register('email')}
                />
              </Field>
              <Field
                label={t('Phone (optional)', 'Telefon (optional)')}
                error={errors.phone?.message}
              >
                <input
                  className="control"
                  type="tel"
                  maxLength={40}
                  autoComplete="tel"
                  {...register('phone')}
                />
              </Field>
            </>
          )}
        </ResourceForm>
      )}
    />
  )
}
