import { useApp } from '../../context/AppContext'
import type { Machine } from '../../types'

const GRACE_MINUTES = 10

export function Overdue({ machine }: { machine: Machine }) {
  const { setBroken, busy } = useApp()
  if (!machine.collectSince) return null
  const minutes = Math.floor((Date.now() - Date.parse(machine.collectSince)) / 60_000)
  if (minutes < GRACE_MINUTES) return null

  function free() {
    if (window.confirm(`Have the clothes been removed from ${machine.name}?`)) void setBroken(machine.id, false)
  }

  return (
    <>
      <strong>Overdue: {minutes} min</strong>
      <button type="button" className="button button-outline" disabled={busy} onClick={free}>Clothes removed, free machine</button>
    </>
  )
}
