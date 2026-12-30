import { type Locator, type Page, expect } from '@playwright/test'

import { BasePage } from './BasePage'

export type JobFormData = {
  title: string
  department?: string
  location: string
  jobType: 'Internship' | 'Entry level' | 'Mid level'
  openings?: string
  description: string
  requiredSkills?: string[]
  preferredSkills?: string[]
  minExperience?: string
  education?: string
  usesAssessment?: boolean
  usesAiInterview?: boolean
}

/** Recruiter: Post a new job / Edit job form (M27, /recruiter/jobs/new). */
export class JobPostingFormPage extends BasePage {
  readonly path = '/recruiter/jobs/new'
  readonly form: Locator
  readonly title: Locator
  readonly department: Locator
  readonly location: Locator
  readonly jobType: Locator
  readonly openings: Locator
  readonly description: Locator
  readonly requiredSkillInput: Locator
  readonly preferredSkillInput: Locator
  readonly minExperience: Locator
  readonly requiredEducation: Locator
  readonly assessmentSwitch: Locator
  readonly aiInterviewSwitch: Locator
  readonly previewButton: Locator
  readonly publishButton: Locator
  readonly cancelLink: Locator

  constructor(page: Page) {
    super(page)
    this.form = page.locator('main form')
    this.title = page.getByRole('textbox', { name: 'Job title (required)' })
    this.department = page.getByRole('textbox', { name: 'Department' })
    this.location = page.getByRole('textbox', { name: 'Location (required)' })
    this.jobType = page.getByRole('combobox', { name: 'Job type (required)' })
    this.openings = page.getByRole('textbox', { name: 'Number of openings (required)' })
    this.description = page.getByRole('textbox', { name: 'Job description (required)' })
    this.requiredSkillInput = page.getByRole('combobox', { name: 'Add a required skill' })
    this.preferredSkillInput = page.getByRole('combobox', { name: 'Add a preferred skill' })
    this.minExperience = page.getByRole('textbox', { name: 'Minimum experience (years)', exact: true })
    this.requiredEducation = page
      .getByRole('group', { name: 'Required criteria' })
      .getByRole('combobox', { name: 'Education' })
    this.assessmentSwitch = page.getByRole('switch', { name: 'Uses a skill assessment' })
    this.aiInterviewSwitch = page.getByRole('switch', { name: 'Uses an AI-assisted interview' })
    this.previewButton = page.getByRole('button', { name: 'Preview' })
    this.publishButton = page.getByRole('button', { name: 'Publish' })
    this.cancelLink = page.getByRole('link', { name: 'Cancel' })
  }

  /** Types into the skill picker, waits for the taxonomy search and picks the first suggestion. */
  async addSkill(input: Locator, query: string) {
    const search = this.page.waitForResponse(
      (r) => r.url().includes('/api/skills') && r.status() === 200,
    )
    await input.fill(query)
    await search
    const listbox = this.page.getByRole('listbox')
    await expect(listbox.getByRole('option').first()).toBeVisible()
    await input.press('Enter')
  }

  async fill(data: JobFormData) {
    await this.title.fill(data.title)
    if (data.department) await this.department.fill(data.department)
    await this.location.fill(data.location)
    await this.jobType.selectOption({ label: data.jobType })
    if (data.openings !== undefined) await this.openings.fill(data.openings)
    await this.description.fill(data.description)
    for (const skill of data.requiredSkills ?? []) await this.addSkill(this.requiredSkillInput, skill)
    for (const skill of data.preferredSkills ?? []) await this.addSkill(this.preferredSkillInput, skill)
    if (data.minExperience) await this.minExperience.fill(data.minExperience)
    if (data.education) await this.requiredEducation.selectOption({ label: data.education })
    if (data.usesAssessment) await this.assessmentSwitch.click()
    if (data.usesAiInterview) await this.aiInterviewSwitch.click()
  }

  /** Publishes and waits for the API to create the posting; returns the created job JSON. */
  async publish() {
    const created = this.page.waitForResponse(
      (r) => r.url().endsWith('/api/recruiter/jobs') && r.request().method() === 'POST',
    )
    await this.publishButton.click()
    const response = await created
    return { status: response.status(), body: await response.json() }
  }
}
