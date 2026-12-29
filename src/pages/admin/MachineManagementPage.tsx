import { useState, type FormEvent } from 'react'
import { Minus, Plus } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'
import { Overdue } from '../../components/machines/Overdue'

export function MachineManagementPage() {
  const { machines, setBroken, addMachine, removeMachine, busy } = useApp()
  const [mode, setMode] = useState<'add' | 'remove' | null>(null)
  const [name, setName] = useState('')
  const [selected, setSelected] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const done = mode === 'add'
      ? await addMachine(name.trim())
      : selected && await removeMachine(selected)
    if (done) {
      setMode(null)
      setName('')
      setSelected('')
    }
  }
  return (
    <>
      <PageHeader title="Machine management" action={
        <div className="machine-controls">
          <button className="button button-outline" aria-label="Add machine" aria-expanded={mode === 'add'} disabled={busy}
            onClick={() => setMode(mode === 'add' ? null : 'add')}><Plus size={18} /></button>
          <button className="button button-outline" aria-label="Remove machine" aria-expanded={mode === 'remove'} disabled={busy || !machines.length}
            onClick={() => setMode(mode === 'remove' ? null : 'remove')}><Minus size={18} /></button>
        </div>
      } />
      {mode && <form className="machine-control-form" onSubmit={submit}>
        {mode === 'add' ? <label>Machine name
          <input value={name} onChange={event => setName(event.target.value)} maxLength={80} required />
        </label> : <label>Machine to remove
          <select value={selected} onChange={event => setSelected(event.target.value)} required>
            <option value="">Select a machine</option>
            {machines.map(machine => <option key={machine.id} value={machine.id}>{machine.name}</option>)}
          </select>
        </label>}
        {mode === 'remove' && <p>Machines with active reservations or washes cannot be removed. Past records are preserved.</p>}
        <div className="machine-controls">
          <button className="button button-primary" disabled={busy || (mode === 'add' ? !name.trim() : !selected)}>
            {mode === 'add' ? 'Add machine' : 'Confirm removal'}
          </button>
          <button type="button" className="button button-outline" disabled={busy} onClick={() => setMode(null)}>Cancel</button>
        </div>
      </form>}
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
