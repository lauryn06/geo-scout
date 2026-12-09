import type { EligibleLayer, Target } from '../types/analysis'

// MOCK / PROVISIONAL: replace with API calls once Joshua shares the contract.

export const MOCK_LAYERS: EligibleLayer[] = [
  { id: 'mock-a', name: 'Provisional layer A', kind: 'Derived', eligible: true },
  { id: 'mock-b', name: 'Provisional layer B', kind: 'Derived', eligible: true },
  { id: 'mock-c', name: 'Provisional layer C', kind: 'Raw', eligible: false, reason: 'Not validated yet' },
]

//  Replace with backend output.
export function mockTargets(runId: string): Target[] {
  return [
    { id: `${runId}-1`, runId, rank: 1, name: 'MOCK-01', score: 0.82, class: 'High', areaHa: 12.5,
      evidence: ['Mock evidence (not real data)'], missingInputs: [] },
    { id: `${runId}-2`, runId, rank: 2, name: 'MOCK-02', score: 0.64, class: 'Medium', areaHa: 8.1,
      evidence: ['Mock evidence (not real data)'], missingInputs: ['Provisional layer C'] },
    { id: `${runId}-3`, runId, rank: 3, name: 'MOCK-03', score: 0.31, class: 'Low', areaHa: 20.4,
      evidence: [], missingInputs: ['Provisional layer B', 'Provisional layer C'] },
  ]
}