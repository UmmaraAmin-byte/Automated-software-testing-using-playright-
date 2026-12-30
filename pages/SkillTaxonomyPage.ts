import { type Locator, type Page, expect } from '@playwright/test'

import { BasePage } from './BasePage'

/** Administrator: Skill Taxonomy Management (M43, /admin/skills). */
export class SkillTaxonomyPage extends BasePage {
  readonly path = '/admin/skills'
  readonly addSkill: Locator
  readonly search: Locator
  readonly category: Locator
  readonly table: Locator
  readonly count: Locator
  readonly dialog: Locator
  readonly dialogName: Locator
  readonly dialogCategory: Locator
  readonly dialogSynonyms: Locator
  readonly dialogSubmit: Locator
  readonly confirmDialog: Locator

  constructor(page: Page) {
    super(page)
    this.addSkill = page.getByRole('button', { name: 'Add skill' })
    this.search = page.getByRole('textbox', { name: 'Search' })
    this.category = page.getByRole('combobox', { name: 'Category' }).first()
    this.table = page.getByRole('table', { name: 'Skills' })
    this.count = page.getByText(/^\d+ skills?$/)
    this.dialog = page.getByRole('dialog')
    this.dialogName = this.dialog.getByRole('textbox', { name: 'Name' })
    this.dialogCategory = this.dialog.getByLabel('Category')
    this.dialogSynonyms = this.dialog.getByRole('textbox', { name: /Synonyms/ })
    this.dialogSubmit = this.dialog.getByRole('button', { name: /Add skill|Save/ })
    this.confirmDialog = page.getByRole('alertdialog')
  }

  row(name: string): Locator {
    return this.table.getByRole('row').filter({ hasText: name })
  }

  async searchFor(text: string) {
    const response = this.page.waitForResponse(
      (r) => r.url().includes('/api/admin/skills') && r.url().includes('q=') && r.ok(),
    )
    await this.search.fill(text)
    await response
  }

  async create(name: string, category: string, synonyms: string[] = []) {
    await this.addSkill.click()
    await expect(this.dialog).toBeVisible()
    await this.dialogName.fill(name)
    // Category is a text box with a datalist of existing categories.
    await this.dialogCategory.fill(category)
    if (synonyms.length) await this.dialogSynonyms.fill(synonyms.join('\n'))
    const created = this.page.waitForResponse(
      (r) => r.url().endsWith('/api/admin/skills') && r.request().method() === 'POST',
    )
    await this.dialogSubmit.click()
    return created
  }

  async deactivate(name: string) {
    await this.page.getByRole('button', { name: `Deactivate ${name}` }).click()
    await expect(this.confirmDialog).toBeVisible()
    const done = this.page.waitForResponse((r) => r.url().includes('/deactivate'))
    await this.confirmDialog.getByRole('button', { name: 'Deactivate' }).click()
    return done
  }
}
