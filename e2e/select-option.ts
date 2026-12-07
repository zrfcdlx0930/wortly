import type { Locator } from '@playwright/test'

export async function chooseOption(control: Locator, label: string) {
  await control.click()
  const menuId = await control.getAttribute('aria-controls')
  await control
    .page()
    .locator(`[id="${menuId}"]`)
    .getByRole('option', { name: label, exact: true })
    .click()
}
