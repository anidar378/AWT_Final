import { test, expect } from '@playwright/test';

test('student1 can log in, create a reservation, and see it in the list', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="username"]', 'student1');
  await page.fill('input[name="password"]', 'pass1234');
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole('heading', { name: 'My Reservations' })).toBeVisible();

  await page.selectOption('select[name="eventID"]', 'EVT-101');
  await page.fill('input[name="seatsRequested"]', '1');
  await page.click('button:has-text("Reserve Seat")');

  await expect(page.getByText('Intro to AI Workshop (EVT-101)')).toBeVisible();
});
