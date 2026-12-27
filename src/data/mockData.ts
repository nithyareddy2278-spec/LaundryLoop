import type { AppNotification, Facility, IssueReport, Machine, QueueRequest, User } from '../types'

export const demoStudent: User = { id: 'student-01', name: 'Maya Patel', email: 'maya.patel@northfield.edu', rollNumber: 'NF24CS118', hostel: 'Maple Hall', block: 'B', role: 'student' }
export const demoAdmin: User = { id: 'admin-01', name: 'Avery Johnson', email: 'admin@northfield.edu', hostel: 'Maple Hall', block: 'B', role: 'admin' }
const today = new Date()
const at = (hours: number, minutes = 0) => { const date = new Date(today); date.setHours(hours, minutes, 0, 0); return date.toISOString() }
export const initialMachines: Machine[] = [
  { id: 'll-wm-001', name: 'Washing Machine 1', capacity: 8, status: 'Available', availableAt: at(14, 10), queueCount: 0, updatedAt: 'Just now' },
  { id: 'll-wm-002', name: 'Washing Machine 2', capacity: 8, status: 'Washing', cycleEndsAt: at(14, 32), availableAt: at(15, 2), queueCount: 1, updatedAt: '2 min ago' },
  { id: 'll-wm-003', name: 'Washing Machine 3', capacity: 10, status: 'Reserved', availableAt: at(15, 40), queueCount: 2, updatedAt: '5 min ago' },
  { id: 'll-wm-004', name: 'Washing Machine 4', capacity: 8, status: 'Awaiting collection', availableAt: at(14, 55), queueCount: 0, updatedAt: '8 min ago' },
  { id: 'll-wm-005', name: 'Washing Machine 5', capacity: 7, status: 'Under maintenance', queueCount: 0, updatedAt: 'Today, 9:15 am' },
  { id: 'll-wm-006', name: 'Washing Machine 6', capacity: 9, status: 'Washing', cycleEndsAt: at(14, 48), availableAt: at(15, 18), queueCount: 0, updatedAt: '1 min ago' },
]
export const initialQueue: QueueRequest[] = [
  { id: 'q-101', userId: 'student-02', userName: 'Noah Williams', date: today.toISOString().slice(0, 10), from: '2:00 pm', until: '5:00 pm', duration: 45, position: 1, status: 'Waiting' },
  { id: 'q-102', userId: 'student-03', userName: 'Elena Garcia', date: today.toISOString().slice(0, 10), from: '2:30 pm', until: '6:00 pm', duration: 60, position: 2, status: 'Allocated' },
]
export const initialNotifications: AppNotification[] = [
  { id: 'n1', title: 'Your queue request is in', description: 'You are number 3 in line. We’ll let you know when a machine is ready.', time: '10 min ago', type: 'queue', read: false },
  { id: 'n2', title: 'Machine 2 is washing', description: 'A wash cycle has started. Estimated time remaining: 22 minutes.', time: '18 min ago', type: 'machine', read: false },
  { id: 'n3', title: 'A little heads-up', description: 'Your cycle is nearly finished. Please plan to collect your clothes.', time: 'Yesterday', type: 'reminder', read: true },
]
export const initialIssues: IssueReport[] = [
  { id: 'issue-01', machineName: 'Washing Machine 5', category: 'Machine malfunction', description: 'The door latch is not closing properly.', status: 'In progress', date: 'Today, 9:15 am' },
  { id: 'issue-02', machineName: 'Washing Machine 2', category: 'Incorrect availability', description: 'Machine was still running after the listed time.', status: 'Resolved', date: 'Yesterday' },
]
export const initialFacility: Facility = { name: 'Maple Hall', block: 'B', machineCount: 6, capacity: 8, availability: 'All day', opening: '6:00 am', closing: '11:00 pm' }