import { expect, test } from '../../fixtures/test-fixtures'

/**
 * End-to-end with POM: the explainable matching engine ranks an applicant for the recruiter
 * (FR28, FR29). Uses the real Sentence Transformers model, so the first run downloads it.
 */
test.describe('POM: recruiter ranked applicants and review', { tag: ['@regression', '@pom', '@recruiter', '@matching'] }, () => {
  test('TC-E2E-11 applicant is ranked with a High match and an explanation', async ({ api, users, openJob, confirmedResumeId, rankedApplicants }) => {
    test.setTimeout(120_000)
    await api.apply(users.candidate.id, openJob.id, confirmedResumeId)
    await rankedApplicants.open(openJob.id)
    const row = rankedApplicants.row('Demo Candidate')
    // The match is computed in the background; auto-retrying assertion waits for it.
    await expect(row).toContainText('High', { timeout: 60_000 })
    await expect(row.getByRole('cell', { name: '1 covered, 0 partial, 0 missing' })).toHaveText('1 / 0 / 0')
    await row.getByRole('button', { name: 'Show explanation for Demo Candidate' }).click()
    await expect(rankedApplicants.page.getByText('Python (computer programming)').last()).toBeVisible()
  })

  test('TC-E2E-12 recruiter opens the application review and moves it to Screened', async ({ api, users, openJob, confirmedResumeId, rankedApplicants }) => {
    test.setTimeout(120_000)
    const application = await api.apply(users.candidate.id, openJob.id, confirmedResumeId, 'Cover letter from E2E')
    await rankedApplicants.open(openJob.id)
    await rankedApplicants.row('Demo Candidate').getByRole('link', { name: 'Demo Candidate' }).click()
    const page = rankedApplicants.page
    await page.waitForURL(`**/recruiter/applications/${application.id}`)
    await expect(page.getByText('Cover letter from E2E')).toBeVisible()
    const moved = page.waitForResponse((r) => r.url().endsWith(`/api/recruiter/applications/${application.id}/stage`))
    await page.getByRole('button', { name: /Screened|Move to/ }).first().click()
    const confirm = page.getByRole('dialog').or(page.getByRole('alertdialog'))
    if (await confirm.isVisible().catch(() => false)) await confirm.getByRole('button', { name: /Move|Confirm|Screened/ }).last().click()
    expect((await moved).status()).toBe(204)
    await expect(page.getByText('Screened').first()).toBeVisible()
  })
})
