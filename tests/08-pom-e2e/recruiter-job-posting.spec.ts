import { expect, test } from '../../fixtures/test-fixtures'
import { uniq } from '../../utils/api-client'

/** End-to-end with the Page Object Model: recruiter manages job postings (FR26, FR27). */
test.describe('POM: recruiter job postings', { tag: ['@regression', '@pom', '@recruiter'] }, () => {
  test('TC-E2E-01 recruiter publishes a job with required and preferred skills', async ({ jobForm, jobPostings, api, users }) => {
    const title = uniq('POM Data Analyst Intern')
    await jobForm.goto()
    await jobForm.fill({
      title,
      department: 'Data',
      location: 'Lahore (on-site)',
      jobType: 'Internship',
      openings: '2',
      description: 'Analyse data and build dashboards.',
      requiredSkills: ['sql'],
      preferredSkills: ['python'],
      minExperience: '1',
      education: "Bachelor's degree",
    })
    const { status, body } = await jobForm.publish()
    expect(status).toBe(201)
    expect(body.requirements).toHaveLength(4)
    await jobPostings.page.waitForURL('**/recruiter/jobs')
    await jobPostings.searchFor(title)
    await expect(jobPostings.jobRow(title)).toContainText('Open')
    await api.archiveJob(users.recruiter.id, body.id)
  })

  test('TC-E2E-02 recruiter edits an open job and the change is saved', async ({ jobPostings, jobForm, openJob }) => {
    await jobPostings.goto()
    await jobPostings.searchFor(openJob.title)
    await jobPostings.page.getByRole('link', { name: `Edit ${openJob.title}` }).click()
    await expect(jobForm.heading).toHaveText('Edit job posting')
    await jobForm.location.fill('Karachi (hybrid)')
    const saved = jobForm.page.waitForResponse((r) => r.url().endsWith(`/api/recruiter/jobs/${openJob.id}`) && r.request().method() === 'PUT')
    await jobForm.page.getByRole('button', { name: /Save/ }).click()
    expect((await saved).status()).toBe(200)
    await expect(jobPostings.page.getByText(`“${openJob.title}” was saved.`)).toBeVisible()
  })

  test('TC-E2E-03 recruiter filters postings by status', async ({ jobPostings, openJob }) => {
    await jobPostings.goto()
    await jobPostings.filterByStatus('Open')
    await jobPostings.searchFor(openJob.title)
    await expect(jobPostings.jobRow(openJob.title)).toBeVisible()
    await jobPostings.filterByStatus('Archived')
    await expect(jobPostings.page.getByText('Try a different title or status.')).toBeVisible()
  })
})
