import type { ShipmentStatus } from '@/types/api'
import { useI18n, type Language } from './i18n'
const statuses: Record<Language, Record<ShipmentStatus, string>> = {
  en: {
    Draft: 'Draft',
    Planned: 'Planned',
    InTransit: 'In transit',
    Delivered: 'Delivered',
    Cancelled: 'Cancelled',
  },
  de: {
    Draft: 'Entwurf',
    Planned: 'Geplant',
    InTransit: 'Unterwegs',
    Delivered: 'Zugestellt',
    Cancelled: 'Storniert',
  },
}
export function useStatusLabels() {
  return statuses[useI18n().language]
}
const availability = {
  en: {
    Active: 'Active',
    Available: 'Available',
    Inactive: 'Inactive',
    Maintenance: 'Maintenance',
  },
  de: {
    Active: 'Aktiv',
    Available: 'Verfügbar',
    Inactive: 'Inaktiv',
    Maintenance: 'In Wartung',
  },
}
export function useAvailabilityLabels() {
  return availability[useI18n().language]
}
