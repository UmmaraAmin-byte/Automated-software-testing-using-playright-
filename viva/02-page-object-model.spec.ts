// VIVA TEST 2: PAGE OBJECT MODEL (POM)
// In POM every screen has a class (see e2e/pages/JobPostingFormPage.ts) that holds its locators
// and actions. The test below never uses a selector; it only calls page methods, so it reads like
// a user story. If the UI changes, only the page class is updated, not every test.
import { expect, test } from '../fixtures/test-fixtures'
import { uniq } from '../utils/api-client'

test.describe('Viva 2: Page Object Model', () => {
  // jobForm, jobPostings, api and users are CUSTOM FIXTURES (fixtures/test-fixtures.ts).
  // jobForm = JobPostingFormPage opened in a browser already signed in as the recruiter.
  test('TC-E2E-01 recruiter publishes a job with required and preferred skills', async ({ jobForm, jobPostings, api, users }) => {
    // uniq() adds a random suffix so parallel runs never clash on the same title.
    const title = uniq('POM Data Analyst Intern')

    await jobForm.goto() // opens /recruiter/jobs/new
    await jobForm.fill({ // one method fills the whole form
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

    // publish() clicks Publish AND waits for the real API reply (POST /api/recruiter/jobs).
    const { status, body } = await jobForm.publish()
    expect(status).toBe(201) // 201 Created
    expect(body.requirements).toHaveLength(4) // 2 skills + experience + education

    // After publishing, the app goes back to the list. The new job must be there with status Open.
    await jobPostings.page.waitForURL('**/recruiter/jobs')
    await jobPostings.searchFor(title)
    await expect(jobPostings.jobRow(title)).toContainText('Open')

    // Clean up: archive the job through the API so the database stays tidy.
    await api.archiveJob(users.recruiter.id, body.id)
  })
})
