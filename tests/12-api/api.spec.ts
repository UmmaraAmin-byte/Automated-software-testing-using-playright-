import fs from 'node:fs'
import path from 'node:path'

import { expect, test } from '../../fixtures/test-fixtures'
import { uniq } from '../../utils/api-client'

/**
 * API testing against FastAPI directly (project "api", baseURL = API_URL).
 * Covers GET, POST, PUT, PATCH and DELETE, status codes, error bodies and schema checks.
 */
const RESUME = path.join(__dirname, '../../test-data/synthetic-resume.docx')
const as = (id: number) => ({ 'X-User-Id': String(id) })

test.describe('API: UpLinq REST endpoints', { tag: ['@api', '@regression'] }, () => {
  test('API-01 GET /api/health returns ok with the PostgreSQL version', { tag: '@smoke' }, async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('application/json')
    expect(await res.json()).toEqual(expect.objectContaining({ status: 'ok', database: 'ok' }))
  })

  test('API-02 GET /api/skills searches names and aliases (max 10)', async ({ request, users }) => {
    const res = await request.get('/api/skills', { params: { q: 'js' }, headers: as(users.recruiter.id) })
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.items.length).toBeLessThanOrEqual(10)
    expect(body.items[0]).toMatchObject({ name: 'JavaScript', matched_alias: 'JS' })
  })

  test('API-03 POST /api/recruiter/jobs creates an open job (201)', async ({ request, users, api }) => {
    const skill = await api.skillId(users.recruiter.id, 'python')
    const res = await request.post('/api/recruiter/jobs', {
      headers: as(users.recruiter.id),
      data: { title: uniq('API Job'), location: 'Remote', job_type: 'internship', description: 'API', requirements: [{ kind: 'skill', priority: 'required', skill_id: skill }] },
    })
    expect(res.status()).toBe(201)
    const job = await res.json()
    expect(job).toMatchObject({ status: 'open', applicant_count: 0, openings: 1 })
    expect(job.requirements[0]).toMatchObject({ kind: 'skill', priority: 'required', weight: 2 })
    await api.archiveJob(users.recruiter.id, job.id)
  })

  test('API-04 POST with an invalid body returns 422 validation_failed', async ({ request, users }) => {
    const res = await request.post('/api/recruiter/jobs', {
      headers: as(users.recruiter.id),
      data: { title: '', location: 'Remote', job_type: 'senior', description: 'x', requirements: [] },
    })
    expect(res.status()).toBe(422)
    const body = await res.json()
    expect(body.error.code).toBe('validation_failed')
    expect(JSON.stringify(body.error.details)).toContain('title')
  })

  test('API-05 PUT /api/recruiter/jobs/{id} updates an open job', async ({ request, users, openJob }) => {
    const res = await request.put(`/api/recruiter/jobs/${openJob.id}`, {
      headers: as(users.recruiter.id),
      data: { title: `${openJob.title} (updated)`, location: 'Islamabad', job_type: 'entry_level', openings: 3, description: 'Updated by PUT', requirements: [{ kind: 'skill', priority: 'required', skill_id: openJob.skillId }] },
    })
    expect(res.status()).toBe(200)
    expect(await res.json()).toMatchObject({ location: 'Islamabad', job_type: 'entry_level', openings: 3 })
    const get = await request.get(`/api/recruiter/jobs/${openJob.id}`, { headers: as(users.recruiter.id) })
    expect((await get.json()).description).toBe('Updated by PUT')
  })

  test('API-06 job state rules: close then archive; reopening is refused', async ({ request, users, openJob }) => {
    expect((await request.post(`/api/recruiter/jobs/${openJob.id}/close`, { headers: as(users.recruiter.id) })).status()).toBe(200)
    const put = await request.put(`/api/recruiter/jobs/${openJob.id}`, {
      headers: as(users.recruiter.id),
      data: { title: 'x', location: 'x', job_type: 'internship', description: 'x', requirements: [{ kind: 'skill', priority: 'required', skill_id: openJob.skillId }] },
    })
    expect(put.status()).toBe(409)
  })

  test('API-07 POST multipart resume upload, then PATCH rename and DELETE', async ({ request, users, api }) => {
    const upload = await request.post('/api/resumes', {
      headers: as(users.candidate.id),
      multipart: { file: { name: 'api-resume.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: fs.readFileSync(RESUME) }, label: 'API resume' },
    })
    expect(upload.status()).toBe(201)
    const version = await upload.json()
    expect(version).toMatchObject({ label: 'API resume', status: 'processing', source: 'uploaded' })
    await api.waitForParsed(users.candidate.id, version.id)

    const patch = await request.patch(`/api/resumes/${version.id}`, { headers: as(users.candidate.id), data: { label: 'API resume renamed' } })
    expect(patch.status()).toBe(200)
    expect((await patch.json()).label).toBe('API resume renamed')

    const del = await request.delete(`/api/resumes/${version.id}`, { headers: as(users.candidate.id) })
    expect(del.status()).toBe(204)
    const gone = await request.get(`/api/resumes/${version.id}`, { headers: as(users.candidate.id) })
    expect(gone.status()).toBe(404)
  })

  test('API-08 PUT and GET /api/my/preferences round-trip', async ({ request, users }) => {
    const prefs = { role: 'Python', location: 'Remote', job_type: 'internship' }
    const put = await request.put('/api/my/preferences', { headers: as(users.candidate.id), data: prefs })
    expect(put.status(), await put.text()).toBe(200)
    const get = await request.get('/api/my/preferences', { headers: as(users.candidate.id) })
    expect((await get.json()).filters).toMatchObject({ job_type: 'internship', location: 'Remote', role: 'Python' })
  })

  test('API-09 POST /api/applications, then duplicate is 409', async ({ request, users, openJob, confirmedResumeId }) => {
    const body = { job_id: openJob.id, resume_version_id: confirmedResumeId, cover_letter: 'Hello from the API test' }
    const first = await request.post('/api/applications', { headers: as(users.candidate.id), data: body })
    expect(first.status(), await first.text()).toBe(201)
    expect(await first.json()).toMatchObject({ job_id: openJob.id, stage: 'applied' })
    const second = await request.post('/api/applications', { headers: as(users.candidate.id), data: body })
    expect(second.status()).toBe(409)
  })

  test('API-10 admin skill: POST create, PUT rename, POST deactivate', async ({ request, users }) => {
    const name = uniq('API skill')
    const cats = await request.get('/api/admin/skills', { headers: as(users.administrator.id), params: { q: 'SQL' } })
    const category = (await cats.json()).items[0].category
    const created = await request.post('/api/admin/skills', { headers: as(users.administrator.id), data: { name, category, synonyms: [] } })
    expect(created.status(), await created.text()).toBe(201)
    const skill = await created.json()
    const renamed = await request.put(`/api/admin/skills/${skill.id}`, { headers: as(users.administrator.id), data: { name: `${name} v2`, category, synonyms: ['api-alias-' + skill.id] } })
    expect(renamed.status(), await renamed.text()).toBe(200)
    expect((await renamed.json()).name).toBe(`${name} v2`)
    const off = await request.post(`/api/admin/skills/${skill.id}/deactivate`, { headers: as(users.administrator.id) })
    expect(off.status()).toBe(200)
    expect(await off.json()).toMatchObject({ is_active: false, source: 'UpLinq' })
  })

  test('API-11 role checks: 401 without a user, 403 for the wrong role', async ({ request, users }) => {
    expect((await request.get('/api/me')).status()).toBe(401)
    expect((await request.get('/api/admin/skills', { headers: as(users.candidate.id) })).status()).toBe(403)
    expect((await request.post('/api/resumes', { headers: as(users.recruiter.id), multipart: { file: { name: 'a.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('x') } } })).status()).toBe(403)
  })

  test('API-12 DELETE a resume used by an application is refused (409)', async ({ request, users, openJob, confirmedResumeId, api }) => {
    await api.apply(users.candidate.id, openJob.id, confirmedResumeId)
    const del = await request.delete(`/api/resumes/${confirmedResumeId}`, { headers: as(users.candidate.id) })
    expect(del.status()).toBe(409)
  })
})
