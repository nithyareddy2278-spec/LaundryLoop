import { useApp } from '../../context/AppContext'
import { timeLabel } from '../../utils/format'
import { StudentAction } from './StudentAction'
import { useStudentLaundry } from './studentLaundry'

export function MyLaundryPage() {
  const { history, machines } = useApp()
  const completed = history.filter(request => request.status === 'done')
  const { session, machine, seconds, request } = useStudentLaundry()
  const timer = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <>
      <h1>My Laundry</h1>
      {session ? (
        <section className="student-panel" aria-labelledby="current-wash">
          <h2 id="current-wash">{machine?.name ?? `Machine ${session.machine_id ?? 'assignment'}`}</h2>
          {session.status === 'offered' && <p>Machine offered. Start from the machine’s page.</p>}
          {session.status === 'washing' && <p><span role="timer" aria-label="Time remaining">{timer}</span> remaining · Ends at {timeLabel(session.ends_at ?? undefined)}</p>}
          {session.status === 'collect' && <p>Ready for collection</p>}
        </section>
      ) : request ? (
        <section className="student-panel">
          <h2>Queue position #{request.position}</h2>
          <p>{request.from}–{request.until} · {request.duration} minute wash</p>
        </section>
      ) : <p>No active wash or queue request.</p>}
      <div className="student-actions"><StudentAction onLaundry /></div>
      <details className="student-disclosure">
        <summary>Wash history</summary>
        {completed.length === 0 ? <p>No completed washes yet.</p> : (
          <ul className="student-history">
            {completed.map(wash => <li key={wash.id}>
              <strong>{machines.find(item => item.id === String(wash.machine_id))?.name ?? 'Washing machine'}</strong>
              <span>{wash.cycle_minutes} minutes{wash.ends_at ? ` · ${new Date(wash.ends_at).toLocaleString()}` : ''}</span>
            </li>)}
          </ul>
        )}
      </details>
    </>
  )
}
