import { useState, type FormEvent } from 'react'
import { GraduationCap, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'

export function LoginPage() {
  const { signIn, user } = useApp()
  const navigate = useNavigate()
  const [portal, setPortal] = useState<'student' | 'admin' | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const data = new FormData(event.currentTarget)
    try {
      const role = await signIn(String(data.get('email')), String(data.get('password')))
      navigate(role === 'admin' ? '/admin' : '/student', { replace: true })
    } catch (failure) {
      setError(failure && typeof failure === 'object' && 'message' in failure ? String(failure.message) : 'Sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="entry-page">
      <header className="entry-header"><Brand /><Link to="/register" className="text-link">Register</Link></header>
      <section className="entry-card" aria-labelledby="login-title">
        <h1 id="login-title">{portal ? `Log in to the ${portal} portal` : 'Log in'}</h1>
        {user && <p><Link className="text-link" to={user.role === 'admin' ? '/admin' : '/student'}>Continue as {user.name}</Link></p>}
        <div className="portal-list">
          <button type="button" aria-pressed={portal === 'student'} onClick={() => setPortal('student')}><GraduationCap size={20} /> Student portal</button>
          <button type="button" aria-pressed={portal === 'admin'} onClick={() => setPortal('admin')}><ShieldCheck size={20} /> Admin portal</button>
        </div>
        {portal && (
          <form className="form-stack" onSubmit={submit} style={{ marginTop: 16 }}>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <Link className="text-link" to="/reset-password">Forgot password?</Link>
            {error && <p role="alert">{error}</p>}
            <button className="button button-primary button-full" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
          </form>
        )}
      </section>
    </main>
  )
}
