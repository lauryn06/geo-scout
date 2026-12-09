export type RunStatus = 'Queued' | 'Running' | 'Completed' | 'Failed'
export type TargetClass = 'High' | 'Medium' | 'Low'

export interface EligibleLayer {
  id: string
  name: string
  kind: 'Raw' | 'Derived'
  eligible: boolean
  reason?: string
}

export interface Criterion {
  layerId: string
  layerName: string
  weight: number
}

export interface AnalysisRun {
  id: string
  createdAt: string
  status: RunStatus
  progress: number
  criteria: Criterion[]
  error: string | null
}

export interface Target {
  id: string
  runId: string
  rank: number
  name: string
  score: number // relative within the run, 0 to 1
  class: TargetClass // relative class
  areaHa: number
  evidence: string[]
  missingInputs: string[]
}