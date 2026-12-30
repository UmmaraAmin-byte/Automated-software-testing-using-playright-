import { type Browser, type BrowserContextOptions, type Page,  type TestInfo, test as base } from '@playwright/test'
import path from 'node:path'

import {
  ApplicationFormPage,
  JobDetailsPage,
  JobPostingFormPage,
  JobPostingsPage,
  JobSearchPage,
  LandingPage,
  MyApplicationsPage,
  RankedApplicantsPage,
  ResumeReviewPage,
  ResumesPage,
  SkillTaxonomyPage,
} from '../pages'
import { type DemoUser, type JobInput, type Role, UplinqApi, uniq } from '../utils/api-client'
import { authFile } from '../utils/auth-paths'

export const RESUME_FILE = path.join(__dirname, '..', 'test-data', 'synthetic-resume.docx')

type Users = Record<Role, DemoUser>
type CreatedJob = { id: number; title: string; skillId: number }

type Fixtures = {
  /** Typed client for the UpLinq REST API (custom fixture over the built-in `request`). */
  api: UplinqApi
  /** Seeded demo users, looked up from the API. */
  users: Users
  /** Pages already signed in as each role, built from the saved storage states. */
  recruiterPage: Page
  candidatePage: Page
  adminPage: Page
  /** Page objects bound to the matching signed-in page. */
  landing: LandingPage
  jobPostings: JobPostingsPage
  jobForm: JobPostingFormPage
  resumes: ResumesPage
  review: ResumeReviewPage
  jobSearch: JobSearchPage
  jobDetails: JobDetailsPage
  applyForm: ApplicationFormPage
  myApplications: MyApplicationsPage
  taxonomy: SkillTaxonomyPage
  rankedApplicants: RankedApplicantsPage
  /** A fresh open job owned by the demo recruiter; archived again after the test. */
  openJob: CreatedJob
  /** The demo candidate's confirmed default resume id (uploaded and confirmed if missing). */
  confirmedResumeId: number
}

async function signedInPage(
  browser: Browser,
  role: Role,
  use: (p: Page) => Promise<void>,
  options: { contextOptions: BrowserContextOptions; device: BrowserContextOptions; video: unknown },
  testInfo: TestInfo,
) {
  const recordVideo = options.video === 'off' ? undefined : { dir: testInfo.outputPath(`videos-${role}`) }
  const context = await browser.newContext({
    ...options.contextOptions,
    ...options.device,
    storageState: authFile(role),
    recordVideo,
  })
  const page = await context.newPage()
  await use(page)
  // Evidence for pages created by fixtures: final screenshot and the video, attached to the report.
  if (!page.isClosed()) {
    await testInfo.attach(`${role}-final-screenshot`, {
      body: await page.screenshot({ fullPage: true }).catch(() => Buffer.from('')),
      contentType: 'image/png',
    })
  }
  await context.close()
  const video = page.video()
  if (video) await testInfo.attach(`${role}-video`, { path: await video.path(), contentType: 'video/webm' })
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new UplinqApi(request))
  },
  users: async ({ api }, use) => {
    const all = await api.demoUsers()
    const find = (role: Role) => all.find((u) => u.role === role)!
    await use({ candidate: find('candidate'), recruiter: find('recruiter'), administrator: find('administrator') })
  },

  // Each role page reuses the test's own context options (viewport, video, device).
  recruiterPage: async ({ browser, contextOptions, viewport, isMobile, hasTouch, userAgent, deviceScaleFactor, baseURL, video }, use, testInfo) => {
    await signedInPage(browser, 'recruiter', use, { contextOptions, device: { viewport, isMobile, hasTouch, userAgent, deviceScaleFactor, baseURL }, video }, testInfo)
  },
  candidatePage: async ({ browser, contextOptions, viewport, isMobile, hasTouch, userAgent, deviceScaleFactor, baseURL, video }, use, testInfo) => {
    await signedInPage(browser, 'candidate', use, { contextOptions, device: { viewport, isMobile, hasTouch, userAgent, deviceScaleFactor, baseURL }, video }, testInfo)
  },
  adminPage: async ({ browser, contextOptions, viewport, isMobile, hasTouch, userAgent, deviceScaleFactor, baseURL, video }, use, testInfo) => {
    await signedInPage(browser, 'administrator', use, { contextOptions, device: { viewport, isMobile, hasTouch, userAgent, deviceScaleFactor, baseURL }, video }, testInfo)
  },

  landing: async ({ page }, use) => use(new LandingPage(page)),
  jobPostings: async ({ recruiterPage }, use) => use(new JobPostingsPage(recruiterPage)),
  jobForm: async ({ recruiterPage }, use) => use(new JobPostingFormPage(recruiterPage)),
  resumes: async ({ candidatePage }, use) => use(new ResumesPage(candidatePage)),
  review: async ({ candidatePage }, use) => use(new ResumeReviewPage(candidatePage)),
  jobSearch: async ({ candidatePage }, use) => use(new JobSearchPage(candidatePage)),
  jobDetails: async ({ candidatePage }, use) => use(new JobDetailsPage(candidatePage)),
  applyForm: async ({ candidatePage }, use) => use(new ApplicationFormPage(candidatePage)),
  myApplications: async ({ candidatePage }, use) => use(new MyApplicationsPage(candidatePage)),
  taxonomy: async ({ adminPage }, use) => use(new SkillTaxonomyPage(adminPage)),
  rankedApplicants: async ({ recruiterPage }, use) => use(new RankedApplicantsPage(recruiterPage)),

  openJob: async ({ api, users }, use) => {
    const skillId = await api.skillId(users.recruiter.id, 'python')
    const title = uniq('E2E Python Intern')
    const input: JobInput = {
      title,
      location: 'Remote',
      job_type: 'internship',
      description: 'Created by the Playwright suite. Build and test Python web services.',
      requirements: [{ kind: 'skill', priority: 'required', skill_id: skillId }],
    }
    const job = await api.createJob(users.recruiter.id, input)
    await use({ id: job.id, title, skillId })
    // Teardown: close then archive so candidates no longer see it.
    await api.closeJob(users.recruiter.id, job.id)
    await api.archiveJob(users.recruiter.id, job.id)
  },

  confirmedResumeId: async ({ api, users }, use) => {
    await use(await api.ensureConfirmedResume(users.candidate.id, RESUME_FILE))
  },
})

export { expect } from '@playwright/test'
