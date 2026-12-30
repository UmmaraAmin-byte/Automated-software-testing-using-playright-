import { expect, test } from '../../fixtures/test-fixtures'

/**
 * Seed for the Playwright AI agents (Planner, Generator, Healer). It prepares the state every
 * generated test starts from: the demo candidate is signed in, has a confirmed default resume,
 * an open UpLinq job exists, and the Job search screen is open.
 */
test('seed', { tag: ['@ai-seed'] }, async ({ candidatePage, openJob, confirmedResumeId }) => {
  expect(confirmedResumeId).toBeGreaterThan(0)
  await candidatePage.goto(`/jobs/search`)
  await expect(candidatePage.getByRole('heading', { name: 'Job search' })).toBeVisible()
  await expect(candidatePage.getByText(openJob.title).first()).toBeVisible()
})
