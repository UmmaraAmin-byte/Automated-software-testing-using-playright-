import { type Locator, type Page } from '@playwright/test'

import { BasePage } from './BasePage'

/** Recruiter: Ranked Applicants with explainable match (M28, /recruiter/jobs/:id/applicants). */
export class RankedApplicantsPage extends BasePage {
  path = '/recruiter/jobs'
  readonly table: Locator
  readonly matchFilter: Locator
  readonly stageFilter: Locator
  readonly shortlistSelected: Locator

  constructor(page: Page) {
    super(page)
    this.table = page.getByRole('table', { name: 'Ranked applicants' })
    this.matchFilter = page.getByRole('combobox', { name: 'Match' })
    this.stageFilter = page.getByRole('combobox', { name: 'Stage' })
    this.shortlistSelected = page.getByRole('button', { name: 'Shortlist selected' })
  }

  async open(jobId: number) {
    this.path = `/recruiter/jobs/${jobId}/applicants`
    await this.goto()
  }

  row(candidate: string): Locator {
    return this.table.getByRole('row').filter({ hasText: candidate }).first()
  }
}
