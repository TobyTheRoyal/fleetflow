import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Navigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { Field } from '@/components/shared/Field'
import { ErrorNotice } from '@/components/shared/Feedback'
import { LanguageSwitch } from '@/components/shared/LanguageSwitch'
import { Brand } from '@/components/shared/Brand'
import { Button } from '@/components/ui/button'
import { request } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { useEntryTitle } from '@/lib/use-entry-title'
import { useSession, sessionSchema } from './context'

const schema = z.object({
  email: z
    .email('Enter a valid email address.')
    .max(254, 'Use at most 254 characters.'),
  password: z
    .string()
    .min(1, 'Enter your password.')
    .max(128, 'Use at most 128 characters.'),
})
export function LoginForm({
  reauthenticate = false,
}: {
  reauthenticate?: boolean
}) {
  const { t } = useI18n()
  const session = useSession()
  const [error, setError] = useState<unknown>(null)
  const [visible, setVisible] = useState(false)
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: reauthenticate ? (session.user?.email ?? '') : '',
      password: '',
    },
  })
  return (
    <form
      noValidate
      className="login-form space-y-5"
      onSubmit={handleSubmit(async (values) => {
        setError(null)
        try {
          session.signedIn(
            await request('/api/v1/auth/login', sessionSchema, {
              method: 'POST',
              body: values,
            }),
          )
        } catch (failure) {
          setError(failure)
        } finally {
          resetField('password')
          setVisible(false)
        }
      })}
    >
      {error ? <ErrorNotice error={error} /> : null}
      <Field label={t('Email', 'E-Mail-Adresse')} error={errors.email?.message}>
        <input
          className="control"
          type="email"
          autoComplete="username"
          maxLength={254}
          {...register('email')}
        />
      </Field>
      <div className="password-field">
        <Field
          label={t('Password', 'Passwort')}
          error={errors.password?.message}
        >
          <input
            className="control"
            type={visible ? 'text' : 'password'}
            autoComplete="current-password"
            maxLength={128}
            {...register('password')}
          />
        </Field>
        <button
          type="button"
          className="icon-button"
          onClick={() => setVisible(!visible)}
          aria-label={
            visible
              ? t('Hide password', 'Passwort verbergen')
              : t('Show password', 'Passwort anzeigen')
          }
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      <Button
        className="w-full"
        type="submit"
        disabled={isSubmitting || !session.ready}
      >
        {isSubmitting
          ? t('Signing in…', 'Anmeldung läuft…')
          : !session.ready
            ? t('Checking session…', 'Sitzung wird geprüft…')
            : t('Sign in', 'Anmelden')}
        <ArrowRight size={19} />
      </Button>
      <p className="login-hint">
        <LockKeyhole size={17} />
        {t(
          'Accounts are managed by your administrator. Public registration is unavailable.',
          'Ihr Administratorteam verwaltet die Zugänge. Eine öffentliche Registrierung ist nicht möglich.',
        )}
      </p>
    </form>
  )
}
export function LoginPage() {
  const { t } = useI18n()
  const { user, ready, portfolioMode } = useSession()
  useEntryTitle(t('Sign in', 'Anmelden'))
  if (portfolioMode) return <Navigate to="/demo" replace />
  if (ready && user) return <Navigate to="/" replace />
  return (
    <main className="sign-in">
      <div className="entry-bar">
        <Brand />
        <LanguageSwitch />
      </div>
      <section className="login-panel">
        <p className="eyebrow">
          {t('Logistics workspace', 'Logistik & Disposition')}
        </p>
        <h1>{t('Welcome back', 'Willkommen zurück')}</h1>
        <p className="login-description">
          {t(
            'Sign in to your operations workspace.',
            'Melden Sie sich bei FleetFlow an.',
          )}
        </p>
        <LoginForm />
      </section>
    </main>
  )
}
