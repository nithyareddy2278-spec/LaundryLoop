import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { demoAdmin, demoStudent, initialFacility, initialIssues, initialMachines, initialNotifications, initialQueue } from '../data/mockData'
import { readStored, writeStored } from '../services/storage'
import type { AppNotification, Facility, IssueReport, Machine, MachineStatus, QueueRequest, User } from '../types'

interface AppContextValue {
  user: User | null; machines: Machine[]; queue: QueueRequest[]; notifications: AppNotification[]; issues: IssueReport[]; facility: Facility
  signIn: (role: 'student' | 'admin' | 'guest') => void; register: (name: string, email: string, block: string, rollNumber: string) => void; logout: () => void
  joinQueue: (duration: number, from: string, until: string) => void; leaveQueue: () => void; addIssue: (machineName: string, category: string, description: string) => void
  toggleNotification: (id: string) => void; markAllRead: () => void; setMachineStatus: (id: string, status: MachineStatus) => void; updateMachine: (id: string, updates: Partial<Machine>) => void
  saveFacility: (value: Facility) => void; addMachine: () => void; addMachines: (count: number, capacity?: number) => void
}
const Context = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(() => readStored('user', null))
  const [machines, setMachines] = useState(() => readStored('machines', initialMachines))
  const [queue, setQueue] = useState(() => readStored('queue', initialQueue))
  const [notifications, setNotifications] = useState(() => readStored('notifications', initialNotifications))
  const [issues, setIssues] = useState(() => readStored('issues', initialIssues))
  const [facility, setFacility] = useState(() => readStored('facility', initialFacility))
  useEffect(() => { writeStored('user', user) }, [user])
  useEffect(() => { writeStored('machines', machines) }, [machines])
  useEffect(() => { writeStored('queue', queue) }, [queue])
  useEffect(() => { writeStored('notifications', notifications) }, [notifications])
  useEffect(() => { writeStored('issues', issues) }, [issues])
  useEffect(() => { writeStored('facility', facility) }, [facility])

  const value = useMemo<AppContextValue>(() => ({
    user, machines, notifications, issues, facility,
    // Positions are worked out from the current order, so they stay correct when someone leaves.
    queue: queue.map((item, index) => ({ ...item, position: item.status === 'Waiting' ? queue.slice(0, index + 1).filter(other => other.status === 'Waiting').length : 0 })),
    signIn: (role) => setUser(role === 'admin' ? demoAdmin : role === 'guest' ? { ...demoStudent, id: 'guest-01', name: 'Guest', role: 'guest' } : readStored('student-profile', demoStudent)),
    register: (name, email, block, rollNumber) => {
      const existing = user?.role === 'student' && user.id !== demoStudent.id
        ? user
        : readStored<User | null>('student-profile', null)
      const id = existing?.email.toLowerCase() === email.toLowerCase()
        ? existing.id
        : `student-${crypto.randomUUID()}`
      const profile: User = { ...demoStudent, id, name, email, block, rollNumber }
      writeStored('student-profile', profile)
      setUser(profile)
    },
    logout: () => setUser(null),
    joinQueue: (duration, from, until) => {
      if (!user || user.role === 'guest' || queue.some(item => item.userId === user.id && item.status === 'Waiting')) return
      setQueue(items => [...items, { id: `q-${Date.now()}`, userId: user.id, userName: user.name, date: new Date().toISOString().slice(0, 10), from, until, duration, position: items.filter(item => item.status === 'Waiting').length + 1, status: 'Waiting' }])
      setNotifications(items => [{ id: `n-${Date.now()}`, title: 'You’re in the queue', description: 'Your availability was saved. We’ll send an update when a machine is ready.', time: 'Just now', type: 'queue', read: false }, ...items])
    },
    leaveQueue: () => setQueue(items => items.filter(item => item.userId !== user?.id || item.status !== 'Waiting')),
    addIssue: (machineName, category, description) => setIssues(items => [{ id: `issue-${Date.now()}`, machineName, category, description, status: 'Open', date: 'Just now' }, ...items]),
    toggleNotification: (id) => setNotifications(items => items.map(item => item.id === id ? { ...item, read: !item.read } : item)),
    markAllRead: () => setNotifications(items => items.map(item => ({ ...item, read: true }))),
    setMachineStatus: (id, status) => setMachines(items => items.map(machine => machine.id === id ? { ...machine, status, updatedAt: 'Just now' } : machine)),
    updateMachine: (id, updates) => setMachines(items => items.map(machine => machine.id === id ? { ...machine, ...updates, updatedAt: 'Just now' } : machine)),
    saveFacility: (next) => {
      setFacility(next)
      setMachines(current => {
        const target = Math.max(0, next.machineCount)
        const updated = current.slice(0, target).map((machine, index) => ({ ...machine, name: `Washing Machine ${index + 1}`, capacity: next.capacity }))
        while (updated.length < target) {
          const index = updated.length + 1
          updated.push({ id: `ll-wm-${crypto.randomUUID()}`, name: `Washing Machine ${index}`, capacity: next.capacity, status: 'Available', queueCount: 0, availableAt: new Date().toISOString(), updatedAt: 'Just now' })
        }
        return updated
      })
    },
    addMachine: () => setMachines(items => [...items, { id: `ll-wm-${crypto.randomUUID()}`, name: `Washing Machine ${items.length + 1}`, capacity: facility.capacity, status: 'Available', queueCount: 0, updatedAt: 'Just now' }]),
    addMachines: (count, capacity = facility.capacity) => setMachines(items => {
      const next = [...items]
      for (let i = 0; i < count; i++) next.push({ id: `ll-wm-${crypto.randomUUID()}`, name: `Washing Machine ${next.length + 1}`, capacity, status: 'Available', queueCount: 0, updatedAt: 'Just now' })
      return next
    }),
  }), [user, machines, queue, notifications, issues, facility])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useApp() { const context = useContext(Context); if (!context) throw new Error('useApp must be used within AppProvider'); return context }