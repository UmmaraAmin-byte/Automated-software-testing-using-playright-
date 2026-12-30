import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Live AI test: calls the real Groq model through the UpLinq backend (no mocking).
 * It needs GROQ_API_KEY in the repository's .env and a restarted backend. Without a key the
 * backend answers llm_not_configured and the test is reported as skipped, never as passed.
 */
test.describe('AI tailoring with the real Groq model', { tag: ['@ai-live', '@regression'] }, () => {
  test.setTimeout(120_000)

  test('TC-AI-01 a candidate generates a tailored resume from Groq and sees the AI-assisted draft', async ({ candidatePage, openJob, confirmedResumeId }) => {
    expect(confirmedResumeId).toBeGreaterThan(0)
    await candidatePage.goto(`/jobs/${openJob.id}/tailor`)

    const answer = candidatePage.waitForResponse(
      (res) => res.url().endsWith('/api/generation') && res.request().method() === 'POST',
      { timeout: 100_000 },
    )
    await candidatePage.getByRole('button', { name: /Generate|Tailor/ }).first().click()
    const res = await answer
    const body = await res.json()

    test.skip(body?.error?.code === 'llm_not_configured', 'GROQ_API_KEY is not set in .env, so the live AI call could not run')
    expect(res.status(), JSON.stringify(body?.error ?? {})).toBe(200)

    expect(body.model).toBeTruthy()
    expect(body.target.id).toBe(openJob.id)
    expect(body.resume?.summary?.length ?? body.cover_letter?.length ?? 0).toBeGreaterThan(20)
    await expect(candidatePage.getByText('AI-assisted', { exact: true }).first()).toBeVisible()
  })
})
