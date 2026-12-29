import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { useApp } from '../../context/AppContext'

const messages: Record<string, string> = {
  waiting: 'Your request is in the queue.',
  offered: 'A machine is ready for you.',
  washing: 'Your wash is in progress.',
  collect: 'Your clothes are ready for collection.',
  missed: 'You missed your last offer.',
  expired: 'Your last request expired.',
}

export function NotificationsPage() {
  const { mine, notices } = useApp()
  const message = notices.length ? null : mine && messages[mine.status]
  return <><PageHeader title="Notifications" />{notices.length || message ? (
    <section className="student-panel">
      {notices.map(notice => <p key={notice.text} role="alert">{notice.text}</p>)}
      {message && <p>{message}</p>}
      <Link className="student-secondary" to="/student/laundry">My Laundry</Link>
    </section>
  ) : <p>No active laundry updates.</p>}</>
}
