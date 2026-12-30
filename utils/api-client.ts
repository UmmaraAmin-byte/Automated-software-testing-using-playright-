import { type APIRequestContext, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

export const API_URL = process.env.API_URL ?? 'http://localhost:8000'

export type Role = 'candidate' | 'recruiter' | 'administrator'
export type DemoUser = { id: number; role: Role; full_name: string; email: string }

export type JobRequirement = {
  kind: 'skill' | 'experience' | 'education'
  priority: 'required' | 'preferred'
  skill_id?: number
  min_years?: number
  education_level?: string
}

export type JobInput = {
  title: string
  location: string
  job_type: 'internship' | 'entry_level' | 'mid_level'
  description: string
  department?: string
  openings?: number
  uses_assessment?: boolean
  uses_ai_interview?: boolean
  requirements: JobRequirement[]
}

/** Unique suffix so parallel tests and repeated runs never collide on shared data. */
export function uniq(prefix: string): string {
  return `${prefix} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/**
 * Thin, typed wrapper over Playwright's APIRequestContext for the UpLinq REST API.
 * The increment's approved demo sign-in sends the seeded user's id in X-User-Id.
 */
export class UplinqApi {
  constructor(private readonly request: APIRequestContext) {}

  private headers(userId?: number): Record<string, string> {
    return userId ? { 'X-User-Id': String(userId) } : {}
  }

  async demoUsers(): Promise<DemoUser[]> {
    const res = await this.request.get(`${API_URL}/api/dev/demo-users`)
    expect(res.ok()).toBeTruthy()
    return (await res.json()).items
  }

  async user(role: Role): Promise<DemoUser> {
    const user = (await this.demoUsers()).find((u) => u.role === role)
    if (!user) throw new Error(`No seeded ${role}. Run: python -m seed.load`)
    return user
  }

  async skillId(userId: number, query: string): Promise<number> {
    const res = await this.request.get(`${API_URL}/api/skills`, {
      params: { q: query },
      headers: this.headers(userId),
    })
    expect(res.ok()).toBeTruthy()
    const items = (await res.json()).items
    if (!items.length) throw new Error(`No skill matches "${query}"`)
    return items[0].id
  }

  async createJob(recruiterId: number, job: JobInput) {
    const res = await this.request.post(`${API_URL}/api/recruiter/jobs`, {
      data: job,
      headers: this.headers(recruiterId),
    })
    expect(res.status(), await res.text()).toBe(201)
    return res.json()
  }

  async closeJob(recruiterId: number, jobId: number) {
    return this.request.post(`${API_URL}/api/recruiter/jobs/${jobId}/close`, {
      headers: this.headers(recruiterId),
    })
  }

  async archiveJob(recruiterId: number, jobId: number) {
    return this.request.post(`${API_URL}/api/recruiter/jobs/${jobId}/archive`, {
      headers: this.headers(recruiterId),
    })
  }

  async resumes(candidateId: number) {
    const res = await this.request.get(`${API_URL}/api/resumes`, {
      headers: this.headers(candidateId),
    })
    expect(res.ok()).toBeTruthy()
    return res.json() as Promise<Array<{ id: number; status: string; is_default: boolean; label: string }>>
  }

  async uploadResume(candidateId: number, filePath: string, label?: string) {
    const res = await this.request.post(`${API_URL}/api/resumes`, {
      headers: this.headers(candidateId),
      multipart: {
        file: {
          name: path.basename(filePath),
          mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: fs.readFileSync(filePath),
        },
        ...(label ? { label } : {}),
      },
    })
    expect(res.status(), await res.text()).toBe(201)
    return res.json()
  }

  /** Polls until the background parser leaves Processing. */
  async waitForParsed(candidateId: number, versionId: number, timeoutMs = 60_000) {
    let status = 'processing'
    await expect
      .poll(
        async () => {
          const res = await this.request.get(`${API_URL}/api/resumes/${versionId}`, {
            headers: this.headers(candidateId),
          })
          status = (await res.json()).status
          return status
        },
        { timeout: timeoutMs, intervals: [500, 1000, 2000] },
      )
      .not.toBe('processing')
    return status
  }

  async confirmResume(candidateId: number, versionId: number, makeDefault = true) {
    const res = await this.request.post(`${API_URL}/api/resumes/${versionId}/confirm`, {
      headers: this.headers(candidateId),
      data: { make_default: makeDefault, apply_to_profile: false },
    })
    expect(res.ok(), await res.text()).toBeTruthy()
    return res.json()
  }

  /** Makes sure the candidate has a confirmed default resume (uploads one if needed). */
  async ensureConfirmedResume(candidateId: number, filePath: string): Promise<number> {
    const existing = (await this.resumes(candidateId)).find(
      (r) => r.status === 'confirmed' && r.is_default,
    )
    if (existing) return existing.id
    const created = await this.uploadResume(candidateId, filePath, 'E2E default resume')
    const status = await this.waitForParsed(candidateId, created.id)
    expect(status).toBe('review_needed')
    await this.confirmResume(candidateId, created.id, true)
    return created.id
  }

  async apply(candidateId: number, jobId: number, resumeVersionId: number, coverLetter?: string) {
    const res = await this.request.post(`${API_URL}/api/applications`, {
      headers: this.headers(candidateId),
      data: { job_id: jobId, resume_version_id: resumeVersionId, cover_letter: coverLetter ?? null },
    })
    expect(res.status(), await res.text()).toBe(201)
    return res.json()
  }
}
