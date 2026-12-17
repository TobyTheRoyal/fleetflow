import { resourceMessages } from '@/components/shared/resource-messages'
import { shipmentMessages } from '@/features/shipments/messages'
import { aiMessages } from '@/features/insights/messages'
import { ApiError } from './api'
import type { Language } from './i18n'

// These keys are stable API codes. Keep the original error in the query cache
// so changing the display language never requires repeating a request.
const problems: Record<string, string> = {
  ...aiMessages,
  account_changed:
    'Das aktive Konto hat sich geändert. Melden Sie sich erneut an.',
  authentication_required: 'Melden Sie sich an, um fortzufahren.',
  forbidden: 'Sie haben keine Berechtigung für diese Aktion.',
  invalid_credentials:
    'E-Mail-Adresse oder Passwort ist falsch. Versuchen Sie es erneut oder wenden Sie sich an Ihre Administration.',
  login_rate_limited:
    'Zu viele Anmeldeversuche. Bitte versuchen Sie es später erneut.',
  csrf_invalid:
    'Die Sicherheitsprüfung ist fehlgeschlagen. Aktualisieren Sie Ihre Sitzung und versuchen Sie es erneut.',
  csrf_unavailable:
    'Die Sitzung konnte nicht geprüft werden. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  demo_capacity:
    'Alle Plätze für diesen Modus sind belegt. Wählen Sie den anderen Modus oder versuchen Sie es später erneut.',
  demo_unavailable:
    'Die Demo konnte nicht vorbereitet werden. Es wurde keine Sitzung gestartet.',
  demo_busy:
    'Die Demo ist gerade ausgelastet. Bitte versuchen Sie es gleich noch einmal.',
  demo_expired: 'Ihre Demo ist abgelaufen. Starten Sie eine neue Sitzung.',
  demo_already_active:
    'Beenden Sie Ihre laufende Demo, bevor Sie eine neue starten.',
  demo_write_budget:
    'Das Änderungslimit für diese Demo ist erreicht. Sie können weiterhin alle Daten ansehen.',
  demo_entry_rate_limited:
    'Zu viele Versuche. Bitte warten Sie, bevor Sie eine neue Demo starten.',
  invalid_demo_mode: 'Wählen Sie den Lesemodus oder die interaktive Demo.',
  dependency_unavailable:
    'Die Datenbank ist vorübergehend nicht erreichbar. Bitte versuchen Sie es gleich noch einmal.',
  invalid_response:
    'Die Antwort des Servers war unerwartet. Bitte laden Sie die Seite neu.',
  unknown_write_outcome:
    'Die Änderung konnte nicht bestätigt werden. Prüfen Sie den gespeicherten Stand, bevor Sie erneut senden.',
  network_error:
    'FleetFlow ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
  invalid_request: 'Prüfen Sie die markierten Felder und die Pflichtangaben.',
  invalid_input:
    'Bitte prüfen Sie Ihre Eingaben und die zulässige Länge der Felder.',
  invalid_weight:
    'Das Gewicht muss positiv sein und darf höchstens zwei Nachkommastellen haben.',
  invalid_timestamp: 'Bitte prüfen Sie Datum und Uhrzeit.',
  invalid_country:
    'Verwenden Sie einen gültigen Ländercode mit zwei Buchstaben, z. B. AT.',
  invalid_email: 'Geben Sie eine gültige E-Mail-Adresse ein.',
  invalid_role: 'Wählen Sie Administrator, Disponent oder Leser.',
  invalid_user:
    'Prüfen Sie, ob diese E-Mail-Adresse bereits verwendet wird und ob das Passwort alle Vorgaben erfüllt.',
  invalid_password:
    'Prüfen Sie Ihr bisheriges Passwort und die Vorgaben für das neue Passwort.',
  last_admin: 'Mindestens ein Administratorkonto muss aktiv bleiben.',
  self_deactivation: 'Sie können Ihr eigenes Konto nicht deaktivieren.',
  stale_version:
    'Die Sendung wurde zwischenzeitlich geändert. Laden Sie vor dem nächsten Versuch den aktuellen Stand.',
  not_found: 'Der angeforderte Eintrag ist nicht mehr verfügbar.',
  concurrent_operation:
    'Die Daten wurden gleichzeitig geändert. Laden Sie den aktuellen Stand und versuchen Sie es erneut.',
  duplicate_value: 'Ein Datensatz mit diesem Wert ist bereits vorhanden.',
  resource_in_use:
    'Diese Änderung würde eine laufende Zuweisung ungültig machen. Prüfen Sie zuerst die aktiven Sendungen.',
  assignment_required:
    'Weisen Sie zuerst einen geeigneten Fahrer und ein Fahrzeug zu.',
  driver_inactive: 'Der gewählte Fahrer ist inaktiv.',
  vehicle_unavailable: 'Das gewählte Fahrzeug ist nicht verfügbar.',
  vehicle_overloaded:
    'Das Gewicht übersteigt die Nutzlast des gewählten Fahrzeugs.',
  assignment_overlap:
    'Fahrer oder Fahrzeug sind in diesem Zeitraum bereits für eine andere aktive Sendung reserviert.',
  assignment_locked:
    'Die Zuweisung lässt sich nur bei Entwürfen und geplanten Sendungen ändern.',
  assignment_unchanged:
    'Dieser Fahrer und dieses Fahrzeug sind bereits zugewiesen.',
  invalid_transition:
    'Dieser Statuswechsel ist nicht möglich. Prüfen Sie den aktuellen Sendungsstatus.',
  invalid_delivery_time:
    'Die Zustellung darf nicht vor der tatsächlichen Abholung liegen.',
  shipment_locked:
    'Nur Entwürfe und geplante Sendungen können bearbeitet werden.',
  fields_locked:
    'Nach der Planung lässt sich nur die Beschreibung der Ladung ändern.',
  details_unchanged: 'Es gibt keine Änderungen an der Sendung.',
  invalid_address: 'Geben Sie die Abhol- und die Lieferadresse an.',
  invalid_schedule: 'Die Lieferfrist muss nach der Abholung liegen.',
  invalid_pallet_count: 'Die Palettenanzahl darf nicht negativ sein.',
  invalid_pagination:
    'Prüfen Sie die Seitennummer und die Anzahl der Einträge pro Seite.',
}
const validation: Record<string, string> = {
  ...shipmentMessages,
  ...resourceMessages,
  'Enter a valid email address.': 'Geben Sie eine gültige E-Mail-Adresse ein.',
  'Enter your password.': 'Geben Sie Ihr Passwort ein.',
  'A required value is missing, invalid, or outside its allowed range.':
    'Prüfen Sie diese Pflichtangabe und den zulässigen Wertebereich.',
}
export function validationMessage(text: string, language: Language) {
  if (language === 'en') return text
  if (Object.hasOwn(validation, text)) return validation[text]!
  if (Object.hasOwn(problems, text)) return problems[text]!
  const limit =
    /^(?:Too big: expected string to have <=|Use at most )(\d+)/.exec(text)
  if (limit) return `Verwenden Sie höchstens ${limit[1]} Zeichen.`
  return 'Bitte prüfen Sie die Eingabe in diesem Feld.'
}
export function errorMessage(error: unknown, language: Language) {
  if (language === 'en')
    return error instanceof Error
      ? error.message
      : 'The request could not be completed.'
  if (error instanceof ApiError) {
    if (Object.hasOwn(validation, error.message))
      return validation[error.message]!
    if (Object.hasOwn(problems, error.code)) return problems[error.code]!
    if (error.status === 403)
      return 'Sie haben keine Berechtigung für diese Aktion.'
    if (error.status === 429)
      return 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.'
    if (error.status === 503 || error.status === 502)
      return 'Der Dienst ist vorübergehend nicht erreichbar. Bitte versuchen Sie es gleich noch einmal.'
  }
  return 'Die Anfrage konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.'
}
