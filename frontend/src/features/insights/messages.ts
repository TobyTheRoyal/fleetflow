// Availability and generation use the same machine-readable API error codes.
export const aiMessages: Record<string, string> = {
  ai_disabled:
    'Die externe KI ist ausgeschaltet. Alle geprüften Hinweise bleiben verfügbar.',
  ai_not_authorized:
    'Dieses Konto ist für externe KI-Analysen nicht freigeschaltet.',
  ai_user_budget_exhausted:
    'Ihr persönliches Tageskontingent ist aufgebraucht. Es wird um 00:00 UTC zurückgesetzt.',
  ai_global_budget_exhausted:
    'Das gemeinsame Tageskontingent ist aufgebraucht. Es wird um 00:00 UTC zurückgesetzt.',
  ai_generation_in_progress:
    'Für dieses Konto läuft bereits eine KI-Analyse. Bitte warten Sie, bis sie abgeschlossen ist.',
  ai_provider_budget_exhausted:
    'Das kostenlose Tageskontingent von Cloudflare ist aufgebraucht. Bis 00:00 UTC bleiben weitere Anfragen gesperrt.',
  ai_paid_plan_required:
    'Cloudflare verlangt für diese Anfrage einen kostenpflichtigen Tarif. FleetFlow wechselt weder das Modell noch den Tarif.',
  ai_provider_cooldown:
    'Nach einem Fehler pausiert FleetFlow die Anfragen an den Anbieter. Bitte versuchen Sie es später erneut.',
  ai_provider_unsupported:
    'FleetFlow unterstützt derzeit nur Cloudflare Workers AI.',
  ai_model_unavailable:
    'Das konfigurierte KI-Modell ist derzeit nicht für die kostenlose Nutzung verfügbar oder freigegeben. Es wird kein Ersatzmodell verwendet.',
  ai_free_tier_unverified:
    'Die Freigabe für den kostenlosen Tarif fehlt oder ist abgelaufen. Der Betreiber muss Modell, Tarif und Kontingente spätestens alle sieben Tage prüfen.',
  ai_usage_terms_unverified:
    'Der Betreiber muss die aktuellen Nutzungsbedingungen von Cloudflare und des KI-Modells prüfen.',
  ai_fictional_data_unconfirmed:
    'Für externe KI-Analysen muss bestätigt sein, dass alle Daten fiktiv sind.',
  ai_credentials_missing:
    'Auf dem Server fehlen gültige Cloudflare-Zugangsdaten.',
  ai_configuration_invalid:
    'Die konfigurierten Grenzwerte für KI-Anfragen liegen außerhalb des zulässigen Bereichs.',
  insights_changed:
    'Die Hinweise haben sich geändert. Prüfen Sie die aktualisierte Übersicht vor einer neuen Analyse.',
  ai_no_findings: 'Derzeit gibt es keine Hinweise für eine Analyse.',
  ai_input_too_large:
    'Die Datenmenge überschreitet das Limit für eine Analyse.',
  ai_timeout:
    'Die KI-Anfrage wurde abgebrochen oder hat das Zeitlimit überschritten. Der Versuch zählt zum Tageskontingent und wird nicht automatisch wiederholt.',
  ai_provider_unavailable:
    'Der KI-Anbieter ist vorübergehend nicht erreichbar. Die geprüften Hinweise bleiben verfügbar.',
  ai_invalid_output:
    'Die Antwort des KI-Modells war ungültig oder unvollständig und wurde verworfen.',
  ai_provider_rate_limited:
    'Cloudflare begrenzt derzeit die Anfragen. Es gibt keinen automatischen Wiederholungsversuch und keinen Wechsel zu einem kostenpflichtigen Tarif.',
  ai_model_changed:
    'Der Anbieter hat ein anderes Modell verwendet. Die Antwort wurde verworfen.',
}

