import type { ShipmentStatus } from '@/types/api'
import { useStatusLabels, useAvailabilityLabels } from '@/lib/status'

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const labels = useStatusLabels()
  return (
    <span className={`status-badge status-${status.toLowerCase()}`}>
      <span className="status-dot" />
      {labels[status]}
    </span>
  )
}
export function AvailabilityBadge({
  value,
}: {
  value: keyof ReturnType<typeof useAvailabilityLabels>
}) {
  const labels = useAvailabilityLabels()
  return (
    <span
      className={`status-badge tone-${['Active', 'Available'].includes(value) ? 'green' : value === 'Maintenance' ? 'amber' : 'slate'}`}
    >
      <span className="status-dot" />
      {labels[value]}
    </span>
  )
}
