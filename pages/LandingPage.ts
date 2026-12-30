import { type Locator, type Page } from '@playwright/test'

import { BasePage } from './BasePage'

/** Public landing page (/). */
export class LandingPage extends BasePage {
  readonly path = '/'
  readonly openDemo: Locator
  readonly seeAllScreens: Locator
  readonly signIn: Locator
  readonly howItWorks: Locator
  readonly whoItsFor: Locator
  readonly steps: Locator

  constructor(page: Page) {
    super(page)
    // CSS selector for the header link, role locators for the rest.
    this.openDemo = page.locator('header a[href="/home"]')
    this.seeAllScreens = page.getByRole('link', { name: 'See all 44 screens' })
    this.signIn = page.getByRole('link', { name: 'Sign in' })
    this.howItWorks = page.getByRole('region', { name: 'How it works' })
    this.whoItsFor = page.getByRole('region', { name: 'Who it’s for' })
    // XPath: the five numbered steps inside "How it works".
    this.steps = page.locator('xpath=//section[.//h2[normalize-space()="How it works"]]//li')
  }

  override async waitUntilLoaded() {
    await this.page.getByRole('heading', { level: 1 }).waitFor()
  }
}
