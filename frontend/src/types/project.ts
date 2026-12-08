export type ProjectStatus = 'Setup' | 'Active' | 'Completed'
export type BoundaryStatus = 'Not supplied' | 'Uploaded' | 'Validated'

export interface Project {
  id: string
  title: string
  commodity: string
  area: string
  owner: string
  status: ProjectStatus
  boundaryStatus: BoundaryStatus
  datasetCount: number
  latestRun: string | null
  warnings: string[]
}

export type NewProject = Pick<Project, 'title' | 'commodity' | 'area' | 'owner'>