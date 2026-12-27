import type { MachineStatus } from '../../types'
export function StatusBadge({ status }: { status: MachineStatus | string }) {
  const key = status.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-badge status-${key}`}><i />{status}</span>
}