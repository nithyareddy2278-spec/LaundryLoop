import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { readStored, writeStored } from '../../services/storage'

type Session = { machineId: string; duration: number; endsAt?: number }

export function useStudentLaundryState(userId: string) {
  const { machines, queue } = useApp()
  const key = `wash-session:${userId}`
  const [saved, setSaved] = useState(() => readStored<Session | null>(key, null))
  const [now, setNow] = useState(Date.now)
  const machine = machines.find(item => item.id === saved?.machineId)
  const session = machine ? saved : null
  const request = queue.find(item => item.userId === userId && item.status === 'Waiting')
  const allocation = queue.find(item => item.userId === userId && item.status === 'Allocated')
  const readyMachine = machines.find(item => item.status === 'Available')
  const endsAt = session?.endsAt

  useEffect(() => {
    if (endsAt === undefined || endsAt <= Date.now()) return
    const timer = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (time >= endsAt) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [endsAt])

  function save(next: Session | null) {
    setSaved(next)
    writeStored(key, next)
  }

  function checkIn(machineId = readyMachine?.id) {
    const selection = machines.find(item => item.id === machineId && item.status === 'Available')
    if (session || request || !selection) return false
    save({ machineId: selection.id, duration: allocation?.duration ?? 45 })
    return true
  }

  function startWash() {
    if (!session || session.endsAt !== undefined) return
    const start = Date.now()
    setNow(start)
    save({ ...session, endsAt: start + session.duration * 60_000 })
  }

  function collect() {
    if (endsAt !== undefined && endsAt <= Date.now()) save(null)
  }

  const seconds = endsAt === undefined ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000))
  return { session, machine, request, allocation, readyMachine, seconds, checkIn, startWash, collect }
}

export function useStudentLaundry() {
  return useOutletContext<ReturnType<typeof useStudentLaundryState>>()
}
