import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Visual regression: screenshots are compared with approved baselines in __screenshots__/.
 * Dynamic parts (today's date, counts that change with data) are masked.
 * Update baselines on purpose with: npx playwright test --grep @visual --update-snapshots
 */
test.describe('Visual regression', { tag: ['@visual', '@regression'] }, () => {
  test('VIS-01 landing page hero matches the baseline', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // VISUAL_DEMO_CHANGE=1 injects a small style change to show that a regression is caught.
    if (process.env.VISUAL_DEMO_CHANGE) {
      await page.addStyleTag({ content: 'h1 { font-size: 40px !important; color: #ff7a00 !important }' })
    }
    await expect(page).toHaveScreenshot('landing-hero.png')
  })

  test('VIS-02 landing page full length matches the baseline', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveScreenshot('landing-full.png', { fullPage: true })
  })

  test('VIS-03 empty job posting form matches the baseline', async ({ jobForm }) => {
    await jobForm.goto()
    await expect(jobForm.form).toHaveScreenshot('job-form-empty.png')
  })

  test('VIS-04 job form validation state matches the baseline', async ({ jobForm }) => {
    await jobForm.goto()
    await jobForm.publishButton.click()
    await expect(jobForm.page.getByRole('alert').first()).toBeVisible()
    await jobForm.page.evaluate(() => window.scrollTo(0, 0))
    await expect(jobForm.page).toHaveScreenshot('job-form-errors.png', {
      mask: [jobForm.page.locator('header')],
    })
  })

  test('VIS-05 recruiter sidebar component matches the baseline', async ({ jobPostings }) => {
    await jobPostings.goto()
    await expect(jobPostings.page.locator('aside').first()).toHaveScreenshot('recruiter-sidebar.png')
  })

  test('VIS-06 add skill dialog matches the baseline', async ({ taxonomy }) => {
    await taxonomy.goto()
    await taxonomy.addSkill.click()
    await expect(taxonomy.dialog).toHaveScreenshot('add-skill-dialog.png')
  })
})
