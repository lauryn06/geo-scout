import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { EmptyState, ErrorPanel, LoadingState } from '../../components/StateMessage'
import { getProject } from '../../services/projects'
import type { Project } from '../../types/project'

const box = 'border-2 border-ink bg-white p-4'

export default function ProjectOverviewPage() {
  const { id = '' } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setProject(await getProject(id))
    } catch {
      setError('Could not load this project.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <LoadingState text="Loading project…" />
  if (error) return <ErrorPanel message={error} onRetry={load} />
  if (!project) return <EmptyState text="Project not found." />

  return (
    <>
      <PageHeader title={project.title} note="Project overview" />
      <p className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK DATA: not connected to the API yet.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={box}>
          <h2 className="mb-2 font-bold">Metadata</h2>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-1 text-sm">
            <dt className="font-semibold">Commodity</dt><dd>{project.commodity}</dd>
            <dt className="font-semibold">Area</dt><dd>{project.area}</dd>
            <dt className="font-semibold">Owner</dt><dd>{project.owner}</dd>
            <dt className="font-semibold">Status</dt><dd><StatusBadge label={project.status} /></dd>
          </dl>
        </section>

        <section className={box}>
          <h2 className="mb-2 font-bold">Core boundary</h2>
          <StatusBadge label={project.boundaryStatus} />
          <p className="mt-2 text-sm">
            Boundary is shown only once supplied and validated. Nothing is assumed.
          </p>
        </section>

        <section className={box}>
          <h2 className="mb-2 font-bold">Datasets</h2>
          <p className="mb-3 text-sm">{project.datasetCount} uploaded</p>
          <Link to="/datasets"
            className="inline-block border-2 border-ink px-3 py-1 text-sm font-bold active:bg-brand active:text-white">
            Go to data manager
          </Link>
        </section>

        <section className={box}>
          <h2 className="mb-2 font-bold">Latest analysis</h2>
          <p className="text-sm">{project.latestRun ?? 'No analysis runs yet.'}</p>
        </section>

        <section className={`${box} md:col-span-2`}>
          <h2 className="mb-2 font-bold">Map preview</h2>
          <div className="flex h-48 items-center justify-center border-2 border-dashed border-ink text-sm">
            Map preview arrives in Week 4.
          </div>
        </section>

        <section className={`${box} md:col-span-2`}>
          <h2 className="mb-2 font-bold">Warnings</h2>
          {project.warnings.length === 0 ? (
            <p className="text-sm">No warnings.</p>
          ) : (
            <ul className="list-disc pl-5 text-sm">
              {project.warnings.map((w) => <li key={w}>{w}</li>)}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}