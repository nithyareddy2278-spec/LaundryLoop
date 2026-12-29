import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { useApp } from '../../context/AppContext'
import { timeLabel } from '../../utils/format'
import { useStudentLaundry } from './studentLaundry'

const startTimes = ['1:00 pm', '1:30 pm', '2:00 pm', '2:30 pm', '3:00 pm', '3:30 pm', '4:00 pm']
const endTimes = ['3:00 pm', '4:00 pm', '5:00 pm', '5:30 pm', '6:00 pm', '7:00 pm', '8:00 pm']

export function QueuePage() {
  const { queue, joinQueue, leaveQueue, machines, busy } = useApp()
  const { request, allocation } = useStudentLaundry()
  const active = request ?? allocation
  const [from, setFrom] = useState('2:00 pm')
  const [until, setUntil] = useState('5:00 pm')
  const [duration, setDuration] = useState(45)
  const earliest = machines.filter(machine => machine.status !== 'Under maintenance')
    .sort((a, b) => new Date(a.availableAt ?? 0).getTime() - new Date(b.availableAt ?? 0).getTime())[0]
  const waiting = queue.filter(item => item.status === 'Waiting').length
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  const today = now.toISOString().slice(0, 10)
  const [error, setError] = useState('')

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const date = String(new FormData(event.currentTarget).get('date'))
    function datetime(time: string) {
      const [clock, period] = time.split(' ')
      const [hour, minute] = clock.split(':').map(Number)
      return new Date(`${date}T${String(hour % 12 + (period === 'pm' ? 12 : 0)).padStart(2, '0')}:${String(minute).padStart(2, '0')}`)
    }
    const start = datetime(from)
    const end = datetime(until)
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end.getTime() - start.getTime() < duration * 60_000 || end.getTime() <= Date.now()) {
      setError('Choose a time window that has not ended and fits the full wash.')
      return
    }
    void joinQueue(start.toISOString(), end.toISOString(), duration)
  }

  return (
    <>
      <Link to="/student" className="back-link student-back">Back to availability</Link>
      <PageHeader title={active ? 'Your queue request' : 'Join Queue'} />
      {active ? (
        <section className="student-panel">
          <h2>{request ? `Position #${request.position} of ${waiting}` : 'Allocated'}</h2>
          <p>{active.from}–{active.until} · {active.duration} minute wash</p>
          <button type="button" className="button button-outline" disabled={busy} onClick={leaveQueue}>Leave queue</button>
        </section>
      ) : (
        <form className="student-panel form-stack" onSubmit={submit}>
          <p>{machines.filter(machine => machine.status === 'Available').length} machines available now</p>
          <label>Preferred date<input type="date" name="date" defaultValue={today} min={today} required /></label>
          <div className="form-row">
            <label>Available from<select value={from} onChange={event => setFrom(event.target.value)}>{startTimes.map(time => <option key={time}>{time}</option>)}</select></label>
            <label>Available until<select value={until} onChange={event => setUntil(event.target.value)}>{endTimes.map(time => <option key={time}>{time}</option>)}</select></label>
          </div>
          <label>Wash duration<select value={duration} onChange={event => setDuration(Number(event.target.value))}>{[30, 45, 60, 90].map(minutes => <option key={minutes} value={minutes}>{minutes} minutes</option>)}</select></label>
          <details className="student-disclosure">
            <summary>Queue estimate</summary>
            <p>Position #{waiting + 1} · {earliest?.name ?? 'Machine to be determined'}</p>
            <p>Estimated start {timeLabel(earliest?.availableAt)}. Your position can change as requests are processed.</p>
          </details>
          {error && <p role="alert">{error}</p>}
          <button className="button button-primary student-primary" disabled={busy}>Join Queue</button>
        </form>
      )}
    </>
  )
}
