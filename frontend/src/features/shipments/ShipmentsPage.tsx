import { useI18n } from '@/lib/i18n'
import { useCanManage } from '@/features/auth/context'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Filter, Plus, Search, X, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState, ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { Pagination } from '@/components/shared/Pagination'
import { ShipmentTable } from './ShipmentTable'
import { number } from '@/lib/dates'
import { usePaging } from '@/lib/paging'
import { useCustomerOptions } from '@/lib/queries'
import { request, queryString } from '@/lib/api'
import { pageSchema, shipmentSchema, statuses } from '@/types/api'
import { useStatusLabels } from '@/lib/status'
export function ShipmentsPage() {
  const { t } = useI18n()
  const statusLabel = useStatusLabels()
  const canManage = useCanManage()
  const { params, page, pageSize, change } = usePaging()
  const status = statuses.find((s) => s === params.get('status'))
  const customerId = params.get('customerId') ?? undefined
  const search = (params.get('search') ?? '').slice(0, 100)
  const deadline = ['Overdue', 'DueSoon'].includes(params.get('deadline') ?? '')
    ? params.get('deadline')!
    : undefined
  const filters = { page, pageSize, status, customerId, search, deadline }
  const query = useQuery({
    queryKey: ['shipments', 'list', filters],
    queryFn: ({ signal }) =>
      request(
        `/api/v1/shipments?${queryString(filters)}`,
        pageSchema(shipmentSchema),
        { signal },
      ),
    placeholderData: keepPreviousData,
  })
  const customers = useCustomerOptions()
  const options = customers.data?.pages.flatMap((p) => p.items) ?? []
  const hasFilters = !!(status || customerId || search || deadline)
  return (
    <>
      <PageHeader
        eyebrow={t('TRANSPORT MANAGEMENT', 'TRANSPORTPLANUNG')}
        title={t('Shipments', 'Sendungen')}
        description={t(
          'Plan, dispatch and follow every shipment from pickup to delivery.',
          'Planen und verfolgen Sie Sendungen von der Abholung bis zur Zustellung.',
        )}
        action={
          canManage && (
            <Button asChild>
              <Link to="/shipments/new">
                <Plus size={17} />
                {t('New shipment', 'Neue Sendung')}
              </Link>
            </Button>
          )
        }
      />
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>
              {hasFilters
                ? t('Filtered shipments', 'Gefilterte Sendungen')
                : t('All shipments', 'Alle Sendungen')}{' '}
              {query.data && (
                <span className="count-chip">
                  {number.format(query.data.totalCount)}
                </span>
              )}
            </h2>
            <p>
              {t(
                'Newest first · all times in Europe/Vienna',
                'Neueste zuerst · alle Zeiten in Europe/Vienna',
              )}
            </p>
          </div>
          {query.isFetching && (
            <span className="updating">
              <RefreshCw size={13} className="animate-spin" />
              {t('Updating', 'Wird aktualisiert…')}
            </span>
          )}
        </div>
        <form
          key={params.toString()}
          className="filter-bar"
          onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            change({
              search: String(form.get('search') ?? '').trim(),
              status: String(form.get('status') ?? ''),
              customerId: String(form.get('customerId') ?? ''),
              page: 1,
            })
          }}
        >
          <div className="search-control">
            <Search size={16} />
            <input
              name="search"
              aria-label={t('Search shipments', 'Sendungen suchen')}
              placeholder={t(
                'Search reference or city…',
                'Sendungsnummer oder Ort…',
              )}
              defaultValue={search}
              maxLength={100}
            />
          </div>
          <select
            name="status"
            aria-label={t('Filter by status', 'Nach Status filtern')}
            className="control"
            defaultValue={status ?? ''}
          >
            <option value="">{t('All statuses', 'Alle Status')}</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabel[s]}
              </option>
            ))}
          </select>
          <select
            name="customerId"
            aria-label={t('Filter by customer', 'Nach Kunden filtern')}
            className="control customer-filter"
            defaultValue={customerId ?? ''}
          >
            <option value="">{t('All customers', 'Alle Kunden')}</option>
            {customerId && !options.some((c) => c.id === customerId) && (
              <option value={customerId}>
                {t('Selected customer', 'Ausgewählter Kunde')}
              </option>
            )}
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm" type="submit">
            <Filter size={14} />
            {t('Apply filters', 'Filter anwenden')}
          </Button>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                change({
                  search: undefined,
                  status: undefined,
                  customerId: undefined,
                  deadline: undefined,
                  page: 1,
                })
              }
            >
              <X size={14} />
              {t('Clear', 'Zurücksetzen')}
            </Button>
          )}
        </form>
        {customers.hasNextPage && (
          <button
            className="text-button px-6 pb-3"
            onClick={() => void customers.fetchNextPage()}
            disabled={customers.isFetchingNextPage}
          >
            {t(
              'Load more customers for filtering',
              'Weitere Kunden für den Filter laden',
            )}
          </button>
        )}
        {customers.isError && (
          <div className="px-6 pb-4">
            <ErrorNotice
              error={customers.error}
              retry={() => void customers.refetch()}
            />
          </div>
        )}
        {deadline && (
          <div className="filter-context">
            <span className="filter-pill">
              {deadline === 'Overdue'
                ? t('Overdue deliveries', 'Überfällige Lieferungen')
                : t('Due within 24 hours', 'Innerhalb von 24 Stunden fällig')}
              <button
                aria-label={t(
                  'Remove deadline filter',
                  'Filter für Lieferfrist entfernen',
                )}
                onClick={() => change({ deadline: undefined, page: 1 })}
              >
                <X size={12} />
              </button>
            </span>
            <span>
              {t(
                'Delivered and cancelled shipments are excluded from this view.',
                'Zugestellte und stornierte Sendungen sind ausgeblendet.',
              )}
            </span>
          </div>
        )}
        {query.isError && (
          <div className="p-6">
            <ErrorNotice
              error={query.error}
              retry={() => void query.refetch()}
            />
          </div>
        )}
        {!query.data && query.isPending ? (
          <Skeleton />
        ) : (
          query.data && (
            <>
              <div
                className={query.isPlaceholderData ? 'opacity-50' : ''}
                aria-busy={query.isFetching}
              >
                {query.data.items.length ? (
                  <ShipmentTable shipments={query.data.items} />
                ) : (
                  <EmptyState
                    title={
                      query.data.totalCount > 0
                        ? t(
                            'No shipments on this page',
                            'Keine Sendungen auf dieser Seite',
                          )
                        : hasFilters
                          ? t(
                              'No matching shipments',
                              'Keine passenden Sendungen',
                            )
                          : t('No shipments yet', 'Noch keine Sendungen')
                    }
                    description={
                      query.data.totalCount > 0
                        ? t(
                            'Results may have changed. Return to the first page to continue.',
                            'Die Ergebnisse haben sich möglicherweise geändert. Wechseln Sie zur ersten Seite.',
                          )
                        : hasFilters
                          ? t(
                              'Try a different search or clear your filters to see more shipments.',
                              'Ändern Sie den Suchbegriff oder setzen Sie die Filter zurück.',
                            )
                          : canManage
                            ? t(
                                'Create a transport order to start planning your deliveries.',
                                'Legen Sie einen Transportauftrag an, um Ihre erste Lieferung zu planen.',
                              )
                            : t(
                                'Shipments will appear here as soon as the dispatch team creates them.',
                                'Hier sehen Sie die Sendungen, sobald die Disposition sie angelegt hat.',
                              )
                    }
                    action={
                      query.data.totalCount > 0 ? (
                        <Button
                          variant="outline"
                          onClick={() => change({ page: 1 })}
                        >
                          {t('Go to first page', 'Zur ersten Seite')}
                        </Button>
                      ) : hasFilters ? (
                        <Button
                          variant="outline"
                          onClick={() =>
                            change({
                              search: undefined,
                              status: undefined,
                              customerId: undefined,
                              deadline: undefined,
                              page: 1,
                            })
                          }
                        >
                          {t('Clear filters', 'Filter zurücksetzen')}
                        </Button>
                      ) : canManage ? (
                        <Button asChild>
                          <Link to="/shipments/new">
                            {t('Create shipment', 'Sendung erstellen')}
                          </Link>
                        </Button>
                      ) : null
                    }
                  />
                )}
              </div>
              <Pagination
                {...query.data}
                onPage={(next) => change({ page: next })}
                onSize={(size) => change({ pageSize: size, page: 1 })}
                busy={query.isPlaceholderData}
              />
            </>
          )
        )}
      </section>
    </>
  )
}
