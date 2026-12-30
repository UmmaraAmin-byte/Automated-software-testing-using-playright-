// VIVA DEMO: TESTS THAT FAIL ON PURPOSE
// These 3 tests pass normally. To show a failure, EITHER:
//   (a) change the line marked "FAIL DEMO" in a test and save, OR
//   (b) run with the switch, no editing needed (PowerShell):
//         $env:VIVA_FAIL="1"; npx.cmd playwright test -c playwright.viva.config.ts 09-fail-demo
//       and turn it off again with:  Remove-Item Env:VIVA_FAIL
// Each one fails in a different way, and Playwright shows expected vs received, the line number,
// a screenshot, a video and a trace in the HTML report (npx.cmd playwright show-report playwright-report-viva).
import { expect, test } from '../fixtures/test-fixtures'

const FAIL = process.env.VIVA_FAIL === '1'

test.describe('Viva demo: intentional failures', () => {
  test('FAIL-01 wrong expected text: the landing page heading', async ({ page }) => {
    await page.goto('/')
    // FAIL DEMO: change the text below, e.g. "Connect" to "Connects", and the test goes red.
    const expected = FAIL ? 'Where Talent & Opportunities Connects' : 'Where Talent & Opportunities Connect'
    // Playwright retries for 10 s, then fails with: Expected "...Connects" / Received "...Connect".
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(expected)
  })

  test('FAIL-02 wrong expected status code: the backend health check', async ({ request }) => {
    const res = await request.get('http://localhost:8000/api/health')
    // FAIL DEMO: change 200 to 404 and the test fails with: Expected 404 / Received 200.
    expect(res.status()).toBe(FAIL ? 404 : 200)
  })

  test('FAIL-03 element that does not exist: a button the page does not have', async ({ jobForm }) => {
    await jobForm.goto()
    // FAIL DEMO: change "Publish" to "Publish now" (a button that does not exist).
    // Playwright waits for it, then fails with "element(s) not found" and a screenshot of the page.
    const name = FAIL ? 'Publish now' : 'Publish'
    await expect(jobForm.page.getByRole('button', { name, exact: true })).toBeVisible()
  })
})
