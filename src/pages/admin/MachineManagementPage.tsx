import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'
import { Overdue } from '../../components/machines/Overdue'

export function MachineManagementPage() {
  const { machines, setBroken, busy } = useApp()
  return (
    <>
      <PageHeader title="Machine management" />
      <div className="table-panel">
        {machines.map(machine => (
          <div className="machine-management-row" key={machine.id}>
            <div className="machine-management-copy"><strong>{machine.name}</strong>{machine.capacity !== null && <small>{machine.capacity} kg</small>}</div>
            <StatusBadge status={machine.status} />
            <Overdue machine={machine} />
            <button className="button button-outline" disabled={busy} onClick={() => setBroken(machine.id, machine.status !== 'Under maintenance')}>
              {machine.status === 'Under maintenance' ? 'Free or fix' : 'Mark broken'}
            </button>
          </div>
        ))}
        {machines.length === 0 && <p className="table-empty">No machines configured.</p>}
      </div>
    </>
  )
}
