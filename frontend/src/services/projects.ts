import type { NewProject, Project } from '../types/project'

// MOCK FIXTURES (provisional): replace with real API calls once the contract is shared.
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
  await delay()
  return [...projects]
}

export async function getProject(id: string): Promise<Project | null> {
  await delay()
  return projects.find((p) => p.id === id) ?? null
}

export async function createProject(input: NewProject): Promise<Project> {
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