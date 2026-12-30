import { expect, test } from '../../fixtures/test-fixtures'

/** Navigation: goto, links, sidebar menus per role, back, forward, reload and 404. */
test.describe('Navigation', { tag: ['@smoke', '@navigation'] }, () => {
  test('TC-NAV-01 landing page links open the demo and the screen map', async ({ landing, page }) => {
    await landing.goto()
    await landing.seeAllScreens.click()
    await expect(page).toHaveURL(/\/screens$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/$/)
    await page.goForward()
    await expect(page).toHaveURL(/\/screens$/)
  })

  test('TC-NAV-02 recruiter sidebar navigates between built screens', async ({ jobPostings }) => {
    const page = jobPostings.page
    await jobPostings.goto()
    await jobPostings.openFromSidebar('Pipeline')
    await expect(page).toHaveURL(/\/recruiter\/pipeline$/)
    await jobPostings.openFromSidebar('Job Postings')
    await expect(page).toHaveURL(/\/recruiter\/jobs$/)
    await jobPostings.postNewJob.click()
    await expect(page).toHaveURL(/\/recruiter\/jobs\/new$/)
    await page.getByRole('link', { name: '← Job postings' }).click()
    await expect(page).toHaveURL(/\/recruiter\/jobs$/)
  })

  test('TC-NAV-03 candidate sidebar shows the candidate workspace', async ({ resumes }) => {
    const page = resumes.page
    await resumes.goto()
    await expect(resumes.sidebar).toContainText('Candidate workspace')
    for (const [label, url] of [
      ['Find Jobs', /\/jobs\/search$/],
      ['Recommendations', /\/recommendations$/],
      ['My Applications', /\/applications$/],
      ['My Resumes', /\/resumes$/],
    ] as const) {
      await resumes.openFromSidebar(label)
      await expect(page).toHaveURL(url)
    }
  })

  test('TC-NAV-04 reload keeps the screen and an unknown route shows Not Found', async ({ taxonomy }) => {
    const page = taxonomy.page
    await taxonomy.goto()
    await page.reload()
    await expect(taxonomy.heading).toHaveText('Skill taxonomy')
    await page.goto('/this-page-does-not-exist')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/not found|doesn’t exist|does not exist/i)
  })
})
