import { useEffect, useRef, type FormEvent } from 'react'
import { useApp } from '../../context/AppContext'
import { useStudentLaundry } from './studentLaundry'

export function WashDialog({ onClose }: { onClose: () => void }) {
  const { startWash, collect, busy, actionError } = useApp()
  const { session, machine } = useStudentLaundry()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  if (!session?.machine_id) return null
  const id = session.machine_id
  const starting = session.status === 'offered'
  const deadline = session.offered_at
    ? new Date(Date.parse(session.offered_at) + 10 * 60_000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const minutes = Number(new FormData(event.currentTarget).get('minutes'))
    if (await (starting ? startWash(id, minutes) : collect(id))) onClose()
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="wash-dialog-title"
      style={{ border: 0, borderRadius: 12, padding: 20, width: 'min(22rem, calc(100vw - 2rem))' }}>
      <form className="form-stack" onSubmit={submit}>
        <h2 id="wash-dialog-title">{machine?.name ?? `Washing Machine ${id}`}</h2>
        {starting ? (
          <>
            {deadline && <p>Start before {deadline}.</p>}
            <label>Time shown on the machine (minutes)
              <input name="minutes" type="number" min={15} max={120} defaultValue={session.cycle_minutes} required />
            </label>
          </>
        ) : <p>Have you taken all your clothes out?</p>}
        {actionError && <p role="alert">{actionError}</p>}
        <button className="button button-primary" disabled={busy}>{starting ? 'Start wash' : 'Yes, collected'}</button>
        <button type="button" className="button button-outline" onClick={onClose}>Not now</button>
      </form>
    </dialog>
  )
}
