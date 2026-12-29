import type { LiveMachine, LiveRequest } from './liveLaundry'

const WARNING = 10 * 60_000
const START_LIMIT = 10 * 60_000

export interface Notice { text: string; urgent: boolean }

const clock = (value: number) => new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const inMinutes = (ms: number) => {
  const minutes = Math.max(1, Math.ceil(ms / 60_000))
  return `${minutes} minute${minutes === 1 ? '' : 's'}`
}

// Same rule as the database scheduler: shortest free time first,
// but only if everyone who joined earlier can still finish.
// `waiting` must be in joining order.
function pickNext(waiting: LiveRequest[], at: number) {
  const fits = (r: LiveRequest) =>
    Date.parse(r.free_from) <= at && at + r.cycle_minutes * 60_000 <= Date.parse(r.free_until)
  return waiting.filter(fits)
    .sort((a, b) => Date.parse(a.free_until) - Date.parse(b.free_until))
    .find(candidate => {
      let end = at + candidate.cycle_minutes * 60_000
      return waiting.slice(0, waiting.indexOf(candidate)).every(earlier => {
        end = Math.max(end, Date.parse(earlier.free_from)) + earlier.cycle_minutes * 60_000
        return end <= Date.parse(earlier.free_until)
      })
    })
}

// `requests` are the active requests in joining order.
export function notices(requests: LiveRequest[], machines: LiveMachine[], userId: string, now = Date.now()): Notice[] {
  const mine = requests.find(r => r.user_id === userId && ['waiting', 'offered', 'washing', 'collect'].includes(r.status))
  if (!mine) return []
  const name = (id: number | null) => machines.find(m => m.id === id)?.name ?? 'your machine'

  if (mine.status === 'offered' && mine.offered_at) {
    return [{ urgent: true, text: `${name(mine.machine_id)} is yours. Put your clothes in and start before ${clock(Date.parse(mine.offered_at) + START_LIMIT)}.` }]
  }
  if (mine.status === 'collect' || (mine.status === 'washing' && mine.ends_at && Date.parse(mine.ends_at) <= now)) {
    return [{ urgent: true, text: `Your wash is done. Collect your clothes from ${name(mine.machine_id)} now, someone may be waiting.` }]
  }
  if (mine.status === 'washing' && mine.ends_at) {
    const left = Date.parse(mine.ends_at) - now
    return left <= WARNING
      ? [{ urgent: true, text: `Your wash on ${name(mine.machine_id)} ends in ${inMinutes(left)}. Get ready to collect your clothes.` }]
      : []
  }

  // Waiting: estimate who gets each machine that frees up within 10 minutes.
  let waiting = requests.filter(r => r.status === 'waiting')
  const freeing = requests
    .filter(r => (r.status === 'washing' && r.ends_at && Date.parse(r.ends_at) - now <= WARNING) || r.status === 'collect')
    .filter(r => !machines.find(m => m.id === r.machine_id)?.broken)
    .map(r => ({ machine: r.machine_id, at: r.status === 'washing' ? Math.max(now, Date.parse(r.ends_at!)) : now }))
    .sort((a, b) => a.at - b.at)

  for (const { machine, at } of freeing) {
    const next = pickNext(waiting, at)
    if (!next) continue
    if (next.id === mine.id) {
      return [{ urgent: true, text: at > now
        ? `${name(machine)} should be free in about ${inMinutes(at - now)}. You are likely next, so get your clothes ready.`
        : `You are likely next on ${name(machine)}. It is waiting for the last user to collect their clothes.` }]
    }
    waiting = waiting.filter(r => r.id !== next.id)
  }
  return []
}
