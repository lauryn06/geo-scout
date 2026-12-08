import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { EmptyState, ErrorPanel, LoadingState } from '../../components/StateMessage'
import { useAuth } from '../auth/useAuth'
import { createProject, getProjects } from '../../services/projects'
import type { Project } from '../../types/project'

export default function ProjectsPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({ title: '', commodity: '', area: '' })

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setProjects(await getProjects())
    } catch {
      setError('Could not load projects.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.commodity.trim() || !form.area.trim()) {
      setFormError('Fill in title, commodity and area.')
      return
    }
    setFormError('')
    setSaving(true)
    try {
      const p = await createProject({
        title: form.title.trim(),
        commodity: form.commodity.trim(),
        area: form.area.trim(),
        owner: user ?? 'Unassigned',
      })
      setProjects((prev) => [p, ...prev])
      setForm({ title: '', commodity: '', area: '' })
      setShowForm(false)
    } catch {
      setFormError('Could not create the project. Try again.')
    } finally {
      setSaving(false)
    }
  }

  const field = 'mb-3 w-full border-2 border-ink px-3 py-2'

  return (
    <>
      <PageHeader title="Projects" />
      <p className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK DATA: not connected to the API yet.
      </p>

      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-4 bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark"
      >
        {showForm ? 'Cancel' : 'New project'}
      </button>

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-6 max-w-md border-2 border-ink bg-white p-4">
          <label htmlFor="title" className="mb-1 block text-sm font-semibold">Title</label>
          <input id="title" className={field} value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <label htmlFor="commodity" className="mb-1 block text-sm font-semibold">Commodity</label>
          <input id="commodity" className={field} value={form.commodity}
            onChange={(e) => setForm({ ...form, commodity: e.target.value })} />
          <label htmlFor="area" className="mb-1 block text-sm font-semibold">Area</label>
          <input id="area" className={field} value={form.area}
            onChange={(e) => setForm({ ...form, area: e.target.value })} />
          {formError && <p role="alert" className="mb-3 text-sm font-bold">{formError}</p>}
          <button type="submit" disabled={saving}
            className="bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark disabled:opacity-60">
            {saving ? 'Creating…' : 'Create project'}
          </button>
        </form>
      )}

      {loading ? (
        <LoadingState text="Loading projects…" />
      ) : error ? (
        <ErrorPanel message={error} onRetry={load} />
      ) : projects.length === 0 ? (
        <EmptyState text="No projects yet. Create one to get started." />
      ) : (
        <div className="overflow-x-auto border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-ink bg-brand text-white">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Commodity</th>
                <th className="p-3">Area</th>
                <th className="p-3">Owner</th>
                <th className="p-3">Status</th>
                <th className="p-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-b border-ink">
                  <td className="p-3 font-semibold">{p.title}</td>
                  <td className="p-3">{p.commodity}</td>
                  <td className="p-3">{p.area}</td>
                  <td className="p-3">{p.owner}</td>
                  <td className="p-3"><StatusBadge label={p.status} /></td>
                  <td className="p-3">
                    <Link to={`/projects/${p.id}`}
                      className="inline-block border-2 border-ink px-3 py-1 font-bold active:bg-brand active:text-white">
                      Open
                    </Link>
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