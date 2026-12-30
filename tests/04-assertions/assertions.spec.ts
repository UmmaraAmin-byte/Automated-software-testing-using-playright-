import { expect, test } from '../../fixtures/test-fixtures'

/** Assertions: visibility, hidden, text, value, attribute, count, URL, enabled/disabled, soft. */
test.describe('Assertions', { tag: ['@regression', '@assertions'] }, () => {
  test('TC-ASR-01 toBeVisible, toBeHidden, toBeEnabled and toBeDisabled', async ({ jobPostings }) => {
    await jobPostings.goto()
    await expect(jobPostings.postNewJob).toBeVisible()
    await expect(jobPostings.page.getByRole('searchbox', { name: /Search \(available/ })).toBeDisabled()
    await expect(jobPostings.search).toBeEnabled()
    await expect(jobPostings.page.getByRole('dialog')).toBeHidden()
  })

  test('TC-ASR-02 toHaveText, toContainText, toHaveValue, toHaveAttribute and toHaveCount', async ({ jobForm }) => {
    await jobForm.goto()
    await expect(jobForm.heading).toHaveText('Post a new job')
    await expect(jobForm.openings).toHaveValue('1')
    await expect(jobForm.location).toHaveAttribute('placeholder', 'e.g. Lahore (on-site) or Remote')
    await expect(jobForm.jobType.locator('option')).toHaveCount(4)
    await expect(jobForm.form).toContainText('Recruitment options')
    await expect(jobForm.assessmentSwitch).not.toBeChecked()
  })

  test('TC-ASR-03 validation messages appear after an empty publish', async ({ jobForm }) => {
    await jobForm.goto()
    await jobForm.publishButton.click()
    await expect(jobForm.page.getByRole('alert')).toHaveText('Some fields need your attention. They are marked below.')
    await expect(jobForm.title).toHaveAttribute('aria-invalid', 'true')
    await expect(jobForm.page.getByText('Enter a job title.')).toBeVisible()
    await expect(jobForm.page.getByText('Choose a job type.')).toBeVisible()
    await expect(jobForm.page.getByText('Add at least one required skill to publish.')).toBeVisible()
    await expect(jobForm.page).toHaveURL(/\/recruiter\/jobs\/new$/)
  })

  test('TC-ASR-04 soft assertions report every mismatch in one run', async ({ taxonomy }) => {
    await taxonomy.goto()
    await expect.soft(taxonomy.heading).toHaveText('Skill taxonomy')
    await expect.soft(taxonomy.count).toHaveText(/^\d{3} skills$/)
    await expect.soft(taxonomy.addSkill).toBeEnabled()
    await expect.soft(taxonomy.table.getByRole('columnheader')).toHaveText(['Name', 'Category', 'Synonyms', 'Status', 'Actions'])
  })

  test('TC-ASR-05 API response assertions with expect.poll', async ({ api, users, openJob }) => {
    await expect
      .poll(async () => (await api.demoUsers()).length, { message: 'three demo users are seeded' })
      .toBe(3)
    expect(openJob.title).toContain('E2E Python Intern')
    expect(users.recruiter.role).toBe('recruiter')
  })
})
