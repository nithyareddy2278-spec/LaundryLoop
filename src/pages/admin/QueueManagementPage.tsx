import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'

export function QueueManagementPage() {
  const { queue } = useApp()
  return (
    <>
      <PageHeader title="Queue management" />
      <div className="table-panel data-table-wrap">
        <table className="data-table">
          <thead><tr><th>Position</th><th>Request</th><th>Availability</th><th>Duration</th><th>Status</th></tr></thead>
          <tbody>{queue.map(item => (
            <tr key={item.id}><td>{item.position || '—'}</td><td>{item.userName}</td><td>{item.date} · {item.from}–{item.until}</td><td>{item.duration} min</td><td><StatusBadge status={item.status} /></td></tr>
          ))}</tbody>
        </table>
        {queue.length === 0 && <p className="table-empty">No active requests.</p>}
      </div>
    </>
  )
}
