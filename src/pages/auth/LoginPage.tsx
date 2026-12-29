import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'
import { LoginPasswordField } from './PasswordFields'

export function LoginPage() {
  const { signIn, user, authReady } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const machinePath = typeof location.state?.machinePath === 'string' && /^\/machine\/\d+$/.test(location.state.machinePath)
    ? location.state.machinePath : null
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (authReady && user) return <Navigate to={machinePath ?? (user.role === 'admin' ? '/admin' : '/student')} replace />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const data = new FormData(event.currentTarget)
    try {
      const role = await signIn(String(data.get('email')).trim(), String(data.get('password')))
      navigate(machinePath ?? (role === 'admin' ? '/admin' : '/student'), { replace: true })
    } catch (failure) {
      const message = failure && typeof failure === 'object' && 'message' in failure ? String(failure.message) : 'Sign-in failed.'
      setError(/invalid login credentials/i.test(message) ? 'The email address or password is incorrect.' : message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="entry-page">
      <header className="entry-header"><Brand /><Link to="/register" className="text-link">Create account</Link></header>
      <section className="entry-card" aria-labelledby="login-title">
        <h1 id="login-title">Log in</h1>
        <form className="form-stack" onSubmit={submit}>
          <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
          <LoginPasswordField />
          <Link className="text-link" to="/reset-password">Forgot password?</Link>
          {error && <p role="alert">{error}</p>}
          <button className="button button-primary button-full" disabled={busy || !authReady}>{busy ? 'Signing in…' : 'Log in'}</button>
        </form>
      </section>
    </main>
  )
}
