import {
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import {
  RefreshCw,
  ShieldCheck,
  PackageSearch,
  ClockAlert,
  AlarmClock,
  CircleAlert,
} from 'lucide-react'
import { z } from 'zod'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState, ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { Pagination } from '@/components/shared/Pagination'
import { Button } from '@/components/ui/button'
import { request, queryString } from '@/lib/api'
import { usePaging } from '@/lib/paging'
import { useI18n } from '@/lib/i18n'
import { formatDate, TIME_ZONE, number } from '@/lib/dates'
import { pageSchema } from '@/types/api'
import { findingSchema, summarySchema } from './contracts'
import { FindingCard } from './FindingCard'
import { AiAnalysisPanel } from './AiAnalysisPanel'
export function InsightsPage() {
  const { t } = useI18n()
  const cache = useQueryClient()
  const [params] = useSearchParams()
  const { page, pageSize, change } = usePaging()
  const filter = params.get('shipmentId')
  const shipmentId =
    filter && z.uuid().safeParse(filter).success ? filter : undefined
  const summary = useQuery({
    queryKey: ['insights', 'summary'],
    queryFn: ({ signal }) =>
      request('/api/v1/insights/summary', summarySchema, { signal }),
  })
  const findings = useQuery({
    queryKey: ['insights', 'list', shipmentId, page, pageSize],
    queryFn: ({ signal }) =>
      request(
        `/api/v1/insights?${queryString({ shipmentId, page, pageSize })}`,
        pageSchema(findingSchema),
        { signal },
      ),
    placeholderData: keepPreviousData,
  })
  const refreshing = summary.isFetching || findings.isFetching
  const metrics = summary.data
    ? ([
        [
          t('Affected shipments', 'Betroffene Sendungen'),
          summary.data.affectedShipments,
          PackageSearch,
          'border-blue-200 bg-blue-50 text-blue-900',
        ],
        [
          t('Overdue shipments', 'Überfällige Sendungen'),
          summary.data.overdueShipments,
          ClockAlert,
          'border-amber-200 bg-amber-50 text-amber-900',
        ],
        [
          t('Due within 24 hours', 'Binnen 24 Stunden fällig'),
          summary.data.dueSoonShipments,
          AlarmClock,
          'border-teal-200 bg-teal-50 text-teal-900',
        ],
        [
          t('Critical findings', 'Kritische Hinweise'),
          summary.data.criticalFindings,
          CircleAlert,
          'border-rose-200 bg-rose-50 text-rose-900',
        ],
      ] as const)
    : []
  return (
    <>
      <PageHeader
        eyebrow={t('LOGISTICS INTELLIGENCE', 'LOGISTIKANALYSE')}
        title={t('AI Insights', 'KI-Einblicke')}
        description={t(
          'Review delivery risks and decide which shipments need attention first.',
          'Erkennen Sie Lieferprobleme und entscheiden Sie, welche Sendungen Vorrang haben.',
        )}
        action={
          <Button
            variant="outline"
            disabled={refreshing}
            onClick={() =>
              void cache.invalidateQueries({ queryKey: ['insights'] })
            }
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            {t('Refresh findings', 'Hinweise aktualisieren')}
          </Button>
        }
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck size={15} className="text-emerald-700" />
          {t('Verified operational findings', 'Geprüfte Hinweise')} · PostgreSQL
        </span>
        {summary.data && (
          <span>
            {t('As of', 'Stand')} {formatDate(summary.data.asOfUtc)} ·{' '}
            {TIME_ZONE}
          </span>
        )}
      </div>
      {summary.isError && (
        <ErrorNotice
          error={summary.error}
          retry={() => void summary.refetch()}
        />
      )}
      {summary.isPending ? (
        <Skeleton rows={2} />
      ) : (
        <dl className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metrics.map(([label, value, Icon, tone]) => (
            <div
              key={label}
              className={`flex min-w-0 flex-col justify-between rounded-2xl border p-3 sm:p-5 ${tone}`}
            >
              <dt className="text-sm font-medium sm:text-base">{label}</dt>
              <dd className="mt-2 flex items-center justify-between gap-2 text-3xl font-semibold tabular-nums sm:text-4xl">
                {number.format(value)}
                <Icon size={23} aria-hidden="true" />
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(19rem,0.9fr)_minmax(0,1.8fr)]">
        <AiAnalysisPanel
          fingerprint={summary.data?.snapshotFingerprint}
          sampleSize={summary.data?.aiSampleSize}
          refreshing={summary.isFetching}
        />
        <section
          className="min-w-0"
          aria-labelledby="operational-findings-heading"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="operational-findings-heading"
                className="text-xl font-semibold text-slate-900"
              >
                {t(
                  'Prioritized operational alerts',
                  'Hinweise nach Dringlichkeit',
                )}
              </h2>
              <p className="mt-1 text-slate-600">
                {shipmentId
                  ? t(
                      'Only alerts for the selected shipment are shown below. The filter does not apply to the overview or the AI sample.',
                      'Die Liste zeigt nur Hinweise zur ausgewählten Sendung. Übersicht und KI-Stichprobe bleiben ungefiltert.',
                    )
                  : t(
                      'Check the evidence before acting on a suggestion.',
                      'Prüfen Sie die Datengrundlage, bevor Sie eine Empfehlung umsetzen.',
                    )}
              </p>
            </div>
            {filter && (
              <Link
                to="/insights"
                className="text-sm font-semibold text-teal-800 hover:underline"
              >
                {t('Show all shipments', 'Alle Sendungen anzeigen')}
              </Link>
            )}
          </div>
          {filter && !shipmentId && (
            <p role="alert" className="mb-4 text-sm text-amber-900">
              {t(
                'The shipment filter is invalid. Showing all findings.',
                'Der Sendungsfilter ist ungültig. Alle Hinweise werden angezeigt.',
              )}
            </p>
          )}
          {findings.isError && (
            <ErrorNotice
              error={findings.error}
              retry={() => void findings.refetch()}
            />
          )}
          {findings.isPending ? (
            <Skeleton rows={4} />
          ) : (
            findings.data && (
              <>
                <div className="space-y-4">
                  {findings.data.items.map((finding) => (
                    <FindingCard key={finding.findingId} finding={finding} />
                  ))}
                </div>
                {findings.data.items.length === 0 && (
                  <div className="panel">
                    <EmptyState
                      title={
                        findings.data.totalCount
                          ? t(
                              'No findings on this page',
                              'Keine Hinweise auf dieser Seite',
                            )
                          : t(
                              'No current operational alerts',
                              'Keine aktuellen Hinweise',
                            )
                      }
                      description={t(
                        'No issues match this view. This does not predict future performance or verify facts outside the recorded data.',
                        'Zu dieser Auswahl liegen keine Hinweise vor. Die Prüfung umfasst nur die bisher erfassten Daten und erlaubt keine Prognosen.',
                      )}
                      action={
                        findings.data.totalCount ? (
                          <Button
                            variant="outline"
                            onClick={() => change({ page: 1 })}
                          >
                            {t('Return to first page', 'Zur ersten Seite')}
                          </Button>
                        ) : undefined
                      }
                    />
                  </div>
                )}
                <Pagination
                  {...findings.data}
                  busy={findings.isFetching}
                  onPage={(value) => change({ page: value })}
                  onSize={(value) => change({ pageSize: value, page: 1 })}
                />
              </>
            )
          )}
        </section>
      </div>
    </>
  )
}
