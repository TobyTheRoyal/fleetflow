import { Temporal } from '@js-temporal/polyfill'
import { getLanguage } from './i18n'
export const TIME_ZONE = 'Europe/Vienna'
function formatters(locale: string) {
  return {
    number: new Intl.NumberFormat(locale),
    date: new Intl.DateTimeFormat(locale, {
      timeZone: TIME_ZONE,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }
}
const localized = { en: formatters('en-GB'), de: formatters('de-AT') }
export function formatDate(value: string | null) {
  const language = getLanguage()
  return value
    ? localized[language].date.format(new Date(value))
    : language === 'de'
      ? 'Nicht erfasst'
      : 'Not recorded'
}
export function localInput(value: string) {
  return Temporal.Instant.from(value)
    .toZonedDateTimeISO(TIME_ZONE)
    .toPlainDateTime()
    .toString({ smallestUnit: 'minute' })
}
export function toUtc(value: string, original?: string) {
  if (original && localInput(original) === value) return original
  return Temporal.PlainDateTime.from(value)
    .toZonedDateTime(TIME_ZONE, { disambiguation: 'reject' })
    .toInstant()
    .toString()
}
export function isOverdue(
  shipment: { status: string; deliveryDeadlineUtc: string },
  now = Date.now(),
) {
  return (
    !['Delivered', 'Cancelled'].includes(shipment.status) &&
    new Date(shipment.deliveryDeadlineUtc).getTime() < now
  )
}
export const number = {
  format: (value: number) => localized[getLanguage()].number.format(value),
}
export const kilograms = (weight: number) => `${number.format(weight)} kg`
