import { expect, test } from '../../fixtures/test-fixtures'
import { RESUME_FILE } from '../../fixtures/test-fixtures'
import { uniq } from '../../utils/api-client'

/** Actions: fill, select, click, toggle, keyboard, hover, check, file upload and dialogs. */
test.describe('Actions: user interactions in UpLinq', { tag: ['@regression', '@actions'] }, () => {
  test('TC-ACT-01 fill text, select options and toggle switches on the job form', async ({ jobForm }) => {
    await jobForm.goto()
    await jobForm.title.fill('Actions demo')
    await jobForm.title.press('End')
    await jobForm.title.pressSequentially(' role', { delay: 20 })
    await expect(jobForm.title).toHaveValue('Actions demo role')
    await jobForm.jobType.selectOption('entry_level')
    await expect(jobForm.jobType).toHaveValue('entry_level')
    await jobForm.assessmentSwitch.click()
    await expect(jobForm.assessmentSwitch).toBeChecked()
    await jobForm.assessmentSwitch.click()
    await expect(jobForm.assessmentSwitch).not.toBeChecked()
    await jobForm.openings.clear()
    await jobForm.openings.fill('3')
    await expect(jobForm.openings).toHaveValue('3')
  })

  test('TC-ACT-02 keyboard: pick a skill from autocomplete with the arrow keys and Enter', async ({ jobForm }) => {
    await jobForm.goto()
    await jobForm.requiredSkillInput.fill('java')
    const options = jobForm.page.getByRole('listbox').getByRole('option')
    await expect(options.first()).toBeVisible()
    await jobForm.requiredSkillInput.press('ArrowDown')
    await jobForm.requiredSkillInput.press('Enter')
    await expect(jobForm.page.getByText('No required skills added yet.')).toBeHidden()
  })

  test('TC-ACT-03 hover and focus on the sidebar links', async ({ jobPostings }) => {
    await jobPostings.goto()
    const pipeline = jobPostings.sidebar.getByRole('link', { name: 'Pipeline' })
    await pipeline.hover()
    await pipeline.focus()
    await expect(pipeline).toBeFocused()
    await jobPostings.page.keyboard.press('Enter')
    await expect(jobPostings.page).toHaveURL(/\/recruiter\/pipeline$/)
  })

  test('TC-ACT-04 upload a resume file with setInputFiles', async ({ resumes }) => {
    await resumes.goto()
    const status = await resumes.upload(RESUME_FILE)
    expect(status).toBe(201)
    await expect(resumes.versionsTable).toBeVisible()
    await resumes.expectStatus('synthetic-resume', /Review needed|Processing/)
  })

  test('TC-ACT-05 open and cancel a confirmation dialog, then cancel the add skill dialog', async ({ taxonomy }) => {
    await taxonomy.goto()
    await taxonomy.page.getByRole('button', { name: 'Deactivate AJAX' }).click()
    await expect(taxonomy.confirmDialog).toBeVisible()
    await taxonomy.confirmDialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(taxonomy.confirmDialog).toBeHidden()
    await expect(taxonomy.row('AJAX').first()).toContainText('Active')

    await taxonomy.addSkill.click()
    await taxonomy.dialogName.fill(uniq('Temp skill'))
    await taxonomy.page.keyboard.press('Escape')
    await expect(taxonomy.dialog).toBeHidden()
  })

  test('TC-ACT-06 radio buttons and textarea on the application form', async ({ applyForm, openJob, confirmedResumeId }) => {
    expect(confirmedResumeId).toBeGreaterThan(0)
    await applyForm.open(openJob.id)
    await applyForm.writeCoverLetter.check()
    await expect(applyForm.writeCoverLetter).toBeChecked()
    await applyForm.coverLetterText.fill('I would like to join your Python team.')
    await applyForm.noCoverLetter.check()
    await expect(applyForm.noCoverLetter).toBeChecked()
  })
})
