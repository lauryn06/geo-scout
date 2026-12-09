import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import type { AnalysisRun, Criterion, Target } from '../../types/analysis'
import { mockTargets } from '../../services/analysis'

interface AnalysisState {
  runs: AnalysisRun[]
  latestCompleted: AnalysisRun | null
  targets: Target[]
  startRun: (criteria: Criterion[], simulateFailure: boolean) => void
    targetsByRun: Record<string, Target[]>
}

const Ctx = createContext<AnalysisState | null>(null)

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [runs, setRuns] = useState<AnalysisRun[]>([])
  const [targetsByRun, setTargetsByRun] = useState<Record<string, Target[]>>({})
  const counter = useRef(0)

  const patch = (id: string, changes: Partial<AnalysisRun>) =>
    setRuns((p) => p.map((r) => (r.id === id ? { ...r, ...changes } : r)))

  // MOCK run: simulates queued -> running -> completed/failed.
  const startRun = (criteria: Criterion[], simulateFailure: boolean) => {
    counter.current += 1
    const id = `RUN-${String(counter.current).padStart(3, '0')}`
    setRuns((p) => [
      { id, createdAt: new Date().toISOString(), status: 'Queued', progress: 0, criteria, error: null },
      ...p,
    ])

    setTimeout(() => {
      patch(id, { status: 'Running', progress: 0 })
      let pct = 0
      const timer = setInterval(() => {
        pct += 20
        if (simulateFailure && pct >= 60) {
          clearInterval(timer)
          patch(id, { status: 'Failed', error: 'Mock failure: simulated error from the analysis service.' })
          return
        }
        patch(id, { progress: pct })
        if (pct >= 100) {
          clearInterval(timer)
          patch(id, { status: 'Completed', progress: 100 })
          setTargetsByRun((p) => ({ ...p, [id]: mockTargets(id) }))
        }
      }, 600)
    }, 1200)
  }

  const latestCompleted = runs.find((r) => r.status === 'Completed') ?? null
  const targets = latestCompleted ? targetsByRun[latestCompleted.id] ?? [] : []

  return (
    <Ctx.Provider value={{ runs, latestCompleted, targets, targetsByRun, startRun }}>
      {children}
    </Ctx.Provider>
  )
}

export function useAnalysis() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAnalysis must be used inside AnalysisProvider')
  return ctx
}