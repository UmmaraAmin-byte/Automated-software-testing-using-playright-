import { type Locator, type Page } from '@playwright/test'

import { BasePage } from './BasePage'

/** Candidate: Application form, preview and confirmation (M14, /jobs/:id/apply). */
export class ApplicationFormPage extends BasePage {
  path = '/jobs'
  readonly coverLetterGroup: Locator
  readonly noCoverLetter: Locator
  readonly writeCoverLetter: Locator
  readonly coverLetterText: Locator
  readonly previewApplication: Locator
  readonly checkHeading: Locator
  readonly submit: Locator
  readonly backToEdit: Locator
  readonly submitted: Locator
  readonly alreadyApplied: Locator

  constructor(page: Page) {
    super(page)
    this.coverLetterGroup = page.getByRole('group', { name: 'Cover letter (optional)' })
    this.noCoverLetter = page.getByRole('radio', { name: 'No cover letter' })
    this.writeCoverLetter = page.getByRole('radio', { name: 'Write a cover letter' })
    this.coverLetterText = this.coverLetterGroup.getByRole('textbox')
    this.previewApplication = page.getByRole('button', { name: 'Preview application' })
    this.checkHeading = page.getByRole('heading', { name: 'Check your application' })
    this.submit = page.getByRole('button', { name: 'Submit application' })
    this.backToEdit = page.getByRole('button', { name: 'Back to edit' })
    this.submitted = page.getByRole('heading', { name: 'Application submitted' })
    this.alreadyApplied = page.getByText(/already applied/i).first()
  }

  async open(jobId: number) {
    this.path = `/jobs/${jobId}/apply`
    await this.goto()
  }

  resumeOption(label: string | RegExp): Locator {
    return this.page.getByRole('radio', { name: label })
  }

  async submitAndWait() {
    const done = this.page.waitForResponse(
      (r) => r.url().endsWith('/api/applications') && r.request().method() === 'POST',
    )
    await this.submit.click()
    return done
  }
}
