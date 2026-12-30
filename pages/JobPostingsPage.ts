import { type Locator, type Page, expect } from '@playwright/test'

import { BasePage } from './BasePage'

/** Recruiter: Job Postings list (M26, /recruiter/jobs). */
export class JobPostingsPage extends BasePage {
  readonly path = '/recruiter/jobs'
  readonly postNewJob: Locator
  readonly search: Locator
  readonly statusFilter: Locator
  readonly emptyState: Locator

  constructor(page: Page) {
    super(page)
    this.postNewJob = page.getByRole('link', { name: 'Post a new job' })
    this.search = page.getByRole('searchbox', { name: 'Search by title' })
    this.statusFilter = page.getByRole('combobox', { name: 'Status' })
    this.emptyState = page.getByText('No job postings yet')
  }

  /** The row (or card) that shows a job title. */
  jobRow(title: string): Locator {
    return this.main.locator('tr, li, article').filter({ hasText: title }).first()
  }

  async searchFor(title: string) {
    const response = this.page.waitForResponse(
      (r) => r.url().includes('/api/recruiter/jobs') && r.url().includes('q=') && r.ok(),
    )
    await this.search.fill(title)
    await response
  }

  async filterByStatus(status: 'All' | 'Open' | 'Closed' | 'Archived') {
    await this.statusFilter.selectOption({ label: status })
  }

  async expectJobListed(title: string) {
    await expect(this.jobRow(title)).toBeVisible()
  }
}
