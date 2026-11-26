import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Corners, Spinner } from '../ui'
import { apiErrorMessage } from '../../lib/api'
import { useAuthStore } from '../../stores/authStore'

export function SignInCard({ flat = false }) {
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
    <div className={flat ? 'relative' : 'sheet p-7 shadow-[8px_8px_0_var(--color-ink)] sm:p-8'}>
      {!flat && <Corners className="text-ink/30" />}
      <p className="label !text-flag-ink">Welcome back</p>
      <h2 className="mt-1.5 text-3xl font-semibold">Sign in</h2>
      <form onSubmit={submit} className="mt-5 space-y-3.5">
        <label className="block">
          <span className="label">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field mt-1.5" placeholder="you@business.com" />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-1.5" />
        </label>
        {error && <p role="alert" className="rounded-[3px] border border-fail/40 bg-fail-soft px-3 py-2 text-sm text-fail">{error}</p>}
        <button type="submit" disabled={loading} className="btn btn-flag w-full py-3">
          {loading ? <><Spinner className="h-4 w-4" /> Signing in</> : 'Sign in'}
        </button>
      </form>
      <p className="mt-5 border-t border-dashed border-rule-strong pt-4 text-sm text-graphite">
        New here?{' '}
        <Link to="/signup" className="font-semibold text-ink underline decoration-flag decoration-2 underline-offset-4">Create an account</Link>
      </p>
    </div>
  )
}

export function ScanLine() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="h-full animate-scan border-t-2 border-flag/80 shadow-[0_-6px_14px_-4px_rgb(255_90_31/0.6)]" />
    </div>
  )
}

/* -------------------------------------------------------------------------- A: sign in on the page */
