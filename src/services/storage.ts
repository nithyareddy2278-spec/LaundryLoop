export function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(`laundryloop:${key}`)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStored<T>(key: string, value: T) {
  try { localStorage.setItem(`laundryloop:${key}`, JSON.stringify(value)) } catch { /* Storage can be unavailable in private browsing. */ }
}