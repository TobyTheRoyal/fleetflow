import { test, expect } from './infra/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Austrian German on first visit', () => {
  test.use({ locale: 'de-AT' })
  test('the language follows the browser until a visitor chooses a preference', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: 'Betriebsübersicht' }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'DE – Deutsch' }),
    ).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Control+k')
    const search = page.getByRole('search').getByRole('textbox')
    await expect(search).toBeFocused()
    await search.fill('Graz')
    await search.press('Enter')
    await expect(
      page.getByLabel('Sendungen suchen', { exact: true }),
    ).toHaveValue('Graz')
    await page.getByRole('button', { name: 'EN – English' }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(
      page.getByLabel('Search shipments', { exact: true }),
    ).toHaveValue('Graz')
  })
})

test('language changes persist across reloads and tabs without losing a draft or changing filter values', async ({
  page,
  context,
}) => {
  await page.goto('/shipments/new')
  await page.getByLabel('Origin city', { exact: true }).fill('Villach')
  await page
    .getByRole('button', { name: 'Create shipment', exact: true })
    .click()
  await expect(
    page.getByText('Select a customer.', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Deutsch' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  await expect(page.getByLabel('Ort (Abholung)', { exact: true })).toHaveValue(
    'Villach',
  )
  await expect(
    page.getByText('Bitte wählen Sie einen Kunden aus.'),
  ).toBeVisible()
  const other = await context.newPage()
  await other.goto('/shipments?status=Draft')
  await expect(other.getByLabel('Nach Status filtern')).toHaveValue('Draft')
  await other.reload()
  await expect(
    other.getByRole('heading', { name: 'Sendungen', exact: true }),
  ).toBeVisible()
  await other.getByRole('button', { name: 'English' }).click()
  await expect(other.getByLabel('Filter by status')).toHaveValue('Draft')
  await expect(other).toHaveURL(/status=Draft/)
  await page.bringToFront()
  await expect(page.getByLabel('Origin city', { exact: true })).toHaveValue(
    'Villach',
  )
  await other.close()
})
test('German navigation, status filters and mobile shipment cards are accessible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Deutsch' }).click()
  await expect(
    page.getByRole('heading', { name: 'Betriebsübersicht' }),
  ).toBeVisible()
  await page
    .getByRole('link', { name: /Unterwegs/ })
    .first()
    .click()
  await expect(page).toHaveURL(/status=InTransit/)
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.locator('tbody .status-badge').first()).toHaveText(
    'Unterwegs',
  )
  await expect(
    page.getByRole('link', { name: /Sendung öffnen/ }).first(),
  ).toBeVisible()
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([])
  for (const width of [320, 390, 820]) {
    await page.setViewportSize({ width, height: 844 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  await page.getByRole('button', { name: 'Navigation öffnen' }).click()
  await page.getByRole('link', { name: 'Fahrzeuge', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Fahrzeuge', exact: true }),
  ).toBeVisible()
})
