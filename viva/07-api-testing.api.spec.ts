// VIVA TEST 7: API TESTING (no browser)
// This file runs in the "api" project, whose baseURL is the FastAPI backend (http://localhost:8000).
// Playwright's request fixture sends HTTP requests directly and we check status codes and JSON.
import { expect, test } from '../fixtures/test-fixtures'
import { uniq } from '../utils/api-client'

// Helper: the demo sign-in sends the user id in the X-User-Id header.
const as = (id: number) => ({ 'X-User-Id': String(id) })

test.describe('Viva 7: REST API', () => {
  test('API-03 POST /api/recruiter/jobs creates an open job (201)', async ({ request, users, api }) => {
    const skill = await api.skillId(users.recruiter.id, 'python') // look up the real skill id
    const res = await request.post('/api/recruiter/jobs', {
      headers: as(users.recruiter.id),
      data: { title: uniq('API Job'), location: 'Remote', job_type: 'internship', description: 'API', requirements: [{ kind: 'skill', priority: 'required', skill_id: skill }] },
    })
    expect(res.status()).toBe(201) // 201 Created
    const job = await res.json()
    // toMatchObject checks only the fields we list (a partial schema check).
    expect(job).toMatchObject({ status: 'open', applicant_count: 0, openings: 1 })
    await api.archiveJob(users.recruiter.id, job.id) // clean up
  })

  test('API-04 POST with an invalid body returns 422 validation_failed', async ({ request, users }) => {
    const res = await request.post('/api/recruiter/jobs', {
      headers: as(users.recruiter.id),
      data: { title: '', location: 'Remote', job_type: 'senior', description: 'x', requirements: [] }, // empty title, wrong type
    })
    expect(res.status()).toBe(422) // 422 Unprocessable: the backend validated the input (Pydantic)
    expect((await res.json()).error.code).toBe('validation_failed')
  })

  test('API-05 PUT updates an open job, then GET reads the change back', async ({ request, users, openJob }) => {
    // openJob is a custom fixture: it creates a job before the test and archives it afterwards.
    const res = await request.put(`/api/recruiter/jobs/${openJob.id}`, {
      headers: as(users.recruiter.id),
      data: { title: `${openJob.title} (updated)`, location: 'Islamabad', job_type: 'entry_level', openings: 3, description: 'Updated by PUT', requirements: [{ kind: 'skill', priority: 'required', skill_id: openJob.skillId }] },
    })
    expect(res.status()).toBe(200)
    const get = await request.get(`/api/recruiter/jobs/${openJob.id}`, { headers: as(users.recruiter.id) })
    expect((await get.json()).description).toBe('Updated by PUT') // the change was really saved
  })
})
