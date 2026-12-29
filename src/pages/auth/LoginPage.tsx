import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'
import { LoginPasswordField } from './PasswordFields'

export function LoginPage({ portal = 'student' }: { portal?: 'student' | 'admin' }) {
  const { signIn, user, authReady } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const requestedPath = location.state?.returnTo ?? location.state?.machinePath
  const path = typeof requestedPath === 'string' ? requestedPath.split(/[?#]/, 1)[0] : ''
  const sharedPath = portal === 'student' && /^(\/machine\/\d+|\/live)$/.test(path)
  const portalPath = portal === 'student'
    ? /^\/student(?:\/(?:machine\/\d+|queue|laundry|notifications|report|profile))?$/.test(path)
    : /^\/admin(?:\/(?:machines|queue|reports))?$/.test(path)
  const returnTo = (sharedPath || portalPath) && typeof requestedPath === 'string' ? requestedPath : null
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const dashboard = portal === 'admin' ? '/admin' : '/student'
  const otherPortal = portal === 'admin' ? 'student' : 'admin'
  const wrongRole = portal === 'admin'
    ? 'This account does not have administrator access.'
    : 'This account uses the admin portal.'

  if (authReady && user && (sharedPath || user.role === portal)) {
    return <Navigate to={returnTo ?? dashboard} replace />
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const data = new FormData(event.currentTarget)
    try {
      const role = await signIn(String(data.get('email')).trim(), String(data.get('password')))
      if (!sharedPath && role !== portal) {
        setError(wrongRole)
        return
      }
      navigate(returnTo ?? dashboard, { replace: true })
    } catch (failure) {
      const message = failure && typeof failure === 'object' && 'message' in failure ? String(failure.message) : 'Sign-in failed.'
      setError(/invalid login credentials/i.test(message) ? 'The email address or password is incorrect.' : message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="entry-page">
      <header className="entry-header">
        <div className="entry-login-nav">
          <Link to="/" className="entry-back" aria-label="Back to portal selection"><ArrowLeft size={18} aria-hidden="true" /></Link>
          <Brand />
        </div>
        {portal === 'student' && <Link to="/register" className="text-link">Create account</Link>}
      </header>
      <section className="entry-card" aria-labelledby="login-title">
        <h1 id="login-title">{portal === 'admin' ? 'Admin Login' : returnTo ? 'Log in' : 'Student Login'}</h1>
        <form className="form-stack" onSubmit={submit}>
          <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={portal === 'admin' ? 'laundryloop.hackathon.admin@example.com' : ''} required /></label>
          <LoginPasswordField />
          <Link className="text-link" to="/reset-password" state={{ portal }}>Forgot password?</Link>
          {error ? <p role="alert">{error}</p> : user && user.role !== portal && <p role="status">{wrongRole}</p>}
          {user && user.role === otherPortal && <Link className="text-link" to={otherPortal === 'admin' ? '/admin/login' : '/login'}>Continue to the {otherPortal} portal</Link>}
          <button className="button button-primary button-full login-submit" aria-busy={busy} disabled={busy || !authReady}>{busy ? 'Signing in…' : 'Log in'}</button>
        </form>
      </section>
    </main>
  )
}
