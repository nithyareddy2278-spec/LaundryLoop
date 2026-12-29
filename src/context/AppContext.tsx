import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { useLocation } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { db } from '../services/supabase'
import { activeStatuses, machineView, queueView, type LiveIssue, type LiveMachine, type LiveRequest } from '../services/liveLaundry'
import type { User } from '../types'

type Result = { error: { message: string } | null }
type Portal = 'student' | 'admin'
type Snapshot = { ownerId: string; machines: LiveMachine[]; requests: LiveRequest[]; mine: LiveRequest | null; issues: LiveIssue[]; issuesError: string | null }

async function roleFor(id: string): Promise<Portal> {
  const { data, error } = await db.from('profiles').select('is_admin').eq('id', id).maybeSingle()
  if (error) throw error
  return data?.is_admin === true ? 'admin' : 'student'
}

function errorText(error: unknown) {
  return error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Could not connect to LaundryLoop.'
}

function useLiveAppState() {
  const { pathname } = useLocation()
  const dashboard = /^\/(student|admin)(\/|$)/.test(pathname) || pathname === '/availability'
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState<{ id: string; role: Portal } | null>(null)
  const [profileError, setProfileError] = useState<{ id: string; message: string } | null>(null)
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [dataError, setDataError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const actionRunning = useRef(false)

  const uid = session?.user.id
  const role = profile && profile.id === uid ? profile.role : undefined
  const currentProfileError = profileError && profileError.id === uid ? profileError.message : ''
  const current = snapshot?.ownerId === uid ? snapshot : null

  useEffect(() => {
    let disposed = false
    let changed = false
    const { data } = db.auth.onAuthStateChange((_event, next) => {
      changed = true
      setSession(next)
      setAuthReady(true)
    })
    void db.auth.getSession().then(({ data: existing }) => {
      if (!disposed && !changed) {
        setSession(existing.session)
        setAuthReady(true)
      }
    }).catch(() => { if (!disposed && !changed) setAuthReady(true) })
    return () => { disposed = true; data.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!uid) return
    let disposed = false
    void roleFor(uid).then(next => {
      if (!disposed) {
        setProfile({ id: uid, role: next })
        setProfileError(null)
      }
    }).catch(error => {
      if (!disposed) setProfileError({ id: uid, message: errorText(error) })
    })
    return () => { disposed = true }
  }, [uid])

  const refresh = useCallback(async (signal: AbortSignal) => {
    if (!uid || !role || signal.aborted) return
    try {
      const tick = await db.rpc('tick').abortSignal(signal)
      const issueQuery = db.from('issues').select('*').order('id', { ascending: false }).limit(50)
      const [machines, requests, mine, issues] = await Promise.all([
        db.from('machines').select('*').order('id').abortSignal(signal),
        db.from('requests').select('id,user_id,status,machine_id,cycle_minutes,free_from,free_until,offered_at,ends_at')
          .in('status', activeStatuses).order('created_at').order('id').abortSignal(signal),
        db.from('requests').select('id,user_id,status,machine_id,cycle_minutes,free_from,free_until,offered_at,ends_at')
          .eq('user_id', uid).order('id', { ascending: false }).limit(1).abortSignal(signal),
        (role === 'admin' ? issueQuery : issueQuery.eq('user_id', uid)).abortSignal(signal),
      ])
      if (signal.aborted) return
      if (machines.error || requests.error || mine.error) throw machines.error || requests.error || mine.error
      setSnapshot({ ownerId: uid, machines: machines.data ?? [], requests: requests.data ?? [], mine: mine.data?.[0] ?? null, issues: issues.data ?? [], issuesError: issues.error?.message ?? null })
      setDataError(tick.error ? 'Queue refresh is unavailable. Machine and request data may be delayed.' : '')
    } catch (error) {
      if (!signal.aborted) setDataError(errorText(error))
    }
  }, [uid, role])

  const polling = useRef<AbortController | null>(null)
  const [refreshVersion, setRefreshVersion] = useState(0)
  useEffect(() => {
    if (!dashboard || !uid || !role) return
    const controller = new AbortController()
    polling.current = controller
    let timeout: number | undefined
    const poll = async () => {
      await refresh(controller.signal)
      if (!controller.signal.aborted) timeout = window.setTimeout(poll, 10_000)
    }
    void poll()
    return () => { controller.abort(); window.clearTimeout(timeout) }
  }, [dashboard, uid, role, refresh, refreshVersion])

  async function run(action: () => PromiseLike<Result>) {
    if (actionRunning.current) return false
    actionRunning.current = true
    setBusy(true)
    setActionError('')
    try {
      const result = await action()
      if (result.error) throw result.error
      polling.current?.abort()
      setRefreshVersion(version => version + 1)
      return true
    } catch (error) {
      setActionError(errorText(error))
      return false
    } finally {
      actionRunning.current = false
      setBusy(false)
    }
  }

  async function signIn(email: string, password: string) {
    const { data, error } = await db.auth.signInWithPassword({ email, password })
    if (error) throw error
    return roleFor(data.user.id)
  }

  async function register(name: string, email: string, block: string, rollNumber: string, password: string) {
    const { data, error } = await db.auth.signUp({ email, password, options: { data: { name, roll_number: rollNumber, block } } })
    if (error) throw error
    return Boolean(data.session)
  }

  const metadata = session?.user.user_metadata
  const user: User | null = uid && role ? {
    id: uid,
    email: session.user.email ?? '',
    name: metadata?.name || session.user.email || 'Student',
    rollNumber: metadata?.roll_number,
    block: metadata?.block || '',
    hostel: '',
    role,
  } : null
  const rows = current?.requests ?? []
  const requests = current?.mine && activeStatuses.includes(current.mine.status) && !rows.some(row => row.id === current.mine?.id)
    ? [...rows, current.mine] : rows
  const machines = (current?.machines ?? []).map(row => machineView(row, requests.find(request => request.machine_id === row.id)))
  const queue = queueView(requests, uid ?? '', user?.name ?? '')
  const issues = current?.issues ?? []
  const signOut = async () => { await db.auth.signOut() }

  return {
    user, authReady: authReady && (!uid || Boolean(role) || Boolean(currentProfileError)),
    profileError: currentProfileError, machines, queue, issues, issuesError: current?.issuesError,
    mine: current?.mine ?? null, dataReady: Boolean(current), dataError, actionError, busy,
    signIn, register, logout: signOut,
    joinQueue: (from: string, until: string, minutes: number) => run(() => db.rpc('join_queue', { p_from: from, p_until: until, p_minutes: minutes })),
    leaveQueue: () => run(() => db.rpc('leave_queue')),
    addIssue: (id: string, category: string, description: string) => run(() => db.from('issues').insert({
      machine_id: Number(id), user_id: uid, description: description ? `${category}: ${description}` : category,
    })),
    setBroken: (id: string, broken: boolean) => run(() => db.rpc('admin_set_machine', { p_machine: Number(id), p_broken: broken })),
  }
}

const AppContext = createContext<ReturnType<typeof useLiveAppState> | null>(null)

export function AppProvider({ children }: PropsWithChildren) {
  const app = useLiveAppState()
  return <AppContext.Provider value={app}>{children}</AppContext.Provider>
}

export function useApp() {
  const app = useContext(AppContext)
  if (!app) throw new Error('useApp must be used within AppProvider')
  return app
}
