import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

export const minimumPasswordLength = 8

export function newPasswordError(password: string, confirmation: string) {
  if (Array.from(password).length < minimumPasswordLength) {
    return `Enter at least ${minimumPasswordLength} characters for your password.`
  }
  if (password !== confirmation) return 'The passwords do not match.'
  return ''
}

function PasswordField({ label, name, newPassword = false, requirements = false }: {
  label: string
  name: string
  newPassword?: boolean
  requirements?: boolean
}) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <div className="entry-password">
      <label htmlFor={id}>{label}</label>
      <div className="input-with-button">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={newPassword ? 'new-password' : 'current-password'}
          aria-describedby={requirements ? `${id}-requirements` : undefined}
          minLength={requirements ? minimumPasswordLength : undefined}
          required
        />
        <button
          className="input-icon"
          type="button"
          onClick={() => setVisible(value => !value)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
        ><Icon size={18} aria-hidden="true" /></button>
      </div>
      {requirements && <small id={`${id}-requirements`}>Use at least {minimumPasswordLength} characters.</small>}
    </div>
  )
}

export function LoginPasswordField() {
  return <PasswordField name="password" label="Password" />
}

export function NewPasswordFields() {
  return (
    <>
      <PasswordField name="password" label="Password" newPassword requirements />
      <PasswordField name="confirmPassword" label="Confirm password" newPassword />
    </>
  )
}
