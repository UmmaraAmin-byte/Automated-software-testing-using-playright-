// VIVA TEST 6: NETWORK INTERCEPTION AND MOCKING
// page.route() catches a request from the browser before it reaches the server. We can answer it
// ourselves (mock), change it, slow it down or fail it. This lets us test screens in states that
// are hard to create for real, like an empty list or a server error.
import { expect, test } from '../fixtures/test-fixtures'

test.describe('Viva 6: Mocking API responses', () => {
  test('TC-NET-01 the job list shows exactly the jobs the mock returns', async ({ jobPostings }) => {
    // Any request matching this pattern gets our fake JSON instead of the real database data.
    await jobPostings.page.route('**/api/recruiter/jobs?*', (route) =>
      route.fulfill({
        json: {
          items: [
            { id: 9001, title: 'Mocked QA Engineer', department: 'QA', location: 'Remote', job_type: 'entry_level', status: 'open', posted_at: '2026-12-01T10:00:00Z', applicant_count: 7, openings: 1 },
            { id: 9002, title: 'Mocked DevOps Intern', department: null, location: 'Lahore', job_type: 'internship', status: 'closed', posted_at: '2026-11-20T10:00:00Z', applicant_count: 0, openings: 2 },
          ],
          total: 2, page: 1, page_size: 20,
        },
      }),
    )
    await jobPostings.goto()
    // The page must render our two fake jobs with the right status labels.
    await expect(jobPostings.jobRow('Mocked QA Engineer')).toContainText('Open')
    await expect(jobPostings.jobRow('Mocked DevOps Intern')).toContainText('Closed')
  })

  test('TC-NET-03 a 500 from the server shows a clear error message', async ({ jobPostings }) => {
    // Pretend the server crashed: answer with HTTP 500 and the API's error format.
    await jobPostings.page.route('**/api/recruiter/jobs?*', (route) =>
      route.fulfill({ status: 500, json: { error: { code: 'internal_error', message: 'Something went wrong on our side.', details: {} } } }),
    )
    await jobPostings.goto()
    // The user must see the error message instead of a blank or broken page.
    await expect(jobPostings.page.getByText('Something went wrong on our side.')).toBeVisible()
  })
})
