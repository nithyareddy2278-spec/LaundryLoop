import { Link, useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'

export function RegisterPage() {
  const { register } = useApp()
  const navigate = useNavigate()

  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const rollNumber = String(data.get('rollNumber')).trim()

    if (!name || !rollNumber) {
      const field = form.elements.namedItem(!name ? 'name' : 'rollNumber') as HTMLInputElement
      field.value = ''
      field.reportValidity()
      return
    }

    setBusy(true)
    setMessage('')
    try {
      const signedIn = await register(name, String(data.get('email')), String(data.get('block')), rollNumber, String(data.get('password')))
      if (signedIn) navigate('/student', { replace: true })
      else setMessage('Check your email to confirm your account, then log in.')
    } catch (error) {
      setMessage(error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Registration failed.')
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
          <label>College email<input name="email" type="email" autoComplete="email" required /></label>
          <div className="form-row">
            <label>Roll number<input name="rollNumber" required /></label>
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
          <label>Password<input name="password" type="password" autoComplete="new-password" minLength={6} required /></label>
          {message && <p role="status">{message}</p>}
          <button className="button button-primary button-full" disabled={busy}>Register</button>
        </form>
      </section>
    </main>
  )
}
