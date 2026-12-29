import { useState } from 'react'

const STEP = 5 // minutes between choices

const times = Array.from({ length: (24 * 60) / STEP }, (_, i) => {
  const hours = Math.floor((i * STEP) / 60)
  const minutes = (i * STEP) % 60
  return {
    value: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    label: new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
  }
})

// Date and time pickers that only offer times still ahead and long enough for the wash.
export function TimeSlot({ id, today, duration }: { id: number; today: string; duration: number }) {
  const [date, setDate] = useState(today)
  const [from, setFrom] = useState('')
  const at = (time: string) => new Date(`${date}T${time}`).getTime()
  const now = Date.now()

  const starts = times.filter(t => at(t.value) >= now && times.some(end => at(end.value) >= at(t.value) + duration * 60_000))
  const selected = starts.some(t => t.value === from) ? from : ''
  const ends = selected ? times.filter(t => at(t.value) >= at(selected) + duration * 60_000) : []

  return (
    <>
      <label>Date<input type="date" name={`date${id}`} value={date} min={today} required onChange={event => setDate(event.target.value)} /></label>
      <div className="form-row">
        <label>Available from
          <select name={`from${id}`} value={selected} required onChange={event => setFrom(event.target.value)}>
            <option value="">{starts.length ? 'Select time' : 'No times left'}</option>
            {starts.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label>Available until
          <select name={`until${id}`} required disabled={!selected}>
            <option value="">{selected ? 'Select time' : 'Pick a start first'}</option>
            {ends.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
      </div>
    </>
  )
}
