import fs from 'node:fs'
import path from 'node:path'

import aliases from '../../test-data/skill-aliases.json'
import { expect, test } from '../../fixtures/test-fixtures'

/** Data-driven: JSON rows drive the skill picker; CSV rows drive job creation per job type. */
test.describe('Data-driven: skill aliases resolve to ESCO skills', { tag: ['@regression', '@data-driven'] }, () => {
  for (const row of aliases) {
    test(`DD-SKL "${row.query}" suggests ${row.expectedSkill}`, async ({ jobForm }) => {
      await jobForm.goto()
      const search = jobForm.page.waitForResponse((r) => r.url().includes(`/api/skills?q=${row.query}`))
      await jobForm.requiredSkillInput.fill(row.query)
      await search
      await expect(jobForm.page.getByRole('listbox').getByRole('option').first()).toContainText(row.expectedSkill)
    })
  }
})

const csvRows = fs
  .readFileSync(path.join(__dirname, '../../test-data/job-types.csv'), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [label, value, title] = line.split(',')
    return { label, value, title }
  })

test.describe('Data-driven: publish one job per job type (CSV)', { tag: ['@regression', '@data-driven', '@api'] }, () => {
  for (const row of csvRows) {
    test(`DD-TYPE ${row.label} job is stored as ${row.value}`, async ({ api, users }) => {
      const skillId = await api.skillId(users.recruiter.id, 'git')
      const job = await api.createJob(users.recruiter.id, {
        title: `${row.title} ${Date.now()}`,
        location: 'Remote',
        job_type: row.value as 'internship',
        description: 'CSV-driven',
        requirements: [{ kind: 'skill', priority: 'required', skill_id: skillId }],
      })
      expect(job.job_type).toBe(row.value)
      expect(job.status).toBe('open')
      await api.archiveJob(users.recruiter.id, job.id)
    })
  }
})