// The API returns sentences from OperationalRules, including for AI-selected
// recommendations. Never infer an action from severity or translate user data.
const statements = new Map([
  [
    'The delivery deadline has passed and completion is not recorded.',
    'Die Lieferfrist ist abgelaufen. Eine Zustellung wurde bisher nicht erfasst.',
  ],
  [
    'The shipment is recorded as in transit after its delivery deadline.',
    'Die Lieferfrist ist abgelaufen. Die Sendung wird weiterhin als „Unterwegs“ geführt.',
  ],
  [
    'The delivery deadline is within the next 24 hours, including the current instant.',
    'Die Lieferung ist jetzt oder innerhalb der nächsten 24 Stunden fällig.',
  ],
  [
    'The pickup window has started; the shipment is still recorded as Planned. This alone does not prove a late pickup.',
    'Das Abholfenster hat begonnen. Die Sendung steht noch auf „Geplant“. Ob sich die Abholung verspätet, ist damit nicht geklärt.',
  ],
  [
    'Pickup is within 24 hours or has already started, and the Draft is missing a driver or vehicle.',
    'Das Abholfenster beginnt in den nächsten 24 Stunden oder hat bereits begonnen. Im Entwurf fehlt die Zuweisung eines Fahrers oder Fahrzeugs.',
  ],
  [
    'The selected driver or vehicle no longer satisfies current eligibility or payload requirements.',
    'Der zugewiesene Fahrer oder das Fahrzeug erfüllt die aktuellen Anforderungen an Verfügbarkeit oder Nutzlast nicht mehr.',
  ],
  [
    'Verify actual progress with the dispatcher before recording any operational change.',
    'Klären Sie den aktuellen Stand mit der Disposition, bevor Sie Änderungen erfassen.',
  ],
  [
    'Contact the responsible dispatcher to confirm the current situation; the cause is unknown.',
    'Fragen Sie bei der zuständigen Disposition nach dem aktuellen Stand. Die Ursache ist unbekannt.',
  ],
  [
    'Review the recorded pickup and delivery schedule with the operations team.',
    'Prüfen Sie die erfassten Abhol- und Liefertermine mit Ihrem Team.',
  ],
  [
    'Review eligible resources and confirm an assignment through the normal dispatch workflow.',
    'Prüfen Sie, welche Fahrer und Fahrzeuge infrage kommen, und bestätigen Sie die Zuweisung in der Sendung.',
  ],
  [
    'Review driver eligibility, vehicle availability and payload through the existing dispatch workflow.',
    'Prüfen Sie in der Disposition die Eignung des Fahrers sowie die Verfügbarkeit und Nutzlast des Fahrzeugs.',
  ],
])

export function germanStatement(text: string) {
  return statements.get(text) ?? text
}

// AiAnalysisService validates a selection of one or two of these exact
// sentence templates. Keep the original result intact if the API adds a new one.
const subjects = new Map([
  [
    'past delivery deadlines without recorded completion',
    'abgelaufene Lieferfristen ohne erfasste Zustellung',
  ],
  [
    'shipments recorded in transit past their deadlines',
    'überfällige Sendungen mit dem Status „Unterwegs“',
  ],
  [
    'delivery deadlines within the next 24 hours',
    'Liefertermine in den nächsten 24 Stunden',
  ],
  [
    'started pickup windows with status still Planned',
    'bereits begonnene Abholfenster bei Sendungen im Status „Geplant“',
  ],
  [
    'Draft shipments needing resource assignment',
    'Entwürfe mit fehlender Zuweisung',
  ],
  [
    'selected resources requiring eligibility review',
    'Zuweisungen, die geprüft werden müssen',
  ],
])

export function germanSummary(text: string) {
  const disclaimer = ' Delay causes and arrival times are unknown.'
  if (!text.endsWith(disclaimer)) return text
  const lines = text.slice(0, -disclaimer.length).split('. ')
  const translated: string[] = []
  for (const line of lines) {
    const match =
      /^The analysis sample contains (\d+) verified findings? for ([^.]+)\.?$/.exec(
        line,
      )
    if (!match?.[2]) return text
    const subject = subjects.get(match[2])
    if (!subject) return text
    const count = match[1]
    translated.push(
      `${count} ${count === '1' ? 'geprüften Hinweis' : 'geprüfte Hinweise'} auf ${subject}`,
    )
  }
  return `Die Stichprobe enthält ${translated.join(' und ')}. Ursachen für Verzögerungen und Ankunftszeiten sind unbekannt.`
}
