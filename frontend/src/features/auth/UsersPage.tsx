import styles from '@/components/shared/Directory.module.css'
import { useI18n } from '@/lib/i18n'
import { AvailabilityBadge } from '@/components/shared/StatusBadge'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { request } from '@/lib/api'
import { pageSchema } from '@/types/api'
import { usePaging } from '@/lib/paging'
import { PageHeader } from '@/components/shared/PageHeader'
import { Pagination } from '@/components/shared/Pagination'
import { ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { Field } from '@/components/shared/Field'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { sessionSchema, useSession, type SessionUser } from './context'
const inputSchema = z.object({
  email: z
    .email('Enter a valid email address.')
    .max(254, 'Use at most 254 characters.'),
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required.')
    .max(150, 'Use at most 150 characters.'),
  role: z.enum(['Admin', 'Dispatcher', 'Viewer']),
  password: z
    .string()
    .min(12, 'Use at least 12 characters.')
    .max(128, 'Use at most 128 characters.'),
})
function useRoleLabels() {
  const { t } = useI18n()
  return {
    Viewer: t('Viewer', 'Leser'),
    Dispatcher: t('Dispatcher', 'Disponent'),
    Admin: t('Admin', 'Administrator'),
  }
}
function CreateUserForm({
  done,
  setBusy,
}: {
  done: () => void
  setBusy: (value: boolean) => void
}) {
  const { t } = useI18n()
  const roleLabels = useRoleLabels()
  const [error, setError] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof inputSchema>>({
    resolver: zodResolver(inputSchema),
    defaultValues: { email: '', displayName: '', role: 'Viewer', password: '' },
  })
  return (
    <form
      className="dialog-body space-y-5"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        setError(null)
        setBusy(true)
        try {
          await request('/api/v1/users', sessionSchema, {
            method: 'POST',
            body: values,
          })
          done()
        } catch (failure) {
          setError(failure)
          resetField('password')
        } finally {
          setBusy(false)
        }
      })}
    >
      {error ? <ErrorNotice error={error} /> : null}
      <Field label={t('Email', 'E-Mail')} error={errors.email?.message}>
        <input
          className="control"
          autoComplete="off"
          type="email"
          maxLength={254}
          {...register('email')}
        />
      </Field>
      <Field
        label={t('Display name', 'Anzeigename')}
        error={errors.displayName?.message}
      >
        <input
          className="control"
          maxLength={150}
          {...register('displayName')}
        />
      </Field>
      <Field label={t('Role', 'Rolle')} error={errors.role?.message}>
        <select className="control" {...register('role')}>
          <option value="Viewer">{roleLabels.Viewer}</option>
          <option value="Dispatcher">{roleLabels.Dispatcher}</option>
          <option value="Admin">{roleLabels.Admin}</option>
        </select>
      </Field>
      <Field
        label={t('Initial password', 'Erstes Passwort')}
        error={errors.password?.message}
        hint={t(
          '12–128 characters, at least 6 distinct characters, with uppercase, lowercase, digit and symbol. Share securely with the user.',
          '12–128 Zeichen, davon mindestens 6 verschiedene. Verwenden Sie Groß- und Kleinbuchstaben, eine Ziffer und ein Sonderzeichen. Geben Sie das Passwort nur über einen sicheren Kanal weiter.',
        )}
      >
        <input
          className="control"
          type="password"
          autoComplete="new-password"
          {...register('password')}
        />
      </Field>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? t('Creating…', 'Wird erstellt…')
          : t('Create user', 'Benutzer erstellen')}
      </Button>
    </form>
  )
}
export function UsersPage() {
  const { user: current } = useSession()
  const cache = useQueryClient()
  const { page, pageSize, change } = usePaging()
  const query = useQuery({
    queryKey: ['users', page, pageSize],
    queryFn: ({ signal }) =>
      request(
        `/api/v1/users?page=${page}&pageSize=${pageSize}`,
        pageSchema(sessionSchema),
        { signal },
      ),
  })
  const [create, setCreate] = useState(false)
  const [selected, setSelected] = useState<SessionUser | null>(null)
  const [busy, setBusy] = useState(false)
  const { t } = useI18n()
  const roleLabels = useRoleLabels()
  const [error, setError] = useState<unknown>(null)
  const done = () => {
    setCreate(false)
    setSelected(null)
    void cache.invalidateQueries({ queryKey: ['users'] })
  }
  return (
    <>
      <PageHeader
        eyebrow={t('ADMINISTRATION', 'VERWALTUNG')}
        title={t('Users', 'Benutzer')}
        description={t(
          'Manage workspace access. Deactivation immediately revokes existing sessions.',
          'Verwalten Sie den Zugriff auf FleetFlow. Wenn Sie ein Konto deaktivieren, enden alle zugehörigen Sitzungen sofort.',
        )}
        action={
          <Button onClick={() => setCreate(true)}>
            {t('Add user', 'Benutzer hinzufügen')}
          </Button>
        }
      />
      {query.isError && (
        <ErrorNotice error={query.error} retry={() => void query.refetch()} />
      )}
      {query.isPending ? (
        <Skeleton />
      ) : (
        query.data && (
          <section className="panel">
            <div
              className={`table-scroll ${styles.scroll}`}
              role="region"
              aria-label={t('Users table', 'Benutzertabelle')}
              tabIndex={0}
            >
              <table role="table" className={`data-table ${styles.table}`}>
                <thead role="rowgroup">
                  <tr role="row">
                    <th role="columnheader" scope="col">
                      {t('User', 'Benutzer')}
                    </th>
                    <th role="columnheader" scope="col">
                      {t('Role', 'Rolle')}
                    </th>
                    <th role="columnheader" scope="col">
                      Status
                    </th>
                    <th role="columnheader" scope="col">
                      {t('Access', 'Zugriff')}
                    </th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {query.data.items.map((user) => (
                    <tr role="row" key={user.id}>
                      <td role="cell">
                        <strong>{user.displayName}</strong>
                        <br />
                        {user.email}
                      </td>
                      <td role="cell">
                        <span
                          className={styles.mobileLabel}
                          data-label={t('Role', 'Rolle')}
                          aria-hidden="true"
                        />
                        {roleLabels[user.role]}
                      </td>
                      <td role="cell">
                        <span
                          className={styles.mobileLabel}
                          data-label="Status"
                          aria-hidden="true"
                        />
                        <AvailabilityBadge
                          value={user.active ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td role="cell">
                        <Button
                          variant="outline"
                          disabled={current?.id === user.id}
                          onClick={() => {
                            setError(null)
                            setSelected(user)
                          }}
                        >
                          {user.active
                            ? t('Deactivate', 'Deaktivieren')
                            : t('Activate', 'Aktivieren')}
                          <span className="sr-only"> {user.email}</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              {...query.data}
              busy={query.isFetching}
              onPage={(value) => change({ page: value })}
              onSize={(value) => change({ page: 1, pageSize: value })}
            />
          </section>
        )
      )}
      {create && (
        <Dialog
          open
          onOpenChange={setCreate}
          busy={busy}
          title={t('Add user', 'Benutzer hinzufügen')}
          description={t(
            'Only administrators can provision accounts.',
            'Nur Administratoren können Konten anlegen.',
          )}
        >
          <CreateUserForm done={done} setBusy={setBusy} />
        </Dialog>
      )}
      {selected && (
        <Dialog
          open
          busy={busy}
          onOpenChange={(open) => {
            if (!open) setSelected(null)
          }}
          title={
            selected.active
              ? t('Deactivate user', 'Benutzer deaktivieren')
              : t('Activate user', 'Benutzer aktivieren')
          }
          description={t(
            `Existing sessions for ${selected.email} will be revoked.`,
            `Alle laufenden Sitzungen für ${selected.email} werden beendet.`,
          )}
        >
          <div className="dialog-body space-y-4">
            {error ? <ErrorNotice error={error} /> : null}
            <Button
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  await request(
                    `/api/v1/users/${selected.id}/activation`,
                    sessionSchema,
                    { method: 'PUT', body: { active: !selected.active } },
                  )
                  done()
                } catch (failure) {
                  setError(failure)
                } finally {
                  setBusy(false)
                }
              }}
            >
              {busy
                ? t('Saving…', 'Wird gespeichert…')
                : t('Confirm access change', 'Änderung bestätigen')}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
