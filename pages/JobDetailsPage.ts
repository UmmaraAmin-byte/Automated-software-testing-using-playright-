import { type Locator, type Page } from '@playwright/test'

import { BasePage } from './BasePage'

/** Candidate: Job Details with requirement-level match explanation (M13, /jobs/:id). */
export class JobDetailsPage extends BasePage {
  path = '/jobs'
  readonly applyLink: Locator
  readonly tailorLink: Locator
  readonly requiredCriteria: Locator
  readonly coverageTable: Locator
  readonly fairness: Locator

  constructor(page: Page) {
    super(page)
    this.applyLink = page.getByRole('link', { name: 'Apply for this Job', exact: true })
    this.tailorLink = page.getByRole('link', { name: 'Tailor Resume for This Job', exact: true })
    this.requiredCriteria = page.getByRole('list', { name: 'Required criteria' })
    this.coverageTable = page.getByRole('table', { name: 'Requirement coverage' })
    this.fairness = page.getByRole('heading', { name: 'Fairness in matching' })
  }

  async open(jobId: number) {
    this.path = `/jobs/${jobId}`
    await this.goto()
  }
}
