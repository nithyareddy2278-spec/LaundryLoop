import { Link, useNavigate } from 'react-router-dom'
import type { FormEvent } from 'react'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'

export function RegisterPage() {
  const { register } = useApp()
  const navigate = useNavigate()

  function submit(event: FormEvent<HTMLFormElement>) {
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

    register(name, String(data.get('email')), String(data.get('block')), rollNumber)
    navigate('/student', { replace: true })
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
          <button className="button button-primary button-full">Register</button>
        </form>
      </section>
    </main>
  )
}
