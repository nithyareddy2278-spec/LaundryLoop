import { PageHeader } from '../../components/common/PageHeader'
import { useStudentLaundry } from './studentLaundry'

export function NotificationsPage() {
  const { inbox } = useStudentLaundry()
  const groups = [
    { title: 'New', items: inbox.items.filter(item => !item.read) },
    { title: 'Earlier', items: inbox.items.filter(item => item.read) },
  ].filter(group => group.items.length)

  return <><PageHeader title="Notifications" />
    {!groups.length && <p>No notifications yet.</p>}
    {groups.map(group => (
      <section key={group.title} className="form-stack" style={{ marginBottom: 20 }}>
        <h2>{group.title}</h2>
        {group.items.map(item => (
          <button key={item.id} type="button" className="student-panel" onClick={() => inbox.markRead(item.id)}
            style={{ textAlign: 'left', width: '100%', opacity: item.read ? 0.55 : 1, fontWeight: item.read ? 400 : 700 }}>
            <span>{item.read ? 'Read' : '● New'} · {new Date(item.at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
            <br />
            <span>{item.text}</span>
          </button>
        ))}
      </section>
    ))}
  </>
}
