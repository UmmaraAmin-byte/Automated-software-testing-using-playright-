import cases from '../../test-data/job-form-validation.json'
import { expect, test } from '../../fixtures/test-fixtures'
import type { JobFormData } from '../../pages'

/** Data-driven testing: one test per row of test-data/job-form-validation.json. */
test.describe('Data-driven: job form validation', { tag: ['@regression', '@data-driven'] }, () => {
  for (const row of cases) {
    test(`${row.id} rejects a job with ${row.case}`, async ({ jobForm }) => {
      await jobForm.goto()
      await jobForm.fill(row.data as JobFormData)
      // Leave the last field first so on-blur validation finishes before Publish (see DEF-01).
      await jobForm.page.keyboard.press('Tab')
      await jobForm.publishButton.click()
      await expect(jobForm.page.getByRole('alert').first()).toBeVisible()
      await expect(jobForm.page.getByText(row.message).first()).toBeVisible()
      await expect(jobForm.page).toHaveURL(/\/recruiter\/jobs\/new$/)
    })
  }
})
