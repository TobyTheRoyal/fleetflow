import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { setLanguage } from '@/lib/i18n'
import { renderPage } from '@/test/render'
import { json, mockApi } from '@/test/http'
import {
  assigned,
  customer,
  driver,
  event,
  shipment,
  vehicle,
  page,
} from '@/test/fixtures'
import { ShipmentForm } from './ShipmentForm'
import { StatusDialog } from './StatusDialog'
import { AssignmentDialog } from './AssignmentDialog'
import { ShipmentsPage } from './ShipmentsPage'
import { ShipmentTimeline } from './ShipmentTimeline'

afterEach(() => {
  act(() => setLanguage('en'))
  vi.unstubAllGlobals()
})

it('changes languages in an invalid form without discarding the draft or resubmitting', async () => {
  const fetch = mockApi(() => json(page([customer])))
  renderPage(<ShipmentForm />)
  await userEvent.type(screen.getByLabelText('Origin city'), 'Villach')
  await userEvent.click(screen.getByRole('button', { name: 'Create shipment' }))
  expect(await screen.findByText('Select a customer.')).toBeVisible()

  act(() => setLanguage('de'))
  expect(screen.getByLabelText('Ort (Abholung)')).toHaveValue('Villach')
  expect(screen.getByLabelText('Kunde')).toHaveAccessibleDescription(
    'Bitte wählen Sie einen Kunden aus.',
  )
  expect(
    screen.getByRole('button', { name: 'Sendung erstellen' }),
  ).toBeVisible()
  expect(
    fetch.mock.calls.every(([, options]) => options.method === 'GET'),
  ).toBe(true)
  act(() => setLanguage('en'))
  expect(screen.getByLabelText('Origin city')).toHaveValue('Villach')
  expect(screen.getByText('Select a customer.')).toBeVisible()
})

it('displays German filters and localized numbers while preserving status values in the URL', async () => {
  setLanguage('de')
  mockApi((path) =>
    json(path.includes('customers') ? page([customer]) : page([shipment])),
  )
  renderPage(<ShipmentsPage />)
  await screen.findByRole('link', { name: shipment.shipmentNumber })
  expect(screen.getByText(/200,5 kg · 3 Paletten/)).toBeVisible()
  await userEvent.selectOptions(
    screen.getByLabelText('Nach Status filtern'),
    'Unterwegs',
  )
  await userEvent.click(screen.getByRole('button', { name: 'Filter anwenden' }))
  expect(screen.getByTestId('location')).toHaveTextContent('status=InTransit')
})

it('submits the stable status and original reason through a localized confirmation', async () => {
  setLanguage('de')
  const fetch = mockApi(() =>
    json({ ...assigned, status: 'Planned', version: 3 }),
  )
  renderPage(
    <StatusDialog shipment={assigned} target="Planned" close={vi.fn()} />,
  )
  await userEvent.type(
    screen.getByLabelText('Begründung (optional)'),
    'Abholung bestätigt',
  )
  await userEvent.click(screen.getByRole('button', { name: 'Sendung planen' }))
  const request = fetch.mock.calls.find(
    ([, options]) => options.method === 'POST',
  )?.[1]
  expect(JSON.parse(String(request?.body))).toEqual({
    version: assigned.version,
    status: 'Planned',
    reason: 'Abholung bestätigt',
  })
})

it('translates generated activity text while preserving the operator’s original message', async () => {
  setLanguage('de')
  const reason = 'Driver TEST-123; vehicle XX-13.'
  mockApi(() =>
    json(
      page([
        {
          ...event,
          eventType: 'AssignmentChanged',
          message: reason,
          newStatus: null,
        },
        {
          ...event,
          id: '50000000-0000-4000-8000-000000000002',
          eventType: 'StatusChanged',
          oldStatus: 'Planned',
          newStatus: 'InTransit',
          message: reason,
        },
      ]),
    ),
  )
  renderPage(<ShipmentTimeline id={shipment.id} />)
  expect(await screen.findByText('Geplant → Unterwegs')).toBeVisible()
  expect(screen.getByText('Fahrer TEST-123 · Fahrzeug XX-13')).toBeVisible()
  expect(screen.getByText(reason)).toBeVisible()
})

it('keeps German assignment feedback tied to the server code and preserves the selected IDs', async () => {
  setLanguage('de')
  const close = vi.fn()
  mockApi((path, options) =>
    options.method === 'POST'
      ? json(
          {
            code: 'assignment_overlap',
            detail:
              'The driver or vehicle is reserved for an overlapping active shipment.',
          },
          409,
        )
      : json(path.includes('drivers') ? page([driver]) : page([vehicle])),
  )
  renderPage(<AssignmentDialog shipment={assigned} close={close} />)
  await screen.findByRole('option', { name: /Verfügbar/ })
  await userEvent.click(
    screen.getByRole('button', { name: 'Zuweisung speichern' }),
  )
  expect(await screen.findByRole('alert')).toHaveTextContent(/reserviert/)
  expect(screen.getByLabelText('Fahrer')).toHaveValue(driver.id)
  expect(screen.getByLabelText('Fahrzeug')).toHaveValue(vehicle.id)
  expect(close).not.toHaveBeenCalled()
})

it('retains the selected customer when its option finishes loading and the locale changes', async () => {
  mockApi(() => json(page([customer])))
  renderPage(<ShipmentForm initial={shipment} />)
  await screen.findByRole('option', { name: 'Select a customer' })
  expect(screen.getByLabelText('Customer')).toHaveValue(customer.id)
  act(() => setLanguage('de'))
  expect(screen.getByLabelText('Kunde')).toHaveValue(customer.id)
})
