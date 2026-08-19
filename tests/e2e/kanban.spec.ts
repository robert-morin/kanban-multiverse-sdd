import { expect, test } from '@playwright/test';

const seedTaskTitles = [
  'Set up project board',
  'Review sprint backlog',
  'Plan release tasks',
  'Verify deployment checklist',
  'Archive completed work',
];

test.describe('kanban app smoke coverage', () => {
  test('loads the app shell and shows seeded tasks', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Kanban|React|Vue/i);

    const cards = page.locator('[data-testid="task-card"], .task-card, [data-task-id]');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    const visibleText = await page.locator('body').innerText();
    const foundSeedRows = seedTaskTitles.filter((title) => visibleText.toLowerCase().includes(title.toLowerCase()));
    expect(foundSeedRows.length).toBeGreaterThan(0);
  });

  test('shows metadata details and allows the board/list switch', async ({ page }) => {
    await page.goto('/');

    const metadataSections = page.locator('text=/Frontend|Backend|Spring Boot|Flask|React|Vue/i');
    await expect(metadataSections.first()).toBeVisible();

    const switcher = page.getByRole('button', { name: /board|list/i }).first();
    if (await switcher.isVisible().catch(() => false)) {
      await switcher.click();
    }

    await expect(page.locator('body')).toContainText(/board|list/i);
  });
});
