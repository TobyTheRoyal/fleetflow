import { useI18n } from '@/lib/i18n'
import { number } from '@/lib/dates'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
export function Pagination({
  page,
  pageSize,
  totalCount,
  totalPages,
  onPage,
  onSize,
  busy = false,
}: {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  onPage: (page: number) => void
  onSize: (size: number) => void
  busy?: boolean
}) {
  const { t } = useI18n()
  const rowsLabel = t('Rows per page', 'Zeilen pro Seite')
  const start =
    totalCount === 0 || page > totalPages ? 0 : (page - 1) * pageSize + 1
  const end = start === 0 ? 0 : Math.min(page * pageSize, totalCount)
  return (
    <div className="pagination">
      <p className="text-sm text-slate-600">
        {t('Showing', 'Einträge')}{' '}
        <strong className="text-slate-700">
          {number.format(start)}–{number.format(end)}
        </strong>{' '}
        {t('of', 'von')}{' '}
        <strong className="text-slate-700">{number.format(totalCount)}</strong>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-600 flex items-center gap-2">
          {rowsLabel}
          <select
            aria-label={rowsLabel}
            className="control compact"
            value={pageSize}
            onChange={(e) => onSize(Number(e.target.value))}
            disabled={busy}
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <span className="text-sm text-slate-600">
          {t('Page', 'Seite')} {number.format(page)} {t('of', 'von')}{' '}
          {number.format(Math.max(1, totalPages))}
        </span>
        <Button
          variant="outline"
          size="sm"
          aria-label={t('Previous page', 'Vorherige Seite')}
          disabled={busy || page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft size={16} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-label={t('Next page', 'Nächste Seite')}
          disabled={busy || page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}
