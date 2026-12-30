import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Auto-waiting and synchronization. Playwright waits for elements to be actionable on its own;
 * waitForResponse and waitForURL synchronize with the backend and with route changes.
 */
test.describe('Auto-waiting and synchronization', { tag: ['@regression', '@sync'] }, () => {
  test('TC-SYN-01 waitForResponse: job search waits for the discovery API', async ({ jobSearch, openJob }) => {
    await jobSearch.goto()
    const response = await jobSearch.searchKeywords(openJob.title)
    expect(response.status()).toBe(200)
    const body = await response.json()
    expect(body.items.some((j: { title: string }) => j.title === openJob.title)).toBeTruthy()
    await expect(jobSearch.result(openJob.title)).toBeVisible()
  })

  test('TC-SYN-02 waitForURL: publishing a job redirects to the postings list', async ({ jobForm, jobPostings }) => {
    await jobForm.goto()
    const title = `Sync demo ${Date.now()}`
    await jobForm.fill({ title, location: 'Lahore', jobType: 'Internship', description: 'Sync test', requiredSkills: ['python'] })
    const [{ status, body }] = await Promise.all([
      jobForm.publish(),
      jobForm.page.waitForURL('**/recruiter/jobs'),
    ])
    expect(status).toBe(201)
    await expect(jobPostings.page.getByText(`“${title}” was published.`)).toBeVisible()
    await jobPostings.expectJobListed(title)
    // cleanup
    await jobForm.page.request.post(`/api/recruiter/jobs/${body.id}/archive`, { headers: { 'X-User-Id': '2' } })
  })

  test('TC-SYN-03 auto-waiting: resume status moves from Processing without manual sleeps', async ({ resumes }) => {
    await resumes.goto()
    await resumes.upload('test-data/synthetic-resume.docx')
    // toContainText retries until the background parser finishes (no waitForTimeout).
    await resumes.expectStatus('synthetic-resume', 'Review needed')
  })

  test('TC-SYN-04 waitForLoadState and locator.waitFor on a data-heavy page', async ({ taxonomy }) => {
    await taxonomy.page.goto(taxonomy.path)
    await taxonomy.page.waitForLoadState('networkidle')
    await taxonomy.table.getByRole('row').nth(5).waitFor({ state: 'visible' })
    await expect(taxonomy.table.getByRole('row')).not.toHaveCount(0)
  })
})
