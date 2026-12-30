import { RESUME_FILE, expect, test } from '../../fixtures/test-fixtures'

/**
 * Regression tests for defects found by this suite. While a defect was open its test was marked
 * test.fail() with the defect id; once fixed, the marker is removed so the test guards the fix.
 */
test.describe('Fixed defects (regression)', { tag: ['@regression', '@defect'] }, () => {
  test('DEF-01 Publish works on the first click right after typing an invalid experience value', async ({ jobForm }) => {
    test.info().annotations.push({ type: 'defect', description: 'DEF-01 (fixed: the submit button keeps focus in the field on mousedown)' })
    await jobForm.goto()
    await jobForm.fill({ title: 'QA Intern', location: 'Remote', jobType: 'Internship', description: 'x', requiredSkills: ['python'], minExperience: 'two' })
    await jobForm.publishButton.click() // focus is still in the experience field
    await expect(jobForm.page.getByRole('alert').first()).toBeVisible({ timeout: 5000 })
    await expect(jobForm.page.getByText('Enter years as a number')).toBeVisible()
  })

  test('DEF-02/DEF-03 the review page explains Processing and fills in the details without a reload', async ({ review, api, users }) => {
    test.setTimeout(90_000)
    test.info().annotations.push({ type: 'defect', description: 'DEF-02 and DEF-03 (fixed: the review page polls while Processing)' })
    const created = await api.uploadResume(users.candidate.id, RESUME_FILE, `Processing ${Date.now()}`)
    await api.waitForParsed(users.candidate.id, created.id)
    // Parsing is often faster than opening the page, so the first review reply is changed to say
    // "processing" (network interception). Every later request reaches the real backend.
    await review.page.route(`**/api/resumes/${created.id}/review`, async (route) => {
      const response = await route.fetch()
      const body = await response.json()
      await route.fulfill({ response, json: { ...body, version: { ...body.version, status: 'processing' } } })
    }, { times: 1 })
    await review.open(created.id)
    // DEF-03: a Processing version must not be described as confirmed.
    await expect(review.page.getByText('This version is still being read. Its details appear here when processing finishes.')).toBeVisible()
    await expect(review.page.getByText('This version is confirmed, so its content is read-only.')).toHaveCount(0)
    // DEF-02: no page.reload() here; the page must switch to the editable review by itself.
    await expect(review.page.getByRole('heading', { name: 'Edit Extracted Content' })).toBeVisible({ timeout: 15_000 })
    await expect(review.email).toHaveValue('ayesha.test@example.com')
  })
})
