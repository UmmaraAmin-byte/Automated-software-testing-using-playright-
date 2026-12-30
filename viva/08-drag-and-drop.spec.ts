// VIVA TEST 8: DRAG AND DROP
// The recruiter's pipeline board lets you drag a candidate card between stage columns
// (Applied, Screened, Assessed, ...). The board uses the dnd-kit library, which only starts a drag
// after the mouse has moved 6 px, so we move the real mouse step by step instead of one jump.
import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures/test-fixtures'

async function dragTo(page: Page, handleName: string, columnName: string) {
  const handle = page.getByRole('button', { name: handleName }) // the grip icon on the card
  const column = page.getByRole('region', { name: new RegExp(`^${columnName}`) }) // target column
  const from = (await handle.boundingBox())! // x, y, width, height on screen
  const to = (await column.boundingBox())!
  await handle.hover()
  await page.mouse.down() // press the mouse button on the grip
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2 + 10, { steps: 5 }) // start the drag
  await page.mouse.move(to.x + to.width / 2, to.y + 60, { steps: 20 }) // move over the column
  await page.mouse.move(to.x + to.width / 2, to.y + 64, { steps: 2 }) // small last move (WebKit needs it)
  await page.mouse.up() // drop
}

test.describe('Viva 8: Drag and drop on the pipeline board', () => {
  test('TC-ACT-07 dragging a card from Applied to Screened moves the application', async ({ api, users, openJob, confirmedResumeId, recruiterPage: page }) => {
    test.setTimeout(90_000)
    // Setup through the API: the demo candidate applies to a fresh job with a confirmed resume.
    const application = await api.apply(users.candidate.id, openJob.id, confirmedResumeId)

    await page.goto(`/recruiter/pipeline?job=${openJob.id}`)
    const applied = page.getByRole('region', { name: /^Applied/ })
    await expect(applied.getByRole('link', { name: 'Demo Candidate' })).toBeVisible() // card starts in Applied

    await dragTo(page, 'Drag Demo Candidate', 'Screened')

    // Dropping opens a confirmation dialog with "Screened" already chosen.
    const dialog = page.getByRole('dialog', { name: 'Move Demo Candidate' })
    await expect(dialog.getByLabel('Move to')).toHaveValue('screened')

    // Confirm and check the server accepted the move (204 No Content).
    const moved = page.waitForResponse((r) => r.url().endsWith(`/api/recruiter/applications/${application.id}/stage`))
    await dialog.getByRole('button', { name: 'Move', exact: true }).click()
    expect((await moved).status()).toBe(204)

    // The card is now in the Screened column and Applied is empty.
    await expect(page.getByRole('region', { name: /^Screened/ }).getByRole('link', { name: 'Demo Candidate' })).toBeVisible()
    await expect(applied.getByText('No applications')).toBeVisible()
  })
})
