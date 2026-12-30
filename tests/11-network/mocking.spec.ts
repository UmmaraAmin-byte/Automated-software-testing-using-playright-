import { expect, test } from '../../fixtures/test-fixtures'

/** Network interception and API mocking with page.route: fulfil, modify, abort, delay, observe. */
test.describe('Network interception and API mocking', { tag: ['@regression', '@network'] }, () => {
  test('TC-NET-01 mocked job list shows exactly the jobs the mock returns', async ({ jobPostings }) => {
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
    await expect(jobPostings.jobRow('Mocked QA Engineer')).toContainText('Open')
    await expect(jobPostings.jobRow('Mocked DevOps Intern')).toContainText('Closed')
  })

  test('TC-NET-02 empty mocked response shows the empty state', async ({ jobPostings }) => {
    await jobPostings.page.route('**/api/recruiter/jobs?*', (route) =>
      route.fulfill({ json: { items: [], total: 0, page: 1, page_size: 20 } }),
    )
    await jobPostings.goto()
    await expect(jobPostings.emptyState).toBeVisible()
  })

  test('TC-NET-03 a 500 from the server shows the error state', async ({ jobPostings }) => {
    await jobPostings.page.route('**/api/recruiter/jobs?*', (route) =>
      route.fulfill({ status: 500, json: { error: { code: 'internal_error', message: 'Something went wrong on our side.', details: {} } } }),
    )
    await jobPostings.goto()
    await expect(jobPostings.page.getByText('Something went wrong on our side.')).toBeVisible()
  })

  test('TC-NET-04 an aborted request shows the server-unreachable message', async ({ taxonomy }) => {
    await taxonomy.page.route('**/api/admin/skills*', (route) => route.abort('connectionrefused'))
    await taxonomy.goto()
    await expect(taxonomy.page.getByText('Cannot reach the UpLinq server. Is the backend running?')).toBeVisible()
  })

  test('TC-NET-05 a slow response shows a loading state before the data', async ({ taxonomy }) => {
    await taxonomy.page.route('**/api/admin/skills*', async (route) => {
      await new Promise((r) => setTimeout(r, 2000))
      await route.continue()
    })
    await taxonomy.page.goto(taxonomy.path)
    await expect(taxonomy.page.getByText(/Loading/i).first()).toBeVisible()
    await expect(taxonomy.table).toBeVisible({ timeout: 15_000 })
  })

  test('TC-NET-06 modify a real response: rename the first skill on the fly', async ({ taxonomy }) => {
    await taxonomy.page.route('**/api/admin/skills*', async (route) => {
      const response = await route.fetch()
      const json = await response.json()
      json.items[0].name = 'Intercepted Skill Name'
      await route.fulfill({ response, json })
    })
    await taxonomy.goto()
    await expect(taxonomy.table.getByRole('row').nth(1)).toContainText('Intercepted Skill Name')
  })

  test('TC-NET-07 the AI tailoring boundary: a mocked LLM error is shown to the candidate', async ({ candidatePage, openJob, confirmedResumeId }) => {
    expect(confirmedResumeId).toBeGreaterThan(0)
    await candidatePage.route('**/api/generation', (route) =>
      route.fulfill({ status: 503, json: { error: { code: 'llm_unavailable', message: 'AI tailoring is not available right now.', details: {} } } }),
    )
    await candidatePage.goto(`/jobs/${openJob.id}/tailor`)
    const generate = candidatePage.getByRole('button', { name: /Generate|Tailor/ }).first()
    await generate.click()
    await expect(candidatePage.getByText('AI tailoring is not available right now.')).toBeVisible()
  })

  test('TC-NET-08 observe requests: the header sends X-User-Id on every API call', async ({ recruiterPage }) => {
    const seen: string[] = []
    recruiterPage.on('request', (req) => {
      if (req.url().includes('/api/') && !req.url().includes('/api/dev/')) seen.push(req.headers()['x-user-id'] ?? 'missing')
    })
    await recruiterPage.goto('/recruiter/jobs')
    await expect(recruiterPage.getByRole('heading', { name: 'Job postings' })).toBeVisible()
    await recruiterPage.waitForLoadState('networkidle')
    expect(seen.length).toBeGreaterThan(0)
    expect(new Set(seen)).toEqual(new Set(['2']))
  })
})
