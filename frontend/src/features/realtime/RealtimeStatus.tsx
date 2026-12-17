import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { verifyCurrentUser } from '@/features/auth/verify-session'
import { useI18n } from '@/lib/i18n'
import { useSession } from '@/features/auth/context'
import {
  createConnection,
  manageConnection,
  type LiveStatus,
} from './connection'
const statusLabels: Record<LiveStatus, string> = {
  Connected: 'Verbunden',
  Reconnecting: 'Verbinde erneut…',
  Disconnected: 'Getrennt',
}
export function RealtimeStatus() {
  const { t } = useI18n()
  const { user, locked, ready } = useSession()
  const userId = user?.id
  const leaseId = user?.demo?.leaseId
  const [visible, setVisible] = useState(document.visibilityState !== 'hidden')
  useEffect(() => {
    const changed = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', changed)
    return () => document.removeEventListener('visibilitychange', changed)
  }, [])
  const cache = useQueryClient()
  const [status, setStatus] = useState<LiveStatus>('Disconnected')
  useEffect(() => {
    if (!ready || !userId || locked || !visible) return
    return manageConnection(cache, setStatus, createConnection, (signal) =>
      verifyCurrentUser(userId, signal, leaseId),
    )
  }, [cache, ready, userId, locked, visible, leaseId])
  const display = !user || locked ? 'Disconnected' : status
  const label = t(display, statusLabels[display])
  return (
    <span
      className={`realtime-status ${display === 'Connected' ? 'live' : ''}`}
      role="status"
      aria-label={`${t('Real-time', 'Echtzeit')}: ${label}`}
      title={
        display === 'Connected'
          ? t(
              'Live logistics updates are connected.',
              'Aktualisierungen in Echtzeit sind aktiv.',
            )
          : t(
              'Live updates are unavailable. Data refreshes every 30 seconds; you can continue using FleetFlow.',
              'Echtzeit-Updates sind derzeit nicht verfügbar. Sie können weiterarbeiten. Die Daten werden alle 30 Sekunden aktualisiert.',
            )
      }
    >
      <span aria-hidden="true" className="realtime-dot" />
      <span>{label}</span>
    </span>
  )
}
