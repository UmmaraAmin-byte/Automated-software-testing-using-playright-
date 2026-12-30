// VIVA TEST 4: DATA-DRIVEN TESTING
// The test logic is written once; the inputs come from a file (test-data/job-form-validation.json).
// Playwright creates one separate test per row, so the report shows 8 tests (DD-JOB-01 to 08).
// To add a new case we only add a row to the JSON file, no new code.
import cases from '../test-data/job-form-validation.json'
import { expect, test } from '../fixtures/test-fixtures'
import type { JobFormData } from '../pages'

test.describe('Viva 4: Data-driven job form validation', () => {
  for (const row of cases) {
    // Example row: { id: "DD-JOB-03", case: "openings is zero", data: {...}, message: "Enter a whole number from 1 to 999." }
    test(`${row.id} rejects a job with ${row.case}`, async ({ jobForm }) => {
      await jobForm.goto()
      await jobForm.fill(row.data as JobFormData) // wrong input from this row
      await jobForm.publishButton.click()

      // The form must refuse: an error summary (role="alert") and this row's message appear...
      await expect(jobForm.page.getByRole('alert').first()).toBeVisible()
      await expect(jobForm.page.getByText(row.message).first()).toBeVisible()
      // ...and the browser stays on the form (nothing was published).
      await expect(jobForm.page).toHaveURL(/\/recruiter\/jobs\/new$/)
    })
  }
})

// Viva tip: the rows use equivalence partitioning and boundary values, e.g. openings 0 and 1000
// are just outside the valid range 1 to 999, and experience 51 is just above the limit of 50.
