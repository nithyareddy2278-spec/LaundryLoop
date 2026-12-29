import type { Machine } from '../../types'

export const estimatedWashMinutes = 45

export function getWashWindow(from: string, until: string, now: Date) {
  function atTime(time: string) {
    const [hour, minute] = time.split(':').map(Number)
    const date = new Date(now)
    date.setHours(hour, minute, 0, 0)
    return date
  }

  const start = atTime(from)
  const end = atTime(until)
  if (end.getTime() === start.getTime()) return null
  if (end < start) end.setDate(end.getDate() + 1)
  if (end <= now) {
    start.setDate(start.getDate() + 1)
    end.setDate(end.getDate() + 1)
  }

  return { start: Math.max(start.getTime(), now.getTime()), end: end.getTime() }
}

export function findMachine(machines: Machine[], from: string, until: string, loadKg: number, now: Date) {
  const window = getWashWindow(from, until, now)
  if (!window) return undefined

  return machines
    .flatMap(machine => {
      if (machine.status === 'Under maintenance' || machine.capacity === null || machine.capacity < loadKg) return []
      const readyAt = machine.status === 'Available'
        ? now.getTime()
        : Date.parse(machine.availableAt ?? '')
      if (!Number.isFinite(readyAt) || readyAt < now.getTime()) return []
      const start = Math.max(window.start, readyAt)
      if (start + estimatedWashMinutes * 60_000 > window.end) return []
      return [{ machine, start }]
    })
    .sort((a, b) => (a.machine.queueCount ?? Infinity) - (b.machine.queueCount ?? Infinity) || a.start - b.start || (a.machine.capacity ?? 0) - (b.machine.capacity ?? 0))[0]
}
