// VIVA TEST 1: LOCATORS (CSS and XPath)
// A locator is how Playwright finds an element on the page. Here the same landing page is
// searched in two different ways: CSS selectors and XPath expressions.
import { expect, test } from '../fixtures/test-fixtures'

test.describe('Viva 1: Locators', () => {
  test('TC-LOC-01 CSS selectors find landing page elements', async ({ page }) => {
    // Open the landing page. "/" is added to baseURL (http://localhost:5173) from the config.
    await page.goto('/')

    // CSS: tag "header", inside it "nav", inside it a link whose href is "/home".
    await expect(page.locator('header nav a[href="/home"]')).toHaveText('Open the demo')

    // CSS attribute selector: the "Skip to content" link points to #main (accessibility feature).
    await expect(page.locator('a[href="#main"]')).toHaveText('Skip to content')

    // CSS tag selector: the footer must mention the ESCO skill classification.
    await expect(page.locator('footer')).toContainText('ESCO classification')
  })

  test('TC-LOC-02 XPath expressions find landing page elements', async ({ page }) => {
    await page.goto('/')

    // XPath: any <h1> on the page. The main heading must have this exact text.
    await expect(page.locator('xpath=//h1')).toHaveText('Where Talent & Opportunities Connect')

    // XPath with normalize-space(): a link whose visible text is "Sign in" (ignores extra spaces).
    await expect(page.locator('xpath=//a[normalize-space()="Sign in"]')).toHaveAttribute('href', '/screens/M1')

    // XPath that walks the structure: the "How it works" section must list exactly 5 steps.
    await expect(page.locator('xpath=//section[.//h2[normalize-space()="How it works"]]//li')).toHaveCount(5)
  })
})

// Viva tip: Playwright recommends role locators (getByRole, getByLabel) because they follow what
// the user sees and do not break when CSS classes change. CSS and XPath are used here to show both.
