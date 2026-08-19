import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Phase N accessibility and responsive checks', () => {
  test('has no critical accessibility violations on desktop and mobile', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter((violation) => violation.impact === 'critical');
    expect(critical, critical.map((violation) => `${violation.id}: ${violation.help}`).join('\n')).toEqual([]);
  });

  test('keeps primary controls reachable by keyboard and restores modal focus', async ({ page }) => {
    await page.goto('/');
    const newTaskButton = page.getByRole('button', { name: /new task/i });
    await expect(newTaskButton).toBeVisible();
    await newTaskButton.focus();
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog', { name: /create task/i });
    await expect(dialog).toBeVisible();
    await expect(page.locator('#task-title')).toBeFocused();
    await page.getByRole('button', { name: /cancel|close/i }).first().click();
    await expect(newTaskButton).toBeFocused();
  });

  test('does not overflow at the supported mobile viewport', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.getByRole('button', { name: /new task/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const dialogFits = await dialog.evaluate((element) => element.getBoundingClientRect().width <= window.innerWidth);
    expect(dialogFits).toBe(true);
  });
});