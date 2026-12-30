// spec: specs/uplinq-candidate-discovery.plan.md
// seed: tests/16-ai-generated/seed.spec.ts
// Healed by the Playwright Healer agent: see ai/HEALER-LOG.md (H-01, H-02, H-04).

import { test, expect } from '../../../fixtures/test-fixtures';

test.describe('Application tracking', { tag: ['@ai-generated'] }, () => {
  test('a new application appears as Submitted on My Applications', async ({ candidatePage: page, openJob, confirmedResumeId }) => {
    expect(confirmedResumeId).toBeGreaterThan(0);
    await page.goto('/jobs/search');
    await page.getByRole('textbox', { name: 'Keywords' }).fill(openJob.title);

    // 1. Open the seeded job from search, click Apply for this Job, keep No cover letter and click Preview application
    await page.getByRole('link', { name: `View details of ${openJob.title}` }).click();
    await page.getByRole('link', { name: 'Apply for this Job', exact: true }).click();
    await page.getByRole('button', { name: 'Preview application' }).click();
    await expect(page.getByRole('heading', { name: 'Check your application' })).toBeVisible();

    // 2. Click Submit application
    await page.getByRole('button', { name: 'Submit application' }).click();
    await expect(page.getByRole('heading', { name: 'Application submitted' })).toBeVisible();

    // 3. Open My Applications from the sidebar
    await page.getByRole('link', { name: 'My Applications' }).click();
    const row = page.getByRole('row').filter({ has: page.getByRole('link', { name: openJob.title, exact: true }) });
    await expect(row).toBeVisible();
    await expect(row.getByRole('cell', { name: 'Submitted' })).toBeVisible();
  });
});
