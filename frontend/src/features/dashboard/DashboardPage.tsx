import PageHeader from '../../components/PageHeader'
import { useAnalysis } from '../analysis/AnalysisContext'

// MOCK DATA: replace with API calls
const recent = [{ title: 'Kangankunde core', commodity: 'Provisional', status: 'Setup' }]

export default function DashboardPage() {
  const { runs } = useAnalysis()
  const stats = [
    { label: 'Projects', value: 1 },
    { label: 'Datasets validated', value: 0 },
    { label: 'Processing jobs', value: 0 },
    { label: 'Analysis runs', value: runs.length },
  ]

  return (
    <>
      <PageHeader title="Dashboard" />
      <p className="mb-6 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK DATA: not connected to the API yet.
      </p>

      <section className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border-2 border-ink bg-white p-4">
            <div className="text-3xl font-bold text-brand">{s.value}</div>
            <div className="text-sm">{s.label}</div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold">Recent projects</h2>
        <div className="overflow-x-auto border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-ink bg-brand text-white">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Commodity</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.title} className="border-b border-ink">
                  <td className="p-3">{r.title}</td>
                  <td className="p-3">{r.commodity}</td>
                  <td className="p-3">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}