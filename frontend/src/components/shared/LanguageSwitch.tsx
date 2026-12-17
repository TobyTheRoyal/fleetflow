import { setLanguage, useI18n } from '@/lib/i18n'
export function LanguageSwitch() {
  const { language, t } = useI18n()
  return (
    <div
      role="group"
      aria-label={t('Language', 'Sprache')}
      className="language-switch"
    >
      {(['de', 'en'] as const).map((code) => (
        <button
          type="button"
          key={code}
          lang={code}
          aria-label={code === 'de' ? 'DE – Deutsch' : 'EN – English'}
          title={code === 'de' ? 'Deutsch' : 'English'}
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
