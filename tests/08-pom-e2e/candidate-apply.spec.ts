import { expect, test } from '../../fixtures/test-fixtures'

/** End-to-end with POM: candidate finds a job and applies (FR11, FR13, FR14, FR16). */
test.describe('POM: candidate discovers a job and applies', { tag: ['@smoke', '@pom', '@candidate'] }, () => {
  test('TC-E2E-07 search, open details, apply with a cover letter and see it tracked', async ({
    jobSearch, jobDetails, applyForm, myApplications, openJob, confirmedResumeId,
  }) => {
    expect(confirmedResumeId).toBeGreaterThan(0)
    await jobSearch.goto()
    await jobSearch.searchKeywords(openJob.title)
    await jobSearch.result(openJob.title).click()
    await jobDetails.page.waitForURL(`**/jobs/${openJob.id}`)
    await expect(jobDetails.heading).toHaveText(openJob.title)
    await expect(jobDetails.requiredCriteria).toContainText('Python (computer programming)')

    await jobDetails.applyLink.click()
    await applyForm.page.waitForURL(`**/jobs/${openJob.id}/apply`)
    await applyForm.writeCoverLetter.check()
    await applyForm.coverLetterText.fill('I enjoy building tested Python services.')
    await applyForm.previewApplication.click()
    await expect(applyForm.checkHeading).toBeVisible()
    await expect(applyForm.page.getByText('I enjoy building tested Python services.')).toBeVisible()
    const response = await applyForm.submitAndWait()
    expect(response.status()).toBe(201)
    await expect(applyForm.submitted).toBeVisible()

    await myApplications.goto()
    await expect(myApplications.entry(openJob.title)).toBeVisible()
    await expect(myApplications.entry(openJob.title)).toContainText('Submitted')
  })

  test('TC-E2E-08 a second application to the same job is blocked', async ({ api, users, applyForm, openJob, confirmedResumeId }) => {
    await api.apply(users.candidate.id, openJob.id, confirmedResumeId)
    await applyForm.open(openJob.id)
    await expect(applyForm.page.getByText(/already applied/i).first()).toBeVisible()
    await expect(applyForm.previewApplication).toBeHidden()
  })
})
