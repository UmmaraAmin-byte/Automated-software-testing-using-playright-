import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Responsive design: runs in the mobile-chrome (Pixel 7), mobile-safari (iPhone 14) and tablet
 * (iPad) projects, plus explicit breakpoints with setViewportSize.
 */
test.describe('Responsive design', { tag: ['@responsive', '@regression'] }, () => {
  test('RSP-01 landing page has no horizontal scroll and the hero is visible', async ({ page }, testInfo) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    await testInfo.attach('landing', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
  })

  test('RSP-02 on small screens the sidebar collapses behind a menu button', async ({ recruiterPage }, testInfo) => {
    await recruiterPage.goto('/recruiter/jobs')
    await expect(recruiterPage.getByRole('heading', { name: 'Job postings' })).toBeVisible()
    const width = recruiterPage.viewportSize()!.width
    const menu = recruiterPage.getByRole('button', { name: /menu/i })
    if (width < 1024) {
      await expect(menu).toBeVisible()
      await menu.click()
      await expect(recruiterPage.getByRole('link', { name: 'Pipeline' }).last()).toBeVisible()
      await testInfo.attach('menu-open', { body: await recruiterPage.screenshot(), contentType: 'image/png' })
      await recruiterPage.getByRole('link', { name: 'Pipeline' }).last().click()
      await expect(recruiterPage).toHaveURL(/\/recruiter\/pipeline$/)
    } else {
      await expect(recruiterPage.getByRole('navigation', { name: 'Main' }).first()).toBeVisible()
    }
  })

  test('RSP-03 job form fields stack into one column on phones', async ({ jobForm }) => {
    await jobForm.goto()
    const title = await jobForm.title.boundingBox()
    const location = await jobForm.location.boundingBox()
    expect(title && location).toBeTruthy()
    const vw = jobForm.page.viewportSize()!.width
    if (vw < 640) expect(location!.y).toBeGreaterThan(title!.y + title!.height - 1)
    expect(title!.x + title!.width).toBeLessThanOrEqual(vw)
  })

  test('RSP-04 skills table stays usable at every breakpoint', async ({ taxonomy }, testInfo) => {
    for (const size of [{ width: 360, height: 740 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      await taxonomy.page.setViewportSize(size)
      await taxonomy.goto()
      await expect(taxonomy.addSkill).toBeInViewport()
      await expect(taxonomy.table.getByRole('row').nth(1)).toBeVisible()
      await testInfo.attach(`skills-${size.width}`, { body: await taxonomy.page.screenshot(), contentType: 'image/png' })
    }
  })

  test('RSP-05 touch: tap opens a job posting form link on touch devices', async ({ jobPostings }, testInfo) => {
    await jobPostings.goto()
    if (testInfo.project.use.hasTouch) {
      await jobPostings.postNewJob.tap()
    } else {
      await jobPostings.postNewJob.click()
    }
    await expect(jobPostings.page).toHaveURL(/\/recruiter\/jobs\/new$/)
  })
})
