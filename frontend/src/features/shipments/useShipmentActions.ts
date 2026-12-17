import type { ShipmentStatus } from '@/types/api'
import { useI18n } from '@/lib/i18n'

export type TransitionTarget = Exclude<ShipmentStatus, 'Draft'>
export function useShipmentActions(): Record<TransitionTarget, string> {
  const { t } = useI18n()
  return {
    Planned: t('Plan shipment', 'Sendung planen'),
    InTransit: t('Start transit', 'Transport starten'),
    Delivered: t('Mark delivered', 'Zustellung bestätigen'),
    Cancelled: t('Cancel shipment', 'Sendung stornieren'),
  }
}
