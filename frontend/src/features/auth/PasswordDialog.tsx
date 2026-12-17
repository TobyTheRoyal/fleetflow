import { useI18n } from '@/lib/i18n'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Dialog } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/shared/Field'
import { ErrorNotice } from '@/components/shared/Feedback'
import { request, resetCsrf } from '@/lib/api'
const schema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Enter your current password.')
    .max(128, 'Use at most 128 characters.'),
  newPassword: z
    .string()
    .min(12, 'Use at least 12 characters.')
    .max(128, 'Use at most 128 characters.'),
})
export function PasswordDialog({ close }: { close: () => void }) {
  const { t } = useI18n()
  const [error, setError] = useState<unknown>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
  return (
    <Dialog
      open
      busy={isSubmitting}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={t('Change password', 'Passwort ändern')}
      description={t(
        'Your current password is required. Other sessions will be signed out.',
        'Geben Sie Ihr aktuelles Passwort ein. Sie werden in allen anderen Sitzungen abgemeldet.',
      )}
    >
      <form
        className="dialog-body space-y-5"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          setError(null)
          try {
            await request(
              '/api/v1/auth/password',
              z.object({ success: z.boolean() }),
              { method: 'POST', body: values },
            )
            resetCsrf()
            reset()
            toast.success(
              t(
                'Password changed. Other sessions have been revoked.',
                'Passwort geändert. Alle anderen Sitzungen wurden beendet.',
              ),
            )
            close()
          } catch (failure) {
            setError(failure)
            reset()
          }
        })}
      >
        {error ? <ErrorNotice error={error} /> : null}
        <Field
          label={t('Current password', 'Aktuelles Passwort')}
          error={errors.currentPassword?.message}
        >
          <input
            className="control"
            type="password"
            autoComplete="current-password"
            {...register('currentPassword')}
          />
        </Field>
        <Field
          label={t('New password', 'Neues Passwort')}
          error={errors.newPassword?.message}
          hint={t(
            '12–128 characters, at least 6 distinct characters, uppercase, lowercase, digit and symbol.',
            '12–128 Zeichen, davon mindestens 6 verschiedene. Verwenden Sie Groß- und Kleinbuchstaben, eine Ziffer und ein Sonderzeichen.',
          )}
        >
          <input
            className="control"
            type="password"
            autoComplete="new-password"
            {...register('newPassword')}
          />
        </Field>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t('Saving…', 'Wird gespeichert…')
            : t('Update password', 'Passwort speichern')}
        </Button>
      </form>
    </Dialog>
  )
}
