import { Link, useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'
import { NewPasswordFields, newPasswordError } from './PasswordFields'

export function RegisterPage() {
  const { register } = useApp()
  const navigate = useNavigate()

  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const rollNumber = String(data.get('rollNumber')).trim()

    const password = String(data.get('password'))
    const validation = !name || !rollNumber ? 'Enter your full name and roll number.' : newPasswordError(password, String(data.get('confirmPassword')))
    setError(validation)
    setMessage('')
    if (validation) return

    setBusy(true)
    setMessage('')
    try {
      const signedIn = await register(name, String(data.get('email')).trim(), String(data.get('block')), rollNumber, password)
      if (signedIn) navigate('/student', { replace: true })
      else setMessage('Check your email to confirm your account. If you already registered, log in or reset your password.')
    } catch (error) {
      const failure = error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Registration failed.'
      setError(/already registered|already exists/i.test(failure) ? 'An account already exists for this email. Log in or reset your password.' : failure)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="entry-page">
      <header className="entry-header">
        <Brand />
        <Link to="/login" className="text-link">Log in</Link>
      </header>
      <section className="entry-card" aria-labelledby="register-title">
        <h1 id="register-title">Student registration</h1>
        <form className="form-stack" onSubmit={submit}>
          <label>Full name<input name="name" autoComplete="name" required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
          <div className="form-row">
            <label>Roll number<input name="rollNumber" defaultValue="1234" required /></label>
            <label>
              Hostel block
              <select name="block" defaultValue="B">
                <option>A</option>
                <option>B</option>
                <option>C</option>
                <option>D</option>
              </select>
            </label>
          </div>
          <NewPasswordFields />
          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
          <button className="button button-primary button-full" disabled={busy}>Register</button>
        </form>
      </section>
    </main>
  )
}
