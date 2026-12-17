import { useSyncExternalStore } from 'react'

export type Language = 'en' | 'de'
const preferenceKey = 'fleetflow.language'
export function preferredLanguage(
  saved: string | null,
  browser: string,
): Language {
  if (saved === 'en' || saved === 'de') return saved
  return /^de(?:-|$)/i.test(browser) ? 'de' : 'en'
}
function initialLanguage() {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(preferenceKey)
  } catch {
    // Private browsing may disable storage. Switching still works in memory.
  }
  return preferredLanguage(saved, navigator.language)
}
let current = initialLanguage()
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
function applyLanguage(language: Language) {
  document.documentElement.lang = language
  if (current === language) return
  current = language
  listeners.forEach((notify) => notify())
}
applyLanguage(current)
window.addEventListener('storage', (event) => {
  if (event.key === preferenceKey)
    applyLanguage(preferredLanguage(event.newValue, navigator.language))
})
export function setLanguage(language: Language) {
  applyLanguage(language)
  try {
    localStorage.setItem(preferenceKey, language)
  } catch {
    // The preference will last for this tab only.
  }
}

export const getLanguage = () => current
type Translation = {
  language: Language
  t: (english: string, german: string) => string
}
const dictionaries: Record<Language, Translation> = {
  en: { language: 'en', t: (english) => english },
  de: { language: 'de', t: (_english: string, german: string) => german },
} as const
export function useI18n() {
  return dictionaries[useSyncExternalStore(subscribe, getLanguage)]
}
