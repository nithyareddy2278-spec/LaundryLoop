import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import type { useInbox } from './inbox'

export function useStudentLaundryState() {
  const { machines, queue, mine } = useApp()
  const [now, setNow] = useState(Date.now)
  const active = mine && ['offered', 'washing', 'collect'].includes(mine.status) ? mine : null
  const machine = machines.find(item => item.id === String(active?.machine_id))
  const request = mine?.status === 'waiting' ? queue.find(item => item.id === String(mine.id)) : undefined
  const allocation = mine?.status === 'offered' ? queue.find(item => item.id === String(mine.id)) : undefined
  const endsAt = active?.ends_at ? Date.parse(active.ends_at) : null

  useEffect(() => {
    if (active?.status !== 'washing' || endsAt === null) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [active?.status, endsAt])

  const seconds = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000))
  return { session: active, machine, request, allocation, seconds }
}

export function useStudentLaundry() {
  return useOutletContext<ReturnType<typeof useStudentLaundryState> & { inbox: ReturnType<typeof useInbox> }>()
}
