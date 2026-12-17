import { useI18n } from '@/lib/i18n'
import { Component, Suspense, type ReactNode } from 'react'
import { useLocation, Outlet } from 'react-router-dom'
import { Skeleton } from './Feedback'
function PageFailure() {
  const { t } = useI18n()
  return (
    <div className="panel p-8" role="alert">
      <h1>
        {t(
          'This page could not be displayed',
          'Diese Seite konnte nicht angezeigt werden',
        )}
      </h1>
      <p className="mt-4 text-sm text-slate-600">
        {t(
          'Reload FleetFlow to try again. Your saved data is held by the server.',
          'Laden Sie FleetFlow neu. Ihre gespeicherten Daten liegen auf dem Server.',
        )}
      </p>
      <a className="text-button mt-5" href="/">
        {t('Return to overview', 'Zurück zur Übersicht')}
      </a>
    </div>
  )
}
class PageErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <PageFailure /> : this.props.children
  }
}
export function PageBoundary() {
  const location = useLocation()
  return (
    <PageErrorBoundary key={location.pathname}>
      <Suspense fallback={<Skeleton rows={6} />}>
        <Outlet />
      </Suspense>
    </PageErrorBoundary>
  )
}
