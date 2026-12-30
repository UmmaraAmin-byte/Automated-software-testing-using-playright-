import { expect, test as setup } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

import { type Role, UplinqApi } from '../utils/api-client'

/**
 * Authentication and session management.
 *
 * Sign-in (SRS Module 1) is outside this UpLinq increment; the approved demo sign-in stores the
 * chosen seeded user in localStorage ("uplinq.demoUserId") and the app sends it as X-User-Id.
 * This setup signs in through the real UI once per role and saves the browser storage state,
 * so every test starts already signed in without repeating the login steps.
 */
const ROLES: Array<{ role: Role; option: string }> = [
  { role: 'candidate', option: 'Demo Candidate (Candidate)' },
  { role: 'recruiter', option: 'Demo Recruiter (Recruiter)' },
  { role: 'administrator', option: 'Demo Administrator (Administrator)' },
]

import { authFile } from '../utils/auth-paths'

for (const { role, option } of ROLES) {
  setup(`sign in as ${role}`, async ({ page, request }) => {
    fs.mkdirSync(path.dirname(authFile(role)), { recursive: true })
    const user = await new UplinqApi(request).user(role)

    await page.goto('/home')
    const switcher = page.getByRole('combobox', { name: 'Viewing as' })
    await expect(switcher).toBeEnabled()
    const me = page.waitForResponse((r) => r.url().endsWith('/api/me') && r.ok())
    await switcher.selectOption({ label: option })
    await me

    // The session is the stored user id; prove it before saving.
    await expect.poll(() => page.evaluate(() => localStorage.getItem('uplinq.demoUserId'))).toBe(
      String(user.id),
    )
    await expect(page.getByText(user.full_name).last()).toBeVisible()
    await page.context().storageState({ path: authFile(role) })
  })
}
