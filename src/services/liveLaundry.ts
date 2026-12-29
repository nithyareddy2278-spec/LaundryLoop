import type { Machine, MachineStatus, QueueRequest } from '../types'

export const activeStatuses = ['waiting', 'offered', 'washing', 'collect']

export interface LiveRequest {
  id: number
  user_id: string
  status: string
  machine_id: number | null
  cycle_minutes: number
  free_from: string
  free_until: string
  offered_at: string | null
  ends_at: string | null
}

export interface LiveMachine {
  id: number
  name: string
  broken: boolean
  capacity?: number
  capacity_kg?: number
  updated_at?: string
  retired_at?: string | null
}

export interface LiveIssue {
  id: number
  machine_id: number
  description: string
  created_at?: string
}

export function machineView(row: LiveMachine, request?: LiveRequest): Machine {
  let status: MachineStatus = 'Available'
  if (row.broken) status = 'Under maintenance'
  else if (request?.status === 'offered') status = 'Reserved'
  else if (request?.status === 'washing') status = 'Washing'
  else if (request?.status === 'collect') status = 'Awaiting collection'

  return {
    id: String(row.id),
    name: row.name,
    capacity: row.capacity_kg ?? row.capacity ?? null,
    status,
    cycleEndsAt: status === 'Washing' ? request?.ends_at ?? undefined : undefined,
    collectSince: status === 'Awaiting collection' ? request?.ends_at ?? undefined : undefined,
    queueCount: null,
    updatedAt: row.updated_at ? new Date(row.updated_at).toLocaleString() : '—',
  }
}

export function queueView(rows: LiveRequest[], userId: string, name: string): QueueRequest[] {
  let position = 0
  const label = (time: string) => new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return rows.map(row => ({
    id: String(row.id),
    userId: row.user_id,
    userName: row.user_id === userId ? name : `Request #${row.id}`,
    date: new Date(row.free_from).toLocaleDateString(),
    from: label(row.free_from),
    until: label(row.free_until),
    duration: row.cycle_minutes,
    position: row.status === 'waiting' ? ++position : 0,
    status: row.status === 'waiting' ? 'Waiting' : 'Allocated',
  }))
}
