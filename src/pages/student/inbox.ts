import { useCallback, useEffect, useState } from 'react'
import type { Notice } from '../../services/notices'

export interface InboxItem extends Notice { at: number; read: boolean; dismissed: boolean }

// Notification history, saved in this browser for each student.
export function useInbox(userId: string, current: Notice[]) {
  const key = `laundryloop:notifications:${userId}`
  const [items, setItems] = useState<InboxItem[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      return Array.isArray(saved) ? saved : []
    } catch { return [] }
  })

  const signature = JSON.stringify(current)
  useEffect(() => {
    const incoming: Notice[] = JSON.parse(signature)
    setItems(old => {
      const added = incoming.filter(n => !old.some(item => item.id === n.id))
        .map(n => ({ ...n, at: Date.now(), read: false, dismissed: false }))
      let changed = added.length > 0
      const updated = old.map(item => {
        const next = incoming.find(n => n.id === item.id)
        if (!next || next.text === item.text) return item
        changed = true
        return { ...item, text: next.text }
      })
      return changed ? [...added, ...updated].slice(0, 10) : old
    })
  }, [signature])

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(items)) } catch { /* storage unavailable */ }
  }, [key, items])

  const change = useCallback((id: string, patch: Partial<InboxItem>) =>
    setItems(old => old.map(item => item.id === id ? { ...item, ...patch } : item)), [])

  return {
    items,
    markRead: (id: string) => change(id, { read: true }),
    dismiss: (id: string) => change(id, { dismissed: true }),
  }
}
