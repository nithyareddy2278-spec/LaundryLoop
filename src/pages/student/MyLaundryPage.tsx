import { useState } from 'react'
import { timeLabel } from '../../utils/format'
import { StudentAction } from './StudentAction'
import { useStudentLaundry } from './studentLaundry'

const history = [
  { day: 'Yesterday, 6:20 pm', machine: 'Washing Machine 3', duration: 45 },
  { day: 'Mon, Dec 22', machine: 'Washing Machine 1', duration: 60 },
]

export function MyLaundryPage() {
  const { session, machine, seconds, request, allocation, readyMachine } = useStudentLaundry()
  const [notice, setNotice] = useState('')
  const queued = request ?? allocation
  const timer = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <>
      <h1>My Laundry</h1>
      {session && machine ? (
        <section className="student-panel" aria-labelledby="current-wash">
          <h2 id="current-wash">{machine.name}</h2>
          {session.endsAt === undefined ? <p>Checked in · {session.duration} minute wash</p> : (
            <>
              <p>{seconds > 0 ? 'Wash in progress' : 'Ready for collection'}</p>
              {seconds > 0 && <p><span role="timer" aria-label="Time remaining">{timer}</span> remaining · Ends at {timeLabel(new Date(session.endsAt).toISOString())}</p>}
              <details className="student-disclosure">
                <summary>Session options</summary>
                <button type="button" className="button button-outline" onClick={() => setNotice('Delay reported in this demo.')}>Report delay</button>
                {notice && <p role="status">{notice}</p>}
              </details>
            </>
          )}
        </section>
      ) : queued ? (
        <section className="student-panel">
          <h2>{request ? `Queue position #${request.position}` : 'Machine allocation'}</h2>
          <p>{queued.from}–{queued.until} · {queued.duration} minute wash</p>
        </section>
      ) : <p>{readyMachine ? 'A machine is available for check-in.' : 'No active wash or queue request.'}</p>}
      <div className="student-actions"><StudentAction onLaundry /></div>
      <details className="student-disclosure">
        <summary>Wash history</summary>
        <ul className="student-history">
          {history.map(entry => <li key={entry.day}><strong>{entry.machine}</strong><span>{entry.day} · {entry.duration} min · Completed</span></li>)}
        </ul>
      </details>
    </>
  )
}
