// Validation issues are translated at render time so open forms can change language.
export const resourceMessages: Record<string, string> = {
  'Company name is required.': 'Bitte geben Sie den Firmennamen ein.',
  'Contact name is required.':
    'Bitte geben Sie den Namen der Kontaktperson ein.',
  'A valid contact email address is required.':
    'Bitte geben Sie eine gültige E-Mail-Adresse für den Kontakt ein.',
  'Employee number is required.': 'Bitte geben Sie die Personalnummer ein.',
  'First name is required.': 'Bitte geben Sie den Vornamen ein.',
  'Last name is required.': 'Bitte geben Sie den Nachnamen ein.',
  'Plate number is required.': 'Bitte geben Sie das Kennzeichen ein.',
  'Enter a valid capacity.': 'Bitte geben Sie eine gültige Nutzlast ein.',
  'Capacity must be greater than zero.':
    'Die Nutzlast muss größer als null sein.',
  'Capacity cannot exceed 9,999,999,999.99 kg.':
    'Die Nutzlast darf 9.999.999.999,99 kg nicht überschreiten.',
  'Maximum payload must be positive, fit decimal(12,2), and have at most two decimal places.':
    'Geben Sie eine Nutzlast von 0,01 bis 9.999.999.999,99 kg mit höchstens zwei Nachkommastellen ein.',
  'A record with this unique value already exists.':
    'Dieser Wert ist bereits vergeben.',
  'A driver assigned to active shipments cannot be deactivated.':
    'Der Fahrer ist noch einer aktiven Sendung zugewiesen. Ändern Sie zuerst die Zuweisung.',
  "The change would invalidate an active shipment's vehicle assignment.":
    'Das Fahrzeug ist noch einer aktiven Sendung zugewiesen. Prüfen Sie die Nutzlast und Verfügbarkeit.',
  'Display name is required.': 'Bitte geben Sie einen Anzeigenamen ein.',
  'Enter your current password.': 'Bitte geben Sie Ihr aktuelles Passwort ein.',
  'Use at least 12 characters.': 'Verwenden Sie mindestens 12 Zeichen.',
  'The current password could not be verified. Try again later or contact an administrator.':
    'Das aktuelle Passwort konnte nicht bestätigt werden. Versuchen Sie es später erneut oder kontaktieren Sie die Administration.',
  'The password could not be changed. Use 12–128 characters, six distinct characters, uppercase, lowercase, a digit and a symbol.':
    'Das Passwort konnte nicht geändert werden. Verwenden Sie 12–128 Zeichen, davon mindestens 6 verschiedene, mit Groß- und Kleinbuchstaben, einer Ziffer und einem Sonderzeichen.',
  'Choose Admin, Dispatcher or Viewer.':
    'Wählen Sie Administrator, Disponent oder Leser.',
  'You cannot deactivate your own account.':
    'Sie können Ihr eigenes Konto nicht deaktivieren.',
  'At least one active administrator is required.':
    'Es muss mindestens einen aktiven Administrator geben.',
}
