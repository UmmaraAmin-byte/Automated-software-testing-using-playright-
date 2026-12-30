import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Locators: the same elements found with CSS selectors, XPath, and Playwright's recommended
 * role/label/text locators, plus chaining and filtering.
 */
test.describe('Locators: CSS, XPath and role-based', { tag: ['@regression', '@locators'] }, () => {
  test('TC-LOC-01 CSS selectors find landing page elements', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('header nav a[href="/home"]')).toHaveText('Open the demo')
    await expect(page.locator('a[href="#main"]')).toHaveText('Skip to content')
    await expect(page.locator('section#how ol > li, section[aria-labelledby] li').first()).toBeVisible()
    await expect(page.locator('footer')).toContainText('ESCO classification')
  })

  test('TC-LOC-02 XPath expressions find landing page elements', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('xpath=//h1')).toHaveText('Where Talent & Opportunities Connect')
    await expect(page.locator('xpath=//a[normalize-space()="Sign in"]')).toHaveAttribute('href', '/screens/M1')
    await expect(page.locator('xpath=//article[.//h3[text()="Administrators"]]//li')).toHaveCount(3)
    await expect(page.locator('xpath=//section[.//h2[normalize-space()="How it works"]]//li')).toHaveCount(5)
  })

  test('TC-LOC-03 role, label and text locators on the job posting form', async ({ jobForm }) => {
    await jobForm.goto()
    await expect(jobForm.page.getByRole('heading', { name: 'Post a new job' })).toBeVisible()
    await expect(jobForm.page.getByLabel(/^Job title/)).toBeEditable()
    await expect(jobForm.page.getByPlaceholder('e.g. Lahore (on-site) or Remote')).toBeVisible()
    await expect(jobForm.page.getByText('At least one required skill is needed to publish.')).toBeVisible()
  })

  test('TC-LOC-04 chained and filtered locators inside the skills table', async ({ taxonomy }) => {
    await taxonomy.goto()
    await taxonomy.searchFor('Python')
    const pythonRow = taxonomy.table.getByRole('row').filter({ hasText: 'Python (computer programming)' })
    await expect(pythonRow).toHaveCount(1)
    await expect(pythonRow.getByRole('cell').nth(1)).toHaveText('Programming languages')
    // CSS and XPath mixed inside a role-based parent.
    await expect(taxonomy.table.locator('thead th')).toHaveCount(5)
    await expect(taxonomy.table.locator('xpath=.//th[normalize-space()="Status"]')).toBeVisible()
  })
})
