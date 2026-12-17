import { afterEach, expect, it, vi } from 'vitest'
import { getLanguage, preferredLanguage, setLanguage } from './i18n'
import { formatDate, kilograms, localInput, toUtc } from './dates'
import { errorMessage } from './messages'
import { ApiError } from './api'

afterEach(() => {
  vi.restoreAllMocks()
  setLanguage('en')
  localStorage.removeItem('fleetflow.language')
})

it('uses a supported preference, then the browser language, then English', () => {
  expect(preferredLanguage(null, 'de-AT')).toBe('de')
  expect(preferredLanguage('en', 'de-CH')).toBe('en')
  expect(preferredLanguage('de', 'en-GB')).toBe('de')
  expect(preferredLanguage('unsupported', 'fr')).toBe('en')
})
it('keeps the language usable when storage is disabled', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage disabled')
  })
  setLanguage('de')
  expect(getLanguage()).toBe('de')
  expect(document.documentElement.lang).toBe('de')
})
it('updates dates and weights but preserves Vienna input and UTC payloads', () => {
  const utc = '2026-03-15T09:30:00Z'
  const input = localInput(utc)
  const english = formatDate(utc)
  expect(kilograms(1.75)).toBe('1.75 kg')
  setLanguage('de')
  expect(kilograms(1.75)).toBe('1,75 kg')
  expect(formatDate(utc)).not.toBe(english)
  expect(formatDate(utc)).toContain('10:30')
  expect(localInput(utc)).toBe(input)
  expect(toUtc(input)).toBe(utc)
})
it('translates known server errors by code, including login, quota and uncertain writes', () => {
  const error = new ApiError('Original message', 401, 'invalid_credentials')
  expect(errorMessage(error, 'en')).toBe(error.message)
  expect(errorMessage(error, 'de')).toContain('Passwort')
  expect(
    errorMessage(new ApiError('Alert', 429, 'demo_entry_rate_limited'), 'de'),
  ).toContain('Zu viele Versuche')
  expect(
    errorMessage(new ApiError('Unknown', 0, 'unknown_write_outcome'), 'de'),
  ).toContain('gespeicherten Stand')
})
