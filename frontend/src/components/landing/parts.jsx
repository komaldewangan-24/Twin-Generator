import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Spinner } from '../ui'
import { apiErrorMessage } from '../../lib/api'
import { useAuthStore } from '../../stores/authStore'

/** A one-row sign-in: email, password and the button side by side (stacked on a phone). */
export function InlineSignIn() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not sign in. Check your connection and try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="max-w-xl">
      <p className="label !text-flag-ink">Welcome back</p>
      <div className="mt-2 grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
        <input type="email" required aria-label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="you@business.com" />
        <input type="password" required aria-label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" placeholder="Password" />
        <button type="submit" disabled={loading} className="btn btn-flag px-6 py-3">
          {loading ? <><Spinner className="h-4 w-4" /> Signing in</> : 'Sign in'}
        </button>
      </div>
      {error && <p role="alert" className="mt-2.5 rounded-[3px] border border-fail/40 bg-fail-soft px-3 py-2 text-sm text-fail">{error}</p>}
      <p className="mt-3 text-sm text-graphite">
        New here?{' '}
        <Link to="/signup" className="font-semibold text-ink underline decoration-flag decoration-2 underline-offset-4">Create your first scan</Link>
      </p>
    </form>
  )
}

export function ScanLine() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="h-full animate-scan border-t-2 border-flag/80 shadow-[0_-6px_14px_-4px_rgb(255_90_31/0.6)]" />
    </div>
  )
}
