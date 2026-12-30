// VIVA TEST 3: AUTO-WAITING AND SYNCHRONIZATION
// Playwright waits automatically until an element is visible and enabled before clicking it.
// For things it cannot know (a server reply, a page change) we wait explicitly, never with a
// fixed sleep like waitForTimeout(3000), which is slow and unreliable.
import { expect, test } from '../fixtures/test-fixtures'

test.describe('Viva 3: Waiting for the API and the URL', () => {
  test('TC-SYN-02 waitForResponse and waitForURL when publishing a job', async ({ jobForm, jobPostings, api, users }) => {
    await jobForm.goto()
    const title = `Sync demo ${Date.now()}`
    await jobForm.fill({ title, location: 'Lahore', jobType: 'Internship', description: 'Sync test', requiredSkills: ['python'] })

    // Promise.all starts both waits at the same time as the click, so no event is missed:
    // - jobForm.publish() clicks Publish and uses page.waitForResponse() for the POST reply
    // - page.waitForURL() waits until the browser is on the postings list
    const [{ status, body }] = await Promise.all([
      jobForm.publish(),
      jobForm.page.waitForURL('**/recruiter/jobs'),
    ])
    expect(status).toBe(201)

    // toBeVisible() is a web-first assertion: it keeps retrying (up to 10 s) until it is true.
    await expect(jobPostings.page.getByText(`“${title}” was published.`)).toBeVisible()
    await jobPostings.expectJobListed(title)

    await api.archiveJob(users.recruiter.id, body.id) // clean up
  })
})
