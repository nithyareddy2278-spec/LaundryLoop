export type UserRole = 'student' | 'admin' | 'guest'
export type MachineStatus = 'Available' | 'Washing' | 'Reserved' | 'Awaiting collection' | 'Under maintenance'
export interface User { id: string; name: string; email: string; rollNumber?: string; hostel: string; block: string; role: UserRole }
export interface Machine { id: string; name: string; capacity: number | null; status: MachineStatus; cycleEndsAt?: string; collectSince?: string; availableAt?: string; queueCount: number | null; updatedAt: string }
export interface QueueRequest { id: string; userId: string; userName: string; date: string; from: string; until: string; duration: number; position: number; status: 'Waiting' | 'Allocated' | 'Completed' }
export interface Allocation { id: string; machineId: string; startsAt: string; endsAt: string; status: string }
export interface WashingSession { id: string; machineId: string; startedAt: string; endsAt: string; status: string }
export interface AppNotification { id: string; title: string; description: string; time: string; type: 'queue' | 'machine' | 'reminder' | 'issue'; read: boolean }
export interface IssueReport { id: string; machineName: string; category: string; description: string; status: 'Open' | 'In progress' | 'Resolved'; date: string }
export interface Facility { name: string; block: string; machineCount: number; capacity: number; availability: string; opening: string; closing: string }