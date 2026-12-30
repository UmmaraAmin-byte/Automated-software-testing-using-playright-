import { RESUME_FILE, expect, test } from '../../fixtures/test-fixtures'

/** End-to-end with POM: candidate uploads, reviews and confirms a resume (FR9, FR10). */
test.describe('POM: candidate resume management', { tag: ['@regression', '@pom', '@candidate'] }, () => {
  test('TC-E2E-04 upload, parse and review extracted resume details', async ({ resumes, review, api, users }) => {
    await resumes.goto()
    // Use the version this test created (not "the newest one"): other tests upload in parallel.
    const { status, version } = await resumes.uploadVersion(RESUME_FILE)
    expect(status).toBe(201)
    // Wait for this version to be parsed: older rows with the same file name could match the status check first.
    await api.waitForParsed(users.candidate.id, version.id)
    await resumes.expectStatus(version.label, 'Review needed')

    await review.open(version.id)
    await expect(review.email).toHaveValue('ayesha.test@example.com')
    await expect(review.phone).toHaveValue('+92 300 1234567')
    await expect(review.summary).toHaveValue(/Python web services/)
    await expect(review.skills.filter({ hasText: 'Python (computer programming)' })).toBeVisible()
  })

  test('TC-E2E-05 candidate edits a field and confirms the resume', async ({ review, api, users }) => {
    const created = await api.uploadResume(users.candidate.id, RESUME_FILE, `Confirm flow ${Date.now()}`)
    await api.waitForParsed(users.candidate.id, created.id)
    await review.open(created.id)
    await review.summary.fill('Junior Python developer who writes automated tests.')
    // Confirm stays disabled until the edit is saved as a draft.
    await expect(review.confirm).toBeDisabled()
    const saved = review.page.waitForResponse((r) => r.url().endsWith(`/api/resumes/${created.id}/review`) && r.request().method() === 'PUT')
    await review.saveDraft.click()
    expect((await saved).status()).toBe(200)
    await expect(review.confirm).toBeEnabled()
    expect(await review.confirmVersion()).toBe(200)
    await expect(review.page.getByText(/Confirmed/).first()).toBeVisible()
    const after = (await api.resumes(users.candidate.id)).find((r) => r.id === created.id)
    expect(after?.status).toBe('confirmed')
  })

  test('TC-E2E-06 an unsupported file type is rejected with a clear message', async ({ resumes }) => {
    await resumes.goto()
    await resumes.fileInput.setInputFiles('test-data/invalid-resume.txt')
    await expect(resumes.page.getByText(/PDF or DOCX/i).first()).toBeVisible()
    await expect(resumes.page.getByRole('alert').first()).toBeVisible()
  })
})
