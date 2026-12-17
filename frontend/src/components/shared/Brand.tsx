export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand">
      <svg
        className="brand-mark"
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <path d="M5 6H38L32 14H0L5 6Z" fill="currentColor" />
        <path d="M7 17H30L24 25H2L7 17Z" fill="currentColor" opacity=".8" />
        <path d="M9 28H21L15 36H4L9 28Z" fill="currentColor" opacity=".64" />
      </svg>
      {!compact && <span>FleetFlow</span>}
    </span>
  )
}
