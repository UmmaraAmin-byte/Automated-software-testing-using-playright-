import { type Locator, type Page, expect } from '@playwright/test'

import { BasePage } from './BasePage'

/** Candidate: Resume Management (M9, /resumes). */
export class ResumesPage extends BasePage {
  readonly path = '/resumes'
  readonly fileInput: Locator
  readonly versionsTable: Locator
  readonly versionCount: Locator
  readonly emptyState: Locator
  readonly uploadRegion: Locator
  readonly coverLetters: Locator

  constructor(page: Page) {
    super(page)
    this.fileInput = page.getByLabel('Choose a resume file')
    this.versionsTable = page.getByRole('table', { name: 'Resume versions' })
    this.versionCount = page.getByText(/^\d+ versions?$/)
    this.emptyState = page.getByText('No resumes yet')
    this.uploadRegion = page.getByRole('region', { name: 'Upload a resume' })
    this.coverLetters = page.getByRole('region', { name: 'Saved Cover Letters' })
  }

  row(label: string): Locator {
    return this.versionsTable.getByRole('row').filter({ hasText: label })
  }

  /** Uploads a file and waits for POST /api/resumes to answer. Returns the HTTP status. */
  async upload(filePath: string) {
    return (await this.uploadVersion(filePath)).status
  }

  /** Uploads a file and returns the status and the created version (id, label) from the API. */
  async uploadVersion(filePath: string): Promise<{ status: number; version: { id: number; label: string } }> {
    const response = this.page.waitForResponse(
      (r) => r.url().endsWith('/api/resumes') && r.request().method() === 'POST',
    )
    await this.fileInput.setInputFiles(filePath)
    const res = await response
    return { status: res.status(), version: await res.json() }
  }

  async expectStatus(label: string, status: RegExp | string, timeout = 60_000) {
    await expect(this.row(label).first()).toContainText(status, { timeout })
  }

  async openActions(label: string) {
    await this.page.getByRole('button', { name: `More actions for ${label}` }).first().click()
  }
}
