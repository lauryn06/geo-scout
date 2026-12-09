import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { EmptyState } from '../../components/StateMessage'
import { downloadText, targetsToCsv } from '../../utils/csv'
import { formatDateTime } from '../../utils/format'
import { useAnalysis } from '../analysis/AnalysisContext'

export default function ReportsPage() {
  const { runs, targetsByRun } = useAnalysis()
  const [message, setMessage] = useState('')
  const completed = runs.filter((r) => r.status === 'Completed')

  const download = (runId: string) => {
    const file = `geo-scout-${runId}-targets.csv`
    downloadText(file, targetsToCsv(targetsByRun[runId] ?? []))
    setMessage(`Downloaded ${file}`)
  }

  return (
    <>
      <PageHeader title="Reports" note="Exports from completed analysis runs." />
      <p className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK DATA: exports contain simulated targets (marked MOCK in the file). Formats are provisional.
      </p>

      {message && (
        <p role="status" className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-semibold">
          {message}
        </p>
      )}

      {completed.length === 0 ? (
        <>
          <EmptyState text="No reports yet. A report appears after an analysis run completes." />
          <Link to="/analysis" className="mt-3 inline-block border-2 border-ink px-3 py-1 text-sm font-bold active:bg-brand active:text-white">
            Go to Analysis
          </Link>
        </>
      ) : (
        <div className="overflow-x-auto border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-ink bg-brand text-white">
              <tr>
                <th className="p-3">Report</th>
                <th className="p-3">Run ID</th>
                <th className="p-3">Run started</th>
                <th className="p-3">Format</th>
                <th className="p-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {completed.map((r) => (
                <tr key={r.id} className="border-b border-ink">
                  <td className="p-3 font-semibold">Targets export</td>
                  <td className="p-3">{r.id}</td>
                  <td className="p-3">{formatDateTime(r.createdAt)}</td>
                  <td className="p-3"><StatusBadge label="CSV" /></td>
                  <td className="p-3">
                    <button
                      onClick={() => download(r.id)}
                      className="border-2 border-ink px-3 py-1 text-xs font-bold active:bg-brand active:text-white"
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}