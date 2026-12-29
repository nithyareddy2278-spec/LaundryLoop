import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { useApp } from '../../context/AppContext'
import { useStudentLaundry } from './studentLaundry'

export function QueuePage({ embedded = false }: { embedded?: boolean }) {
  const { queue, joinQueue, leaveQueue, busy, mine } = useApp()
  const { request, allocation } = useStudentLaundry()
  const active = request ?? allocation
  const [slots, setSlots] = useState([0])
  const [duration, setDuration] = useState(45)
  const waiting = queue.filter(item => item.status === 'Waiting').length
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  const today = now.toISOString().slice(0, 10)
  const [error, setError] = useState('')

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const data = new FormData(event.currentTarget)
    const windows = slots.map(id => {
      const at = (name: string) => new Date(`${data.get(`date${id}`)}T${data.get(`${name}${id}`)}`)
      return { start: at('from'), end: at('until') }
    })
    if (windows.some(w => !(w.end.getTime() - Math.max(w.start.getTime(), Date.now()) >= duration * 60_000))) {
      setError('Each free time must be in the future and fit the whole wash.')
      return
    }
    void joinQueue(windows.map(w => ({ from: w.start.toISOString(), until: w.end.toISOString() })), duration)
  }

  return (
    <>
      {!embedded && <Link to="/student" className="back-link student-back">Back to availability</Link>}
      {!embedded && <PageHeader title={active ? 'Your queue request' : 'Join Queue'} />}
      {active ? (
        <section className="student-panel">
          <h2>{request ? `Position #${request.position} of ${waiting}` : 'Allocated'}</h2>
          <p>{active.from}–{active.until} · {active.duration} minute wash</p>
          <button type="button" className="button button-outline" disabled={busy} onClick={leaveQueue}>Leave queue</button>
        </section>
      ) : (
        <form className="student-panel form-stack" onSubmit={submit}>
          {mine?.status === 'expired' && <p role="alert">No machine was free during your times. Please choose another time.</p>}
          {mine?.status === 'missed' && <p role="alert">You did not start within 10 minutes, so your turn passed. Please choose another time.</p>}
          <h2>When are you free?</h2>
          {slots.map(id => (
            <div key={id} className="form-stack">
              <label>Date<input type="date" name={`date${id}`} defaultValue={today} min={today} required /></label>
              <div className="form-row">
                <label>Available from<input type="time" name={`from${id}`} required /></label>
                <label>Available until<input type="time" name={`until${id}`} required /></label>
              </div>
              {slots.length > 1 && <button type="button" className="button button-outline" onClick={() => setSlots(list => list.filter(item => item !== id))}>Remove this time</button>}
            </div>
          ))}
          {slots.length < 3 && <button type="button" className="button button-outline" onClick={() => setSlots(list => [...list, Math.max(...list) + 1])}>+ Add another time</button>}
          <label>Wash duration<select value={duration} onChange={event => setDuration(Number(event.target.value))}>{[30, 45, 60, 90].map(minutes => <option key={minutes} value={minutes}>{minutes} minutes</option>)}</select></label>
          {error && <p role="alert">{error}</p>}
          <button className="button button-primary student-primary" disabled={busy}>Join Queue</button>
        </form>
      )}
    </>
  )
}
