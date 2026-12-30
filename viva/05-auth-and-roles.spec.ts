// VIVA TEST 5: AUTHENTICATION AND SESSIONS
// fixtures/auth.setup.ts runs first (the "setup" project). It signs in once as candidate,
// recruiter and administrator and saves each session (localStorage) to .auth/<role>.json.
// Tests then reuse the saved session with storageState, so they do not sign in every time.
import { expect, test } from '../fixtures/test-fixtures'

test.describe('Viva 5: Saved sessions and role-based access', () => {
  test('TC-AUT-01 saved recruiter session opens the recruiter workspace directly', async ({ recruiterPage }) => {
    // recruiterPage is a browser page that already has the recruiter's saved session.
    await recruiterPage.goto('/recruiter/jobs')
    await expect(recruiterPage.getByRole('navigation', { name: 'Main' })).toContainText('Recruiter workspace')
    // The "Viewing as" selector shows user 2, the seeded recruiter.
    await expect(recruiterPage.getByRole('combobox', { name: 'Viewing as' })).toHaveValue('2')
  })

  test('TC-AUT-03 a candidate cannot use recruiter APIs (403 Forbidden)', async ({ request, users }) => {
    // request = Playwright's built-in API client. We call a recruiter endpoint as the candidate.
    const res = await request.get('/api/recruiter/jobs', { headers: { 'X-User-Id': String(users.candidate.id) } })
    // The backend checks the role on every request and refuses with 403.
    expect(res.status()).toBe(403)
    expect((await res.json()).error.message).toBe('Your role cannot perform this action.')
  })
})

// Viva tip: in this increment sign-in is the approved demo sign-in (the chosen user is sent as the
// X-User-Id header). Real JWT login comes later; only auth.setup.ts would change, not the tests.
