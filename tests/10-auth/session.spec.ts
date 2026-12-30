import { expect, test } from '../../fixtures/test-fixtures'
import { test as base } from '@playwright/test'

/**
 * Authentication and session management for this increment's approved demo sign-in.
 * Sessions are saved per role by fixtures/auth.setup.ts and reused through storageState.
 */
test.describe('Auth: saved sessions and role-based access', { tag: ['@smoke', '@auth'] }, () => {
  test('TC-AUT-01 saved recruiter session opens the recruiter workspace directly', async ({ recruiterPage }) => {
    await recruiterPage.goto('/recruiter/jobs')
    await expect(recruiterPage.getByRole('navigation', { name: 'Main' })).toContainText('Recruiter workspace')
    await expect(recruiterPage.getByRole('combobox', { name: 'Viewing as' })).toHaveValue('2')
  })

  test('TC-AUT-02 three roles keep separate sessions in parallel contexts', async ({ recruiterPage, candidatePage, adminPage }) => {
    await Promise.all([
      recruiterPage.goto('/home'),
      candidatePage.goto('/home'),
      adminPage.goto('/home'),
    ])
    await expect(recruiterPage.getByRole('navigation', { name: 'Main' })).toContainText('Recruiter workspace')
    await expect(candidatePage.getByRole('navigation', { name: 'Main' })).toContainText('Candidate workspace')
    await expect(adminPage.getByRole('navigation', { name: 'Main' })).toContainText('Administrator workspace')
  })

  test('TC-AUT-03 a candidate cannot use recruiter APIs (403)', async ({ request, users }) => {
    const res = await request.get('/api/recruiter/jobs', { headers: { 'X-User-Id': String(users.candidate.id) } })
    expect(res.status()).toBe(403)
    expect((await res.json()).error.message).toBe('Your role cannot perform this action.')
  })

  test('TC-AUT-04 switching the user in the header changes the session', async ({ recruiterPage }) => {
    await recruiterPage.goto('/home')
    await recruiterPage.getByRole('combobox', { name: 'Viewing as' }).selectOption({ label: 'Demo Candidate (Candidate)' })
    await expect(recruiterPage.getByRole('navigation', { name: 'Main' })).toContainText('Candidate workspace')
    expect(await recruiterPage.evaluate(() => localStorage.getItem('uplinq.demoUserId'))).toBe('1')
  })
})

base.describe('Auth: no session', { tag: ['@regression', '@auth'] }, () => {
  base('TC-AUT-05 without a session the API answers 401 and the app asks to choose a user', async ({ page, request }) => {
    const res = await request.get('/api/me')
    expect(res.status()).toBe(401)
    expect((await res.json()).error.code).toBe('no_demo_user')
    await page.goto('/recruiter/jobs')
    await expect(page.getByRole('combobox', { name: 'Viewing as' })).toHaveValue('')
    await expect(page.getByText(/Choose a demo user/).first()).toBeVisible()
  })

  base('TC-AUT-06 a stored id for a user that does not exist is cleared', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.setItem('uplinq.demoUserId', '99999'))
    await page.goto('/home')
    await expect.poll(() => page.evaluate(() => localStorage.getItem('uplinq.demoUserId'))).toBeNull()
  })
})
