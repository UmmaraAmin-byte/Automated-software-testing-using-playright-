import { type Locator, type Page } from '@playwright/test'

import { BasePage } from './BasePage'

/** Candidate: My Applications tracker (M16, /applications). */
export class MyApplicationsPage extends BasePage {
  readonly path = '/applications'

  constructor(page: Page) {
    super(page)
  }

  entry(jobTitle: string): Locator {
    return this.main.locator('tr, li, article').filter({ hasText: jobTitle }).first()
  }
}
