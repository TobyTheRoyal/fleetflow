import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  ChevronsLeft,
  ChevronsRight,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  Truck,
  Users,
  UserRound,
  LogOut,
  KeyRound,
  Sparkles,
  PanelLeftClose,
  ContactRound,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { DemoBanner } from '@/features/demo/DemoBanner'
import { RealtimeStatus } from '@/features/realtime/RealtimeStatus'
import { PasswordDialog } from '@/features/auth/PasswordDialog'
import { useSession } from '@/features/auth/context'
import { Brand } from '@/components/shared/Brand'
import { LanguageSwitch } from '@/components/shared/LanguageSwitch'
import { PageBoundary } from '@/components/shared/PageBoundary'
import { Dialog } from '@/components/ui/dialog'
import { SystemHealth } from './SystemHealth'
import { apiBase } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { errorMessage } from '@/lib/messages'

export function AppLayout() {
  const { t, language } = useI18n()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const { user, logout } = useSession()
  const [loggingOut, setLoggingOut] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navigation = [
    { to: '/', label: t('Overview', 'Übersicht'), icon: LayoutDashboard },
    { to: '/shipments', label: t('Shipments', 'Sendungen'), icon: Package },
    {
      to: '/insights',
      label: t('AI Insights', 'KI-Einblicke'),
      icon: Sparkles,
    },
    { to: '/customers', label: t('Customers', 'Kunden'), icon: Users },
    { to: '/drivers', label: t('Drivers', 'Fahrer'), icon: ContactRound },
    { to: '/vehicles', label: t('Vehicles', 'Fahrzeuge'), icon: Truck },
    ...(user?.role === 'Admin'
      ? [{ to: '/users', label: t('Users', 'Benutzer'), icon: ShieldCheck }]
      : []),
  ]
  const current =
    pathname === '/'
      ? t('Operations overview', 'Betriebsübersicht')
      : pathname === '/shipments/new'
        ? t('Create shipment', 'Sendung erstellen')
        : (navigation.find(
            (item) => item.to !== '/' && pathname.startsWith(item.to),
          )?.label ?? t('Workspace', 'Arbeitsbereich'))
  useEffect(() => {
    document.title = `FleetFlow · ${current}`
  }, [current])
  useEffect(() => {
    if (document.activeElement?.closest('.sidebar'))
      document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pathname])
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === 'k' &&
        !document.querySelector('[role=dialog]')
      ) {
        event.preventDefault()
        search.current?.focus()
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])
  const links = (mobile = false) => {
    const compact = collapsed && !mobile
    return (
      <nav
        aria-label={
          mobile
            ? t('Mobile navigation', 'Mobile Navigation')
            : t('Main navigation', 'Hauptnavigation')
        }
      >
        {navigation.map(({ to, label, icon: Icon }) => (
          <div key={to}>
            {(to === '/' || to === '/customers') && (
              <p className={compact ? 'sr-only' : 'nav-caption'}>
                {to === '/'
                  ? t('Operations', 'Disposition')
                  : t('Network', 'Netzwerk')}
              </p>
            )}
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
              title={compact ? label : undefined}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={21} strokeWidth={1.85} />
              <span className={compact ? 'sr-only' : ''}>{label}</span>
            </NavLink>
          </div>
        ))}
      </nav>
    )
  }
  const role =
    user &&
    {
      Viewer: t('Viewer', 'Leser'),
      Dispatcher: t('Dispatcher', 'Disponent'),
      Admin: t('Admin', 'Administrator'),
    }[user.role]
  const profile = (
    <div className="demo-user">
      <span className="user-avatar" aria-hidden="true">
        <UserRound size={20} />
      </span>
      <div>
        <strong title={user?.displayName}>
          {user?.demo && language === 'de'
            ? user.displayName.replace(
                /^Demo (Dispatcher|Viewer) (\d+)$/,
                `Demo ${role} $2`,
              )
            : user?.displayName}
        </strong>
        <span>{role}</span>
      </div>
    </div>
  )
  const signOut = t('Sign out', 'Abmelden')
  const changePassword = t('Change password', 'Passwort ändern')
  return (
    <div className={`app-layout ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <a className="skip-link" href="#main-content">
        {t('Skip to content', 'Zum Inhalt springen')}
      </a>
      <aside className="sidebar">
        <Link
          className="brand-link"
          to="/"
          aria-label={t('FleetFlow home', 'FleetFlow Startseite')}
        >
          <Brand compact={collapsed} />
        </Link>
        {links()}
        <div className="sidebar-footer">
          {!collapsed && !user?.demo && import.meta.env.DEV && (
            <a
              className="docs-link"
              href={`${apiBase}/openapi/v1.json`}
              target="_blank"
              rel="noreferrer"
            >
              {t('API documentation', 'API-Dokumentation')}
              <ArrowUpRight size={16} />
              <span className="sr-only">
                {t(' (opens in a new tab)', ' (öffnet in neuem Tab)')}
              </span>
            </a>
          )}
          {!collapsed && profile}
          <button
            className="collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-expanded={!collapsed}
            aria-label={
              collapsed
                ? t('Expand sidebar', 'Seitenleiste einblenden')
                : t('Collapse sidebar', 'Seitenleiste einklappen')
            }
          >
            {collapsed ? (
              <ChevronsRight size={20} />
            ) : (
              <>
                <ChevronsLeft size={20} />
                <span>{t('Collapse sidebar', 'Einklappen')}</span>
              </>
            )}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-button mobile-toggle"
            aria-label={t('Open navigation', 'Navigation öffnen')}
            ref={mobileTrigger}
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={23} />
          </button>
          <form
            className="global-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              const value = search.current?.value.trim()
              navigate(
                `/shipments${value ? '?search=' + encodeURIComponent(value) : ''}`,
              )
              search.current?.blur()
            }}
          >
            <Search size={19} />
            <input
              ref={search}
              aria-label={t(
                'Search all shipments',
                'Alle Sendungen durchsuchen',
              )}
              placeholder={t('Search shipments…', 'Sendungen suchen…')}
              maxLength={100}
            />
            <kbd>
              {/Mac|iPhone|iPad/.test(navigator.platform)
                ? '⌘ K'
                : t('Ctrl K', 'Strg K')}
            </kbd>
          </form>
          <RealtimeStatus />
          <div className="topbar-actions">
            <SystemHealth />
            <LanguageSwitch />
            {!user?.demo && (
              <>
                <button
                  className="icon-button"
                  aria-label={changePassword}
                  title={changePassword}
                  onClick={() => setPasswordOpen(true)}
                >
                  <KeyRound size={19} />
                </button>
                <button
                  className="icon-button"
                  aria-label={signOut}
                  title={signOut}
                  disabled={loggingOut}
                  onClick={async () => {
                    setLoggingOut(true)
                    try {
                      await logout()
                    } catch (error) {
                      toast.error(errorMessage(error, language))
                    } finally {
                      setLoggingOut(false)
                    }
                  }}
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="main-content">
          <DemoBanner />
          <PageBoundary />
        </main>
        <footer className="workspace-footer">
          <span>
            FleetFlow ·{' '}
            {t(
              'Independent portfolio project',
              'Eigenständiges Portfolio-Projekt',
            )}
          </span>
          <span>
            {t(
              'All times in Europe/Vienna · Fictional logistics workspace',
              'Alle Zeiten in Europe/Vienna · Fiktive Logistikdaten',
            )}
          </span>
        </footer>
      </div>
      {passwordOpen && <PasswordDialog close={() => setPasswordOpen(false)} />}
      <Dialog
        open={mobileOpen}
        returnFocusTo={mobileTrigger}
        onOpenChange={setMobileOpen}
        title={t('FleetFlow workspace', 'FleetFlow Arbeitsbereich')}
        description={t(
          'Navigate your logistics operations.',
          'Wählen Sie einen Bereich.',
        )}
      >
        <div className="mobile-navigation">
          {profile}
          {links(true)}
        </div>
        <button
          className="text-button mt-4"
          onClick={() => setMobileOpen(false)}
        >
          <PanelLeftClose size={16} />
          {t('Close navigation', 'Navigation schließen')}
        </button>
      </Dialog>
    </div>
  )
}
