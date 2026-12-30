import { expect, test } from '@playwright/test'

/**
 * Fundamental Playwright testing: a browser opens the real UpLinq app, the test drives it and
 * checks what a visitor sees. Uses only the built-in `page` fixture.
 */
test.describe('Fundamentals: public landing page', { tag: ['@smoke', '@fundamentals'] }, () => {
  test('TC-FUN-01 landing page loads with the UpLinq title and hero heading', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('UpLinq')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Where Talent & Opportunities Connect' }),
    ).toBeVisible()
  })

  test('TC-FUN-02 landing page explains the five-step flow and the four roles', async ({ page }) => {
    await page.goto('/')
    const how = page.getByRole('region', { name: 'How it works' })
    await expect(how.getByRole('heading', { level: 3 })).toHaveText([
      'Post a job',
      'Confirm a resume',
      'See the match',
      'Apply',
      'Track progress',
    ])
    await expect(page.getByRole('region', { name: 'Who it’s for' }).getByRole('article')).toHaveCount(4)
  })

  test('TC-FUN-03 backend health endpoint reports the database is up', async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body).toMatchObject({ status: 'ok', database: 'ok' })
    expect(body.postgres_version).toMatch(/^18\./)
  })
})
