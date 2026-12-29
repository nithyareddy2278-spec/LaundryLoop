import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'

export function AdminDashboard() {
  const { machines, queue, issues, issuesError } = useApp()
  return (
    <>
      <PageHeader title="Admin dashboard" />
      <div className="summary-grid admin-summary">
        <div className="summary-item"><span><small>Available</small><strong>{machines.filter(machine => machine.status === 'Available').length}</strong></span></div>
        <div className="summary-item"><span><small>Maintenance</small><strong>{machines.filter(machine => machine.status === 'Under maintenance').length}</strong></span></div>
        <div className="summary-item"><span><small>Students waiting</small><strong>{queue.filter(item => item.status === 'Waiting').length}</strong></span></div>
        <div className="summary-item"><span><small>Recent reports</small><strong>{issuesError ? '—' : issues.length}</strong></span></div>
      </div>
      <section className="panel admin-machine-overview">
        <h2>Machine overview</h2>
        {machines.map(machine => <div className="admin-machine-row" key={machine.id}><strong>{machine.name}</strong><StatusBadge status={machine.status} /></div>)}
        <Link className="text-link" to="/admin/machines">Manage machines</Link>
      </section>
    </>
  )
}
