// spec: specs/uplinq-candidate-discovery.plan.md
// seed: tests/16-ai-generated/seed.spec.ts
// Healed by the Playwright Healer agent: see ai/HEALER-LOG.md (H-01, H-02).

import { test, expect } from '../../../fixtures/test-fixtures';

test.describe('Job search and filters', { tag: ['@ai-generated'] }, () => {
  test('keyword search narrows results to the matching job', async ({ candidatePage: page, openJob }) => {
    await page.goto('/jobs/search');

    // 1. Type the seeded job title into the Keywords box
    await page.getByRole('textbox', { name: 'Keywords' }).fill(openJob.title);

    // The status line shows 1 job found
    await expect(page.getByText('1 job found')).toBeVisible();

    // A card with the seeded job title is shown
    await expect(page.getByRole('heading', { name: openJob.title })).toBeVisible();

    // The card lists its key skills, with Python among them
    const skills = page.getByRole('list', { name: `Key skills for ${openJob.title}` });
    await expect(skills).toBeVisible();
    await expect(skills.getByText('Python (computer programming)')).toBeVisible();
  });
});
