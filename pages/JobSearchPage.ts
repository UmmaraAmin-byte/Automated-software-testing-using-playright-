import { type Locator, type Page } from '@playwright/test'

import { BasePage } from './BasePage'

/** Candidate: Job search and discovery (M11, /jobs/search). */
export class JobSearchPage extends BasePage {
  readonly path = '/jobs/search'
  readonly keywords: Locator
  readonly location: Locator
  readonly sortBy: Locator
  readonly jobType: Locator
  readonly source: Locator
  readonly experience: Locator
  readonly filters: Locator
  readonly noJobs: Locator

  constructor(page: Page) {
    super(page)
    this.keywords = page.getByRole('textbox', { name: 'Keywords' })
    this.location = page.getByRole('textbox', { name: 'Location' })
    this.sortBy = page.getByRole('combobox', { name: 'Sort by' })
    this.jobType = page.getByRole('combobox', { name: 'Job type' })
    this.source = page.getByRole('combobox', { name: 'Source' })
    this.experience = page.getByRole('combobox', { name: 'Experience' })
    this.filters = page.getByRole('complementary', { name: 'Filters' })
    this.noJobs = page.getByText('No jobs found')
  }

  /** Types keywords and waits for the discovery API call that carries them. */
  async searchKeywords(text: string) {
    const response = this.page.waitForResponse(
      (r) =>
        r.url().includes('/api/discovery/jobs') &&
        decodeURIComponent(r.url().replace(/\+/g, ' ')).includes(text) &&
        r.ok(),
    )
    await this.keywords.fill(text)
    return response
  }

  result(title: string): Locator {
    return this.main.getByRole('link', { name: title }).first()
  }
}
