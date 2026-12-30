// RAW output of: npx playwright codegen --target=playwright-test --load-storage=.auth/administrator.json --viewport-size=1100,800 http://localhost:5173/admin/skills
// Recorded on 20 Dec 2026. Kept unchanged except for these comment lines and the test title/tags, for comparison with the refactored version.
import { test, expect } from '@playwright/test';

test.use({
  storageState: '.auth/administrator.json',
  viewport: {
    height: 800,
    width: 1100
  }
});

test('CG-01 recorded: search skills and open then cancel Add skill', { tag: ['@codegen'] }, async ({ page }) => {
  await page.goto('http://localhost:5173/admin/skills');
  await page.getByRole('textbox', { name: 'Search' }).click();
  await page.getByRole('textbox', { name: 'Search' }).fill('Python');
  await page.getByText('Changes to the taxonomy').click();
  await expect(page.getByRole('cell', { name: 'Python (computer programming)ESCO' })).toBeVisible();
  await page.getByRole('button', { name: 'Add skill' }).click();
  await page.getByRole('textbox', { name: 'Name' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Codegen demo skill');
  await page.getByRole('combobox', { name: 'Category' }).click();
  await page.getByRole('combobox', { name: 'Category' }).fill('Testing and quality');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('link', { name: 'Activity Log' }).click();
});