import { type Locator, type Page, expect } from '@playwright/test'

import { BasePage } from './BasePage'

/** Candidate: Review Your Resume (M10, /resumes/:id/review). */
export class ResumeReviewPage extends BasePage {
  path = '/resumes'
  readonly email: Locator
  readonly phone: Locator
  readonly summary: Locator
  readonly skills: Locator
  readonly saveDraft: Locator
  readonly confirm: Locator
  readonly confirmDialog: Locator
  readonly confirmResume: Locator

  constructor(page: Page) {
    super(page)
    this.email = page.getByRole('textbox', { name: 'Email' })
    this.phone = page.getByRole('textbox', { name: 'Phone' })
    this.summary = page.getByRole('textbox', { name: 'Summary' })
    this.skills = page.getByRole('region', { name: 'Skills' }).getByRole('listitem')
    this.saveDraft = page.getByRole('button', { name: 'Save draft' })
    this.confirm = page.getByRole('button', { name: 'Confirm', exact: true })
    this.confirmDialog = page.getByRole('dialog', { name: /^Confirm/ })
    this.confirmResume = page.getByRole('button', { name: 'Confirm resume' })
  }

  async open(versionId: number) {
    this.path = `/resumes/${versionId}/review`
    await this.goto()
  }

  async confirmVersion() {
    await this.confirm.click()
    await expect(this.confirmDialog).toBeVisible()
    const done = this.page.waitForResponse(
      (r) => /\/api\/resumes\/\d+\/confirm$/.test(r.url()) && r.request().method() === 'POST',
    )
    await this.confirmResume.click()
    return (await done).status()
  }
}
