import { type Locator, type Page, expect } from '@playwright/test'

/** Shared layout for every signed-in screen: sidebar, header and the "Viewing as" switcher. */
export abstract class BasePage {
  readonly page: Page
  readonly main: Locator
  readonly heading: Locator
  readonly sidebar: Locator
  readonly viewingAs: Locator
  readonly skipLink: Locator

  protected constructor(page: Page) {
    this.page = page
    this.main = page.locator('main')
    this.heading = page.locator('main h1')
    this.sidebar = page.getByRole('navigation', { name: 'Main' })
    this.viewingAs = page.getByRole('combobox', { name: 'Viewing as' })
    this.skipLink = page.getByRole('link', { name: 'Skip to content' })
  }

  /** Path of the screen, relative to baseURL. */
  abstract readonly path: string

  async goto() {
    await this.page.goto(this.path)
    await this.waitUntilLoaded()
  }

  async waitUntilLoaded() {
    await expect(this.heading).toBeVisible()
  }

  async openFromSidebar(label: string) {
    await this.sidebar.getByRole('link', { name: label, exact: true }).click()
  }

  async switchUser(optionLabel: string) {
    await this.viewingAs.selectOption({ label: optionLabel })
  }
}
