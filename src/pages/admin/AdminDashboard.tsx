import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'
import { Overdue } from '../../components/machines/Overdue'

export function AdminDashboard() {
  const { machines, queue, issues, issuesError } = useApp()
  return (
    <>
      <PageHeader title="Admin dashboard" />
      <div className="summary-grid admin-summary" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))' }}>
        <Link className="summary-item" to="/admin/machines"><span><small>Available</small><strong>{machines.filter(machine => machine.status === 'Available').length}</strong></span></Link>
        <Link className="summary-item" to="/admin/reports"><span><small>Maintenance and reports</small><strong>{machines.filter(machine => machine.status === 'Under maintenance').length} down · {issuesError ? '—' : issues.length} reports</strong></span></Link>
        <Link className="summary-item" to="/admin/queue"><span><small>Students waiting</small><strong>{queue.filter(item => item.status === 'Waiting').length}</strong></span></Link>
      </div>
      <section className="panel admin-machine-overview">
        <h2>Machine overview</h2>
        {machines.map(machine => <div className="admin-machine-row" key={machine.id}><strong>{machine.name}</strong><StatusBadge status={machine.status} /><Overdue machine={machine} /></div>)}
        <Link className="text-link" to="/admin/machines">Manage machines</Link>
      </section>
    </>
  )
}
