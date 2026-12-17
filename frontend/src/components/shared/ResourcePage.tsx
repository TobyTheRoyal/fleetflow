import styles from '@/components/shared/Directory.module.css'
import { useI18n } from '@/lib/i18n'
import { number } from '@/lib/dates'
import { useCanManage } from '@/features/auth/context'
import { useState, useRef, type ReactNode } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Plus, Pencil } from 'lucide-react'
import { z } from 'zod'
import { PageHeader } from './PageHeader'
import { Pagination } from './Pagination'
import { ErrorNotice, EmptyState, Skeleton } from './Feedback'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { request, queryString } from '@/lib/api'
import { usePaging } from '@/lib/paging'
import { pageSchema } from '@/types/api'
export function ResourcePage<T extends { id: string }>({
  resource,
  title,
  singular,
  description,
  schema,
  columns,
  renderForm,
  editable = false,
}: {
  resource: string
  title: string
  singular: string
  description: string
  schema: z.ZodType<T>
  columns: { label: string; render: (item: T) => ReactNode }[]
  renderForm: (
    item: T | undefined,
    close: () => void,
    busy: (value: boolean) => void,
  ) => ReactNode
  editable?: boolean
}) {
  const { t } = useI18n()
  const canManage = useCanManage()
  const addLabel = t(`Add ${singular}`, `${singular} hinzufügen`)
  editable = editable && canManage
  const { page, pageSize, change } = usePaging()
  const query = useQuery({
    queryKey: [resource, 'list', page, pageSize],
    queryFn: ({ signal }) =>
      request(
        `/api/v1/${resource}?${queryString({ page, pageSize })}`,
        pageSchema(schema),
        { signal },
      ),
    placeholderData: keepPreviousData,
  })
  const trigger = useRef<HTMLElement | null>(null)
  const [editor, setEditor] = useState<{ item?: T } | null>(null)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <PageHeader
        eyebrow={t('YOUR LOGISTICS NETWORK', 'STAMMDATEN')}
        title={title}
        description={description}
        action={
          canManage && (
            <Button
              onClick={(event) => {
                trigger.current = event.currentTarget
                setEditor({})
              }}
            >
              <Plus size={17} />
              {addLabel}
            </Button>
          )
        }
      />
      {query.isError && (
        <ErrorNotice error={query.error} retry={() => void query.refetch()} />
      )}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>{t(`${title} directory`, `Alle ${title}`)}</h2>
            <p>
              {query.data
                ? query.data.totalCount === 1
                  ? t('1 record', '1 Eintrag')
                  : t(
                      `${number.format(query.data.totalCount)} records`,
                      `${number.format(query.data.totalCount)} Einträge`,
                    )
                : t('Your operational resources', 'Ihre Stammdaten')}
            </p>
          </div>
          {query.isFetching && !query.isPending && (
            <span className="field-hint" role="status">
              {t('Updating…', 'Wird aktualisiert…')}
            </span>
          )}
        </div>
        {!query.data && query.isPending ? (
          <Skeleton />
        ) : query.data && query.data.items.length > 0 ? (
          <div
            className={`table-scroll ${styles.scroll}`}
            tabIndex={0}
            role="region"
            aria-label={t(`${title} table`, `Tabelle für ${title}`)}
          >
            <table role="table" className={`data-table ${styles.table}`}>
              <thead role="rowgroup">
                <tr role="row">
                  {columns.map((c) => (
                    <th role="columnheader" key={c.label} scope="col">
                      {c.label}
                    </th>
                  ))}
                  {editable && (
                    <th role="columnheader" scope="col">
                      <span className="sr-only">
                        {t('Actions', 'Aktionen')}
                      </span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {query.data.items.map((item) => (
                  <tr role="row" key={item.id}>
                    {columns.map((c, index) => (
                      <td role="cell" key={c.label}>
                        {index > 0 && (
                          <span
                            className={styles.mobileLabel}
                            data-label={c.label}
                            aria-hidden="true"
                          />
                        )}
                        {c.render(item)}
                      </td>
                    ))}
                    {editable && (
                      <td role="cell" className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(event) => {
                            trigger.current = event.currentTarget
                            setEditor({ item })
                          }}
                        >
                          <Pencil size={14} />
                          {t('Edit', 'Bearbeiten')}
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          query.data && (
            <EmptyState
              title={
                query.data.totalCount > 0
                  ? t(
                      `No ${title.toLowerCase()} on this page`,
                      `Keine ${title} auf dieser Seite`,
                    )
                  : t(
                      `No ${title.toLowerCase()} here yet`,
                      `Noch keine ${title} vorhanden`,
                    )
              }
              description={
                query.data.totalCount > 0
                  ? t(
                      'Results may have changed. Return to the first page to continue.',
                      'Die Ergebnisse haben sich möglicherweise geändert. Wechseln Sie zur ersten Seite.',
                    )
                  : canManage
                    ? t(
                        `Add a ${singular} to start building your logistics network.`,
                        'Legen Sie den ersten Eintrag für Ihre Disposition an.',
                      )
                    : t(
                        'New records will appear here.',
                        'Neue Einträge erscheinen hier.',
                      )
              }
              action={
                <>
                  {query.data.totalCount > 0 ? (
                    <Button onClick={() => change({ page: 1 })}>
                      {t('Go to first page', 'Zur ersten Seite')}
                    </Button>
                  ) : canManage ? (
                    <Button
                      onClick={(event) => {
                        trigger.current = event.currentTarget
                        setEditor({})
                      }}
                    >
                      {addLabel}
                    </Button>
                  ) : null}
                </>
              }
            />
          )
        )}
        {query.data && (
          <Pagination
            page={query.data.page}
            pageSize={pageSize}
            totalCount={query.data.totalCount}
            totalPages={query.data.totalPages}
            busy={query.isFetching}
            onPage={(value) => change({ page: value })}
            onSize={(value) => change({ pageSize: value, page: 1 })}
          />
        )}
      </section>
      {editor && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setEditor(null)
          }}
          title={
            editor.item
              ? t(`Edit ${singular}`, `${singular} bearbeiten`)
              : addLabel
          }
          description={t(
            `Manage ${singular} details for your FleetFlow workspace.`,
            'Pflegen Sie hier die Stammdaten für Ihre Disposition.',
          )}
          busy={busy}
          returnFocusTo={trigger}
        >
          {renderForm(editor.item, () => setEditor(null), setBusy)}
        </Dialog>
      )}
    </>
  )
}
