import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { EmptyState } from '../../components/StateMessage'
import { useAnalysis } from '../analysis/AnalysisContext'

export default function TargetsPage() {
  const { latestCompleted, targets } = useAnalysis()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (!latestCompleted) {
    return (
      <>
        <PageHeader title="Targets" />
        <EmptyState text="No completed analysis run yet." />
        <Link to="/analysis" className="mt-3 inline-block border-2 border-ink px-3 py-1 text-sm font-bold active:bg-brand active:text-white">
          Go to Analysis
        </Link>
      </>
    )
  }

  const sorted = [...targets].sort((a, b) => a.rank - b.rank)
  const selected = sorted.find((t) => t.id === selectedId) ?? null

  return (
    <>
      <PageHeader title="Targets" note={`Ranked candidates from ${latestCompleted.id}.`} />
      <p className="mb-2 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK DATA: these targets are simulated, not real results.
      </p>
      <p className="mb-4 text-sm">
        Targets are ranked candidates for review, not confirmed discoveries. The score is a relative ranking within this run. It is not a confidence or a probability.
      </p>

      <div className="mb-6 overflow-x-auto border-2 border-ink bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-ink bg-brand text-white">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Target</th>
              <th className="p-3">Relative score</th>
              <th className="p-3">Relative class</th>
              <th className="p-3">Area (ha)</th>
              <th className="p-3">Missing inputs</th>
              <th className="p-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((t) => (
              <tr key={t.id} className={`border-b border-ink ${t.id === selectedId ? 'bg-surface' : ''}`}>
                <td className="p-3 font-semibold">{t.rank}</td>
                <td className="p-3 font-semibold">{t.name}</td>
                <td className="p-3">{t.score.toFixed(2)}</td>
                <td className="p-3"><StatusBadge label={t.class} /></td>
                <td className="p-3">{t.areaHa}</td>
                <td className="p-3">{t.missingInputs.length}</td>
                <td className="p-3">
                  <button
                    onClick={() => setSelectedId(t.id === selectedId ? null : t.id)}
                    className="border-2 border-ink px-3 py-1 text-xs font-bold active:bg-brand active:text-white"
                  >
                    {t.id === selectedId ? 'Hide' : 'Review'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <section className="border-2 border-ink bg-white p-4">
          <h2 className="mb-3 text-lg font-bold">{selected.name}</h2>

          <h3 className="text-sm font-bold">Evidence</h3>
          {selected.evidence.length === 0 ? (
            <p className="mb-3 text-sm">No evidence recorded.</p>
          ) : (
            <ul className="mb-3 list-disc pl-5 text-sm">
              {selected.evidence.map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}

          <h3 className="text-sm font-bold">Missing inputs</h3>
          {selected.missingInputs.length === 0 ? (
            <p className="mb-3 text-sm">None reported.</p>
          ) : (
            <ul className="mb-3 list-disc pl-5 text-sm">
              {selected.missingInputs.map((m) => <li key={m}>{m}</li>)}
            </ul>
          )}

          <h3 className="text-sm font-bold">Map location</h3>
          <p className="text-sm">
            No geometry supplied for this target yet. Selecting it on the map needs geometry from the backend.
          </p>
        </section>
      )}
    </>
  )
}