import { expect, test } from '../../fixtures/test-fixtures'
import { uniq } from '../../utils/api-client'

/** End-to-end with POM: administrator manages the skill taxonomy (FR43). */
test.describe('POM: administrator skill taxonomy', { tag: ['@regression', '@pom', '@admin'] }, () => {
  test('TC-E2E-09 add a skill with synonyms, find it, then deactivate and reactivate it', async ({ taxonomy }) => {
    const name = uniq('Playwright Testing')
    await taxonomy.goto()
    const created = await taxonomy.create(name, 'Testing and quality', [`${name} alias`])
    expect(created.status()).toBe(201)
    await taxonomy.searchFor(name)
    await expect(taxonomy.row(name)).toContainText('Active')
    await expect(taxonomy.row(name)).toContainText(`${name} alias`)

    expect((await taxonomy.deactivate(name)).status()).toBe(200)
    await expect(taxonomy.row(name)).toContainText('Inactive')
    const reactivated = taxonomy.page.waitForResponse((r) => r.url().includes('/reactivate'))
    await taxonomy.page.getByRole('button', { name: `Reactivate ${name}` }).click()
    const confirm = taxonomy.confirmDialog
    if (await confirm.isVisible()) await confirm.getByRole('button', { name: 'Reactivate' }).click()
    expect((await reactivated).status()).toBe(200)
    await expect(taxonomy.row(name)).toContainText('Active')
  })

  test('TC-E2E-10 duplicate skill names are refused', async ({ taxonomy }) => {
    await taxonomy.goto()
    const response = await taxonomy.create('SQL', 'Databases and data')
    expect(response.status()).toBe(422)
    expect((await response.json()).error.code).toBe('validation_failed')
    await expect(taxonomy.dialog.getByText('A skill named “SQL” already exists.')).toBeVisible()
  })
})
