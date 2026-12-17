/** Keep schema issue strings stable so existing errors translate in an open form. */
export const shipmentMessages: Record<string, string> = {
  'Select a driver.': 'Bitte wählen Sie einen Fahrer aus.',
  'Select a vehicle.': 'Bitte wählen Sie ein Fahrzeug aus.',
  'Select a customer.': 'Bitte wählen Sie einen Kunden aus.',
  'Street is required.': 'Bitte geben Sie die Straße und Hausnummer ein.',
  'City is required.': 'Bitte geben Sie den Ort ein.',
  'Postcode is required.': 'Bitte geben Sie die Postleitzahl ein.',
  'Use at most 20 characters.': 'Bitte geben Sie höchstens 20 Zeichen ein.',
  'Use at most 100 characters.': 'Bitte geben Sie höchstens 100 Zeichen ein.',
  'Use at most 200 characters.': 'Bitte geben Sie höchstens 200 Zeichen ein.',
  'Use at most 1000 characters.':
    'Bitte geben Sie höchstens 1.000 Zeichen ein.',
  'Use a two-letter country code, for example AT.':
    'Geben Sie einen Ländercode mit zwei Buchstaben ein, z. B. AT.',
  'Use a valid ISO 3166-1 alpha-2 country code.':
    'Bitte geben Sie einen gültigen Ländercode ein, z. B. AT für Österreich.',
  'Pickup time is required.': 'Bitte geben Sie die Abholzeit ein.',
  'Delivery deadline is required.': 'Bitte geben Sie die Lieferfrist ein.',
  'Enter a valid cargo weight.': 'Bitte geben Sie ein gültiges Gewicht ein.',
  'Cargo weight must be greater than zero.':
    'Das Gewicht muss größer als null sein.',
  'Cargo weight cannot exceed 9,999,999,999.99 kg.':
    'Das Gewicht darf 9.999.999.999,99 kg nicht überschreiten.',
  'Use at most two decimal places.':
    'Verwenden Sie höchstens zwei Nachkommastellen.',
  'Enter a valid pallet count.':
    'Bitte geben Sie eine gültige Palettenanzahl ein.',
  'Use a whole number.': 'Bitte geben Sie eine ganze Zahl ein.',
  'Pallet count cannot be negative.':
    'Die Palettenanzahl darf nicht negativ sein.',
  'Choose an unambiguous local time in Europe/Vienna. This time may not exist or may occur twice during a clock change.':
    'Wählen Sie eine eindeutige Wiener Ortszeit. Bei der Zeitumstellung kann eine Uhrzeit ausfallen oder zweimal vorkommen.',
  'Choose an unambiguous local time in Europe/Vienna.':
    'Wählen Sie eine gültige, eindeutige Wiener Ortszeit.',
  'Delivery deadline must be after pickup.':
    'Die Lieferfrist muss nach der Abholung liegen.',
  'Cargo weight must be positive, fit decimal(12,2), and have at most two decimal places.':
    'Geben Sie ein Gewicht von 0,01 bis 9.999.999.999,99 kg mit höchstens zwei Nachkommastellen ein.',
  'A valid timestamp is required.':
    'Bitte geben Sie ein gültiges Datum mit Uhrzeit ein.',
  'An event cannot precede the last shipment update.':
    'Ein Ereignis darf nicht vor der letzten Änderung der Sendung liegen.',
  "Cargo weight exceeds the selected vehicle's maximum payload.":
    'Das Gewicht übersteigt die Nutzlast des gewählten Fahrzeugs.',
}
