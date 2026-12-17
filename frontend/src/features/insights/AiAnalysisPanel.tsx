import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Sparkles, LoaderCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNotice, Skeleton } from '@/components/shared/Feedback'
import { ApiError, request } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { aiMessages, germanSummary, germanStatement } from './messages'
import { formatDate } from '@/lib/dates'
import { analysisSchema, availabilitySchema } from './contracts'
import { SeverityBadge } from './FindingCard'
export function AiAnalysisPanel({
  fingerprint,
  sampleSize,
  refreshing,
}: {
  fingerprint?: string
  sampleSize?: number
  refreshing: boolean
}) {
  const { t } = useI18n()
  const cache = useQueryClient()
  const availability = useQuery({
    queryKey: ['insights', 'ai-availability'],
    queryFn: ({ signal }) =>
      request('/api/v1/insights/ai-availability', availabilitySchema, {
        signal,
      }),
  })
  const generation = useMutation({
    retry: false,
    mutationFn: () =>
      request('/api/v1/insights/ai-analysis', analysisSchema, {
        method: 'POST',
        body: { snapshotFingerprint: fingerprint },
      }),
    onSettled: async (_data, error) => {
      if (error instanceof ApiError && error.code === 'insights_changed')
        await cache.invalidateQueries({ queryKey: ['insights'] })
      else
        await cache.invalidateQueries({
          queryKey: ['insights', 'ai-availability'],
        })
    },
  })
  const data = availability.data
  const result = generation.data
  const changed = result && result.snapshotFingerprint !== fingerprint
  const quota =
    result?.budget && availability.isFetching ? result.budget : data?.budget
  return (
    <section
      className="panel min-w-0 p-5 sm:p-6"
      aria-labelledby="ai-analysis-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-auto sm:flex-1 sm:basis-72 xl:flex-auto">
          <p className="eyebrow">
            {t('OPTIONAL · ON DEMAND', 'OPTIONAL · AUF ANFRAGE')}
          </p>
          <h2
            id="ai-analysis-heading"
            className="mt-2 flex items-center gap-2 text-xl font-semibold"
          >
            <Sparkles size={19} className="text-blue-700" />
            {t('AI-assisted analysis', 'KI-gestützte Analyse')}
          </h2>
          <p className="mt-2 max-w-2xl leading-6 text-slate-600">
            {t(
              'The AI ranks a sample of verified findings and suggests approved next steps. It cannot change shipments.',
              'Die KI priorisiert eine Auswahl geprüfter Hinweise und schlägt freigegebene Maßnahmen vor. Sie kann keine Sendungen ändern.',
            )}
          </p>
        </div>
        <Button
          className="w-full sm:w-auto xl:w-full"
          disabled={
            !data?.canGenerate ||
            !fingerprint ||
            !sampleSize ||
            refreshing ||
            availability.isFetching ||
            generation.isPending
          }
          onClick={() => {
            if (!generation.isPending) generation.mutate()
          }}
        >
          {generation.isPending ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Sparkles size={16} />
          )}
          {generation.isPending
            ? t('Generating analysis…', 'Analyse läuft…')
            : t('Generate AI Analysis', 'KI-Analyse starten')}
        </Button>
      </div>
      {availability.isPending && <Skeleton rows={1} />}
      {availability.isError && (
        <ErrorNotice
          error={availability.error}
          retry={() => void availability.refetch()}
        />
      )}
      {quota && (
        <div
          className="mt-5 flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700"
          role="group"
          aria-label={t('Daily AI allowance', 'Tägliches KI-Kontingent')}
        >
          <p>
            <strong>
              {quota.userRemaining} {t('of', 'von')} {quota.userLimit}
            </strong>{' '}
            {t('personal requests remaining', 'persönlichen Anfragen übrig')}
          </p>
          <p>
            <strong>
              {quota.globalRemaining} {t('of', 'von')} {quota.globalLimit}
            </strong>{' '}
            {t('global requests remaining', 'gemeinsamen Anfragen übrig')}
          </p>
          <p className="text-slate-600">
            {t('Resets at 00:00 UTC', 'Zurücksetzung um 00:00 UTC')}
          </p>
        </div>
      )}
      {data && !data.canGenerate && (
        <div
          className="mt-4 flex gap-2 rounded-lg bg-blue-50 p-4 leading-6 text-blue-950"
          role="status"
        >
          <Info size={17} className="mt-1 shrink-0" />
          <p>
            {t(
              data.explanation,
              Object.hasOwn(aiMessages, data.code)
                ? aiMessages[data.code]!
                : data.explanation,
            )}
          </p>
        </div>
      )}
      {generation.isError && (
        <div className="mt-4">
          <ErrorNotice error={generation.error} />
        </div>
      )}
      {generation.isPending && (
        <p className="mt-4 text-sm text-slate-600" role="status">
          {t(
            'One explicit request is in progress. There are no automatic retries.',
            'Die KI-Anfrage läuft. Sie wird nicht automatisch wiederholt.',
          )}
        </p>
      )}
      {result && (
        <div className="mt-6 space-y-4">
          {changed && (
            <p
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
            >
              {t(
                'Operational data changed. This analysis describes an earlier snapshot. Review current findings before explicitly generating again.',
                'Die Daten haben sich geändert. Diese Analyse bezieht sich auf einen früheren Stand. Prüfen Sie die aktuellen Hinweise, bevor Sie eine neue Analyse starten.',
              )}
            </p>
          )}
          <div>
            <p className="font-semibold text-blue-800">
              {t(
                'AI-assisted suggestions · human review required',
                'KI-Empfehlungen · Bitte vor der Umsetzung prüfen',
              )}
            </p>
            <p className="mt-2 leading-6 text-slate-700">
              {t(result.summary, germanSummary(result.summary))}
            </p>
            <p className="mt-2 wrap-anywhere text-sm text-slate-600">
              {result.model} · {formatDate(result.generatedAtUtc)}
              {result.cached
                ? t(
                    ' · Cached result; no new provider request',
                    ' · Gespeichertes Ergebnis ohne erneute Anfrage',
                  )
                : ''}
            </p>
          </div>
          {result.recommendations.map((item) => (
            <article
              key={item.findingId}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center gap-3">
                <SeverityBadge severity={item.severity} />
                <Link
                  className="font-semibold text-teal-800 hover:underline"
                  to={`/shipments/${item.shipmentId}`}
                >
                  {item.shipmentNumber}
                </Link>
              </div>
              <p className="mt-3 text-slate-700">
                <strong className="block font-semibold">
                  {t('Verified fact:', 'Geprüfter Sachverhalt')}
                </strong>{' '}
                {t(
                  item.verifiedExplanation,
                  germanStatement(item.verifiedExplanation),
                )}
              </p>
              <p className="mt-2 text-slate-600">
                <strong className="block font-semibold">
                  {t('AI-selected suggestion:', 'KI-Empfehlung')}
                </strong>{' '}
                {t(item.suggestedAction, germanStatement(item.suggestedAction))}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
