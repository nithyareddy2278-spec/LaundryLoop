import { useState, useSyncExternalStore, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Brand } from '../../components/common/Brand'
import { db } from '../../services/supabase'
import { NewPasswordFields, newPasswordError } from './PasswordFields'

let recoveryMode = false
const recoveryListeners = new Set<() => void>()

// Listen as the client initializes, before React mounts the recovery route.
db.auth.onAuthStateChange(event => {
  if (event === 'PASSWORD_RECOVERY') recoveryMode = true
  else if (event === 'SIGNED_OUT') recoveryMode = false
  else return
  recoveryListeners.forEach(notify => notify())
})

function subscribeRecovery(notify: () => void) {
  recoveryListeners.add(notify)
  return () => { recoveryListeners.delete(notify) }
}

export function ResetPasswordPage() {
  const login = useLocation().state?.portal === 'admin' ? '/admin/login' : '/login'
  const recovery = useSyncExternalStore(subscribeRecovery, () => recoveryMode)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [complete, setComplete] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('')
    try {
      if (recovery) {
        const password = String(data.get('password'))
        const validation = newPasswordError(password, String(data.get('confirmPassword')))
        if (validation) {
          setMessage(validation)
          return
        }
        const { error } = await db.auth.updateUser({ password })
        if (error) throw error
        setComplete(true)
        await db.auth.signOut({ scope: 'local' })
        setMessage('Password updated. You can now log in.')
      } else {
        const { error } = await db.auth.resetPasswordForEmail(String(data.get('email')), {
          redirectTo: new URL('/reset-password', window.location.origin).href,
        })
        if (error) throw error
        setMessage('If the account exists, a reset link will arrive by email.')
      }
    } catch (error) {
      setMessage(error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Password reset failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="entry-page">
      <header className="entry-header"><Brand /><Link to={login} className="text-link">Log in</Link></header>
      <section className="entry-card" aria-labelledby="reset-title">
        <h1 id="reset-title">{complete ? 'Password updated' : recovery ? 'Choose a new password' : 'Reset password'}</h1>
        {!complete && (
          <form className="form-stack" onSubmit={submit}>
            {recovery
              ? <NewPasswordFields />
              : <label>Email<input key="email" name="email" type="email" autoComplete="email" required /></label>}
            <button className="button button-primary button-full" disabled={busy}>{recovery ? 'Save password' : 'Send reset link'}</button>
          </form>
        )}
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  )
}
