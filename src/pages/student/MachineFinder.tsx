import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { estimatedWashMinutes, findMachine } from './findMachine'

type Search = { from: string; until: string; loadKg: number }

export function MachineFinder() {
  const { machines } = useApp()
  const [search, setSearch] = useState<Search | null>(null)
  const [error, setError] = useState('')
  const available = machines.filter(machine => machine.status === 'Available').length
  const suggestion = search && findMachine(machines, search.from, search.until, search.loadKg, new Date())

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const from = String(data.get('from'))
    const until = String(data.get('until'))
    if (from === until) {
      setError('Enter different start and end times.')
      setSearch(null)
      return
    }
    setError('')
    setSearch({ from, until, loadKg: Number(data.get('load')) })
  }

  return (
    <section className="student-panel machine-finder" aria-labelledby="machine-finder-title">
      <h2 id="machine-finder-title">Find a machine</h2>
      <form className="form-stack" onSubmit={submit} onChange={() => { setSearch(null); setError('') }}>
        <div className="machine-finder-fields">
          <label>Available from<input name="from" type="time" required /></label>
          <label>Available until<input name="until" type="time" required /></label>
          <label>Estimated load (kg)<input name="load" type="number" inputMode="decimal" min="0.5" step="0.5" required /></label>
        </div>
        <button className="button button-primary student-primary">Find best match</button>
      </form>
      <div aria-live="polite">
        {error && <p>{error}</p>}
        {search && (suggestion ? (
          <div className="machine-match">
            <strong>{suggestion.machine.name}</strong>
            <span>{available} of {machines.length} machines available now</span>
            <span>{suggestion.machine.capacity} kg capacity · {suggestion.machine.queueCount === null ? 'Queue estimate unavailable' : suggestion.machine.queueCount === 0 ? 'No one waiting' : `${suggestion.machine.queueCount} waiting`}</span>
            <span>Estimated start {new Date(suggestion.start).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })} · {estimatedWashMinutes} min wash</span>
            <Link className="student-secondary" to={`/student/machine/${suggestion.machine.id}`}>View machine</Link>
          </div>
        ) : <p>No machine fits a {estimatedWashMinutes}-minute wash for this load and time window.</p>)}
      </div>
    </section>
  )
}
