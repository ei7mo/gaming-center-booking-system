import { test, expect } from '@playwright/test';

function nextHourValue() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

test('books a device and cancels it from the bookings page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your station is waiting.' })).toBeVisible();

  await page.getByLabel('Your name').fill('Playwright Tester');
  await page.getByLabel('Starts at').fill(nextHourValue());
  await page.getByLabel('Duration (hours)').fill('2');
  await page.getByRole('button', { name: 'Confirm booking' }).click();

  await expect(page.getByRole('status')).toContainText('confirmed');

  await page.getByRole('link', { name: 'Bookings' }).click();
  const row = page.locator('tbody tr', { hasText: 'Playwright Tester' }).first();
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('status')).toContainText('cancelled');
});

test('an admin can take a device offline and bring it back', async ({ page }) => {
  await page.goto('/admin');
  const row = page.locator('tbody tr', { hasText: 'NEXUS PC-02' }).first();

  await row.getByRole('button', { name: 'Mark maintenance' }).click();
  await expect(page.getByRole('status')).toContainText('maintenance');
  await expect(row.locator('.pill')).toHaveText('maintenance');

  await row.getByRole('button', { name: 'Mark available' }).click();
  await expect(row.locator('.pill')).toHaveText('available');
});
