import type { Page } from '@playwright/test'
import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Drag and drop on the recruiter pipeline board (dnd-kit). The pointer sensor only starts a
 * drag after the pointer has moved 6 px, so the test moves the real mouse in small steps
 * instead of a single jump.
 */
async function dragTo(page: Page, handleName: string, columnName: string) {
  const handle = page.getByRole('button', { name: handleName })
  const column = page.getByRole('region', { name: new RegExp(`^${columnName}`) })
  const from = (await handle.boundingBox())!
  const to = (await column.boundingBox())!
  await handle.hover()
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2 + 10, { steps: 5 })
  await page.mouse.move(to.x + to.width / 2, to.y + 60, { steps: 20 })
  // A last small move makes dnd-kit register the column under the pointer (WebKit needs it).
  await page.mouse.move(to.x + to.width / 2, to.y + 64, { steps: 2 })
  await page.mouse.up()
}

test.describe('Actions: drag and drop on the pipeline board', { tag: ['@regression', '@actions', '@recruiter'] }, () => {
  test('TC-ACT-07 dragging a card from Applied to Screened opens the move dialog and moves it', async ({ api, users, openJob, confirmedResumeId, recruiterPage: page }) => {
    test.setTimeout(90_000)
    const application = await api.apply(users.candidate.id, openJob.id, confirmedResumeId)
    await page.goto(`/recruiter/pipeline?job=${openJob.id}`)
    const applied = page.getByRole('region', { name: /^Applied/ })
    await expect(applied.getByRole('link', { name: 'Demo Candidate' })).toBeVisible()

    await dragTo(page, 'Drag Demo Candidate', 'Screened')

    const dialog = page.getByRole('dialog', { name: 'Move Demo Candidate' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByLabel('Move to')).toHaveValue('screened')
    const moved = page.waitForResponse((r) => r.url().endsWith(`/api/recruiter/applications/${application.id}/stage`))
    await dialog.getByRole('button', { name: 'Move', exact: true }).click()
    expect((await moved).status()).toBe(204)

    await expect(page.getByText('Demo Candidate moved to Screened.')).toBeVisible()
    await expect(page.getByRole('region', { name: /^Screened/ }).getByRole('link', { name: 'Demo Candidate' })).toBeVisible()
    await expect(applied.getByText('No applications')).toBeVisible()
  })

  test('TC-ACT-08 dropping a card on a stage it may not skip to is refused with a message', async ({ api, users, openJob, confirmedResumeId, recruiterPage: page }) => {
    test.setTimeout(90_000)
    await api.apply(users.candidate.id, openJob.id, confirmedResumeId)
    await page.goto(`/recruiter/pipeline?job=${openJob.id}`)
    await expect(page.getByRole('region', { name: /^Applied/ }).getByRole('link', { name: 'Demo Candidate' })).toBeVisible()

    await dragTo(page, 'Drag Demo Candidate', 'Interviewed')

    await expect(page.getByText('Demo Candidate cannot move from Applied to Interviewed.')).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('region', { name: /^Applied/ }).getByRole('link', { name: 'Demo Candidate' })).toBeVisible()
  })
})
