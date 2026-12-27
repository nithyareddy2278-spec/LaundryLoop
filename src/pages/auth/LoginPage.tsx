import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Brand } from '../../components/common/Brand'
import { useApp } from '../../context/AppContext'

export function LoginPage() {
  const { signIn } = useApp()
  const navigate = useNavigate()

  function openPortal(role: 'student' | 'admin') {
    signIn(role)
    navigate(role === 'admin' ? '/admin' : '/student', { replace: true })
  }

  return (
    <main className="entry-page">
      <header className="entry-header">
        <Brand />
        <Link to="/register" className="text-link">Register</Link>
      </header>
      <section className="entry-card" aria-labelledby="login-title">
        <h1 id="login-title">Log in</h1>
        <div className="portal-list">
          <button type="button" onClick={() => openPortal('student')}>
            <GraduationCap aria-hidden="true" size={20} />
            <span>Student portal</span>
            <ArrowRight aria-hidden="true" size={16} />
          </button>
          <button type="button" onClick={() => openPortal('admin')}>
            <ShieldCheck aria-hidden="true" size={20} />
            <span>Admin portal</span>
            <ArrowRight aria-hidden="true" size={16} />
          </button>
        </div>
      </section>
    </main>
  )
}
