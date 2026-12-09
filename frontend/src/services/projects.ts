import type { NewProject, Project } from '../types/project'
import { api, ApiError, USE_MOCK } from './api'

// MOCK FIXTURES (provisional). Endpoint paths below are PROVISIONAL until the contract is shared.
let projects: Project[] = [
  {
    id: 'kangankunde-core',
    title: 'Kangankunde core',
    commodity: 'Provisional',
    area: 'Kangankunde core',
    owner: 'Unassigned',
    status: 'Setup',
    boundaryStatus: 'Not supplied',
    datasetCount: 0,
    latestRun: null,
    warnings: ['Core boundary has not been supplied yet (provisional).'],
  },
]

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms))

export async function getProjects(): Promise<Project[]> {
  if (!USE_MOCK) return api.get<Project[]>('/projects')
  await delay()
  return [...projects]
}

export async function getProject(id: string): Promise<Project | null> {
  if (!USE_MOCK) {
    try {
      return await api.get<Project>(`/projects/${encodeURIComponent(id)}`)
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null
      throw e
    }
  }
  await delay()
  return projects.find((p) => p.id === id) ?? null
}

export async function createProject(input: NewProject): Promise<Project> {
  if (!USE_MOCK) return api.post<Project>('/projects', input)
  await delay()
  const project: Project = {
    ...input,
    id: crypto.randomUUID(),
    status: 'Setup',
    boundaryStatus: 'Not supplied',
    datasetCount: 0,
    latestRun: null,
    warnings: ['Boundary has not been supplied yet (provisional).'],
  }
  projects = [project, ...projects]
  return project
}