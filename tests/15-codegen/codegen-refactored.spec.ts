import { expect, test } from '../../fixtures/test-fixtures'

/**
 * The Codegen recording (codegen-raw.spec.ts) refactored by hand:
 * - uses the SkillTaxonomyPage object and the signed-in admin fixture instead of a storage file
 * - drops the accidental click on the warning banner and the redundant click() before fill()
 * - waits for the search API instead of relying on timing
 * - asserts the result of each step (row found, dialog closed, page changed)
 */
test('CG-02 refactored: search skills and open then cancel Add skill', { tag: ['@codegen', '@regression'] }, async ({ taxonomy }) => {
  await taxonomy.goto()
  await taxonomy.searchFor('Python')
  await expect(taxonomy.count).toHaveText('1 skill')
  await expect(taxonomy.row('Python (computer programming)')).toBeVisible()

  await taxonomy.addSkill.click()
  await taxonomy.dialogName.fill('Codegen demo skill')
  await taxonomy.dialogCategory.fill('Testing and quality')
  await taxonomy.dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(taxonomy.dialog).toBeHidden()

  await taxonomy.openFromSidebar('Activity Log')
  await expect(taxonomy.page).toHaveURL(/\/screens\/M44$/)
})
