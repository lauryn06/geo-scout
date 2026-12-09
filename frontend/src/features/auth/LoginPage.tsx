import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth'

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setError('')
    setLoading(true)
    const ok = await login(email.trim(), password)
    setLoading(false)
    if (ok) navigate('/')
    else setError('Sign-in failed. Check your details and try again.') // generic on purpose
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm border-2 border-ink bg-white p-6" noValidate>
        <h1 className="mb-1 text-2xl font-bold">GEO-SCOUT ANALYZER</h1>
        <p className="mb-6 text-sm">Sign in to continue.</p>

        <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          className="mb-4 w-full border-2 border-ink px-3 py-2"
        />

        <label htmlFor="password" className="mb-1 block text-sm font-semibold">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          className="mb-4 w-full border-2 border-ink px-3 py-2"
        />

        {error && (
          <p role="alert" className="mb-4 border-2 border-ink bg-surface px-3 py-2 text-sm font-semibold">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand px-4 py-3 font-bold text-white active:bg-brand-dark disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="mt-4 text-xs"><strong>PROVISIONAL:</strong> mock sign-in (any email + 6+ character password).</p>
      </form>
    </div>
  )
}