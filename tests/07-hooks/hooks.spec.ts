import { type APIRequestContext, expect, request as pwRequest, test } from '@playwright/test'

import { UplinqApi, uniq } from '../../utils/api-client'

/**
 * Test hooks: beforeAll creates shared data once through the API, beforeEach opens the screen
 * signed in, afterEach records evidence, afterAll removes what beforeAll created.
 */
test.describe('Hooks: recruiter job lifecycle', { tag: ['@regression', '@hooks'] }, () => {
  test.describe.configure({ mode: 'serial' })
  test.use({ storageState: '.auth/recruiter.json' })

  let ctx: APIRequestContext
  let api: UplinqApi
  let recruiterId: number
  let jobId: number
  const title = uniq('Hooks Backend Intern')
  const log: string[] = []

  test.beforeAll(async () => {
    ctx = await pwRequest.newContext()
    api = new UplinqApi(ctx)
    recruiterId = (await api.user('recruiter')).id
    const skillId = await api.skillId(recruiterId, 'sql')
    const job = await api.createJob(recruiterId, {
      title,
      location: 'Islamabad',
      job_type: 'entry_level',
      description: 'Created in beforeAll',
      requirements: [{ kind: 'skill', priority: 'required', skill_id: skillId }],
    })
    jobId = job.id
    log.push('beforeAll')
  })

  test.beforeEach(async ({ page }) => {
    await page.goto('/recruiter/jobs')
    await expect(page.getByRole('heading', { name: 'Job postings' })).toBeVisible()
    log.push('beforeEach')
  })

  test.afterEach(async ({ page }, testInfo) => {
    await testInfo.attach('after-each', { body: await page.screenshot(), contentType: 'image/png' })
    log.push('afterEach')
  })

  test.afterAll(async () => {
    await api.archiveJob(recruiterId, jobId)
    await ctx.dispose()
  })

  test('TC-HOK-01 job created in beforeAll is listed as Open', async ({ page }) => {
    const row = page.getByRole('row').filter({ hasText: title })
    await expect(row).toContainText('Open')
    expect(log).toEqual(['beforeAll', 'beforeEach'])
  })

  test('TC-HOK-02 recruiter closes the job created in beforeAll', async ({ page }) => {
    await page.getByRole('button', { name: `Close ${title}` }).click()
    const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
    await expect(dialog).toBeVisible()
    const done = page.waitForResponse((r) => r.url().endsWith(`/api/recruiter/jobs/${jobId}/close`))
    await dialog.getByRole('button', { name: /^Close/ }).last().click()
    expect((await done).status()).toBe(200)
    await expect(page.getByRole('row').filter({ hasText: title })).toContainText('Closed')
    expect(log).toEqual(['beforeAll', 'beforeEach', 'afterEach', 'beforeEach'])
  })
})
