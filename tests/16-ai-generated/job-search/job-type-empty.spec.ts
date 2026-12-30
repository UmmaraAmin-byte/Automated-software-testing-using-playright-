// spec: specs/uplinq-candidate-discovery.plan.md
// seed: tests/16-ai-generated/seed.spec.ts
// Healed by the Playwright Healer agent: see ai/HEALER-LOG.md (H-01, H-02, H-03).

import { test, expect } from '../../../fixtures/test-fixtures';

test.describe('Job search and filters', { tag: ['@ai-generated'] }, () => {
  test('job type filter with no matching jobs shows the empty state', async ({ candidatePage: page, openJob }) => {
    await page.goto('/jobs/search');

    // 1. Type the seeded job title into Keywords
    await page.getByRole('textbox', { name: 'Keywords' }).fill(openJob.title);
    await expect(page.getByText('1 job found')).toBeVisible();

    // 2. Choose Mid level in the Job type filter
    await page.getByLabel('Job type').selectOption('Mid level');
    await expect(page.getByText('No jobs found')).toBeVisible();
    await expect(page.getByRole('heading', { name: openJob.title })).toBeHidden();
  });
});
