import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EmptyState } from '../../components/StateMessage'
import { MOCK_LAYERS } from '../../services/analysis'
import { formatDateTime } from '../../utils/format'
import { useAnalysis } from './AnalysisContext'

export default function AnalysisPage() {
  const { runs, startRun } = useAnalysis()
  const [weights, setWeights] = useState<Record<string, string>>({})
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const selected = MOCK_LAYERS.filter((l) => l.id in weights)
  const criteria = selected.map((l) => ({
    layerId: l.id,
    layerName: l.name,
    weight: Number(weights[l.id]),
  }))
  const total = criteria.reduce((s, c) => s + (Number.isFinite(c.weight) ? c.weight : 0), 0)

  const problems: string[] = []
  if (selected.length === 0) problems.push('Select at least one layer.')
  if (selected.some((l) => weights[l.id].trim() === '')) problems.push('Enter a weight for every selected layer.')
  if (criteria.some((c) => c.weight < 0 || c.weight > 100)) problems.push('Each weight must be between 0 and 100.')
  if (selected.length > 0 && Math.abs(total - 100) > 0.001) {
    problems.push(`Weights total ${total}%. They must total 100%.`)
  }

  const toggle = (id: string, on: boolean) =>
    setWeights((prev) => {
      const next = { ...prev }
      if (on) next[id] = ''
      else delete next[id]
      return next
    })

  const confirm = () => {
    startRun(criteria, simulateFailure)
    setConfirming(false)
  }

  return (
    <>
      <PageHeader title="Analysis" note="Choose layers, set weights, and run an analysis." />
      <p className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK DATA: layers and runs are simulated until the backend is connected. Layer names are placeholders.
      </p>

      <section className="mb-6">
        <h2 className="mb-2 font-bold">1. Choose layers and weights</h2>
        <ul>
          {MOCK_LAYERS.map((l) => {
            const on = l.id in weights
            return (
              <li key={l.id} className="mb-2 flex flex-wrap items-center gap-3 border-2 border-ink bg-white p-3">
                <input
                  id={`use-${l.id}`}
                  type="checkbox"
                  checked={on}
                  disabled={!l.eligible}
                  onChange={(e) => toggle(l.id, e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                <label htmlFor={`use-${l.id}`} className="text-sm font-bold">{l.name}</label>
                <StatusBadge label={l.kind} />
                {!l.eligible && <span className="text-xs font-semibold">Not eligible: {l.reason}</span>}
                {on && (
                  <span className="ml-auto flex items-center gap-2">
                    <label htmlFor={`w-${l.id}`} className="text-xs font-semibold">Weight %</label>
                    <input
                      id={`w-${l.id}`}
                      type="number"
                      min={0}
                      max={100}
                      value={weights[l.id]}
                      onChange={(e) => setWeights({ ...weights, [l.id]: e.target.value })}
                      className="w-24 border-2 border-ink px-2 py-1 text-sm"
                    />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 font-bold">2. Review and run</h2>
        <div className="border-2 border-ink bg-white p-4">
          <p className="mb-2 text-sm font-semibold">
            Selected: {selected.length} · Weight total: {total}%
          </p>
          {problems.length > 0 && (
            <ul role="alert" className="mb-3 list-disc pl-5 text-sm font-semibold">
              {problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
          <div className="mb-3">
            <input
              id="sim-fail"
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="mr-2 h-4 w-4 accent-brand"
            />
            <label htmlFor="sim-fail" className="text-sm">Simulate a failed run (mock testing only)</label>
          </div>
          <button
            onClick={() => setConfirming(true)}
            disabled={problems.length > 0}
            className="bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark disabled:opacity-50"
          >
            Run analysis
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-bold">Analysis runs</h2>
        {runs.length === 0 ? (
          <EmptyState text="No runs yet." />
        ) : (
          <div className="overflow-x-auto border-2 border-ink bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b-2 border-ink bg-brand text-white">
                <tr>
                  <th className="p-3">Run ID</th>
                  <th className="p-3">Started</th>
                  <th className="p-3">Layers</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id} className="border-b border-ink align-top">
                    <td className="p-3 font-semibold">{r.id}</td>
                    <td className="p-3">{formatDateTime(r.createdAt)}</td>
                    <td className="p-3">{r.criteria.map((c) => `${c.layerName} (${c.weight}%)`).join(', ')}</td>
                    <td className="p-3" role="status">
                      <StatusBadge label={r.status} />
                      {r.status === 'Running' && (
                        <div
                          role="progressbar"
                          aria-valuenow={r.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${r.id} progress`}
                          className="mt-2 h-3 w-32 border-2 border-ink bg-white"
                        >
                          <div className="h-full bg-brand" style={{ width: `${r.progress}%` }} />
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      {r.status === 'Failed' && r.error}
                      {r.status === 'Completed' && (
                        <Link to="/targets" className="border-2 border-ink px-3 py-1 text-xs font-bold active:bg-brand active:text-white">
                          View targets
                        </Link>
                      )}
                      {(r.status === 'Queued' || r.status === 'Running') && '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirming && (
        <ConfirmDialog
          title="Run analysis?"
          message={`Layers: ${criteria.map((c) => `${c.layerName} ${c.weight}%`).join(', ')}. This starts a mock run.`}
          confirmLabel="Run"
          onConfirm={confirm}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}