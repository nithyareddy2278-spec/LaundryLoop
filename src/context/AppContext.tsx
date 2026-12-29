import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { useLocation } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { db } from '../services/supabase'
import { notices } from '../services/notices'
import { activeStatuses, machineView, queueView, type LiveIssue, type LiveMachine, type LiveRequest } from '../services/liveLaundry'
import type { User } from '../types'

type Result = { error: { message: string } | null }
type Portal = 'student' | 'admin'
type Profile = { id: string; role: Portal; name: string; rollNumber: string | null; block: string | null }
type Snapshot = { ownerId: string; machines: LiveMachine[]; requests: LiveRequest[]; history: LiveRequest[]; issues: LiveIssue[]; issuesError: string | null }

async function profileFor(id: string): Promise<Profile> {
  const { data, error } = await db.from('profiles').select('name,roll_number,block,is_admin').eq('id', id).single()
  if (error) throw error
  return { id, name: data.name, rollNumber: data.roll_number, block: data.block, role: data.is_admin === true ? 'admin' : 'student' }
}

function errorText(error: unknown) {
  return error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Could not connect to LaundryLoop.'
}

function useLiveAppState() {
  const { pathname } = useLocation()
  const dashboard = /^\/(student|admin)(\/|$)/.test(pathname) || pathname === '/availability'
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileError, setProfileError] = useState<{ id: string; message: string } | null>(null)
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [dataError, setDataError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const actionRunning = useRef(false)

  const uid = session?.user.id
  const currentProfile = profile?.id === uid ? profile : null
  const role = currentProfile?.role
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
    void profileFor(uid).then(next => {
      if (!disposed) {
        setProfile(next)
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
      const [machines, requests, history, issues] = await Promise.all([
        db.from('machines').select('*').order('id').abortSignal(signal),
        db.from('requests').select('id,user_id,status,machine_id,cycle_minutes,free_from,free_until,offered_at,ends_at')
          .in('status', activeStatuses).order('created_at').order('id').abortSignal(signal),
        db.from('requests').select('id,user_id,status,machine_id,cycle_minutes,free_from,free_until,offered_at,ends_at')
          .eq('user_id', uid).order('id', { ascending: false }).limit(50).abortSignal(signal),
        (role === 'admin' ? issueQuery : issueQuery.eq('user_id', uid)).abortSignal(signal),
      ])
      if (signal.aborted) return
      if (machines.error || requests.error || history.error) throw machines.error || requests.error || history.error
      setSnapshot({ ownerId: uid, machines: machines.data ?? [], requests: requests.data ?? [], history: history.data ?? [], issues: issues.data ?? [], issuesError: issues.error?.message ?? null })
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
    const next = await profileFor(data.user.id)
    setProfile(next)
    return next.role
  }

  async function register(name: string, email: string, block: string, rollNumber: string, password: string) {
    const { data, error } = await db.auth.signUp({ email, password, options: {
      data: { name, roll_number: rollNumber, block },
      emailRedirectTo: new URL('/login', window.location.origin).href,
    } })
    if (error) throw error
    return Boolean(data.session)
  }

  const user: User | null = uid && currentProfile ? {
    id: uid,
    email: session.user.email ?? '',
    name: currentProfile.name,
    rollNumber: currentProfile.rollNumber ?? undefined,
    block: currentProfile.block ?? '',
    hostel: '',
    role: currentProfile.role,
  } : null
  const rows = current?.requests ?? []
  const history = current?.history ?? []
  const mine = history.find(row => activeStatuses.includes(row.status)) ?? history[0] ?? null
  const requests = mine && activeStatuses.includes(mine.status) && !rows.some(row => row.id === mine.id)
    ? [...rows, mine] : rows
  const machines = (current?.machines ?? []).filter(row => !row.retired_at).map(row => machineView(row, requests.find(request => request.machine_id === row.id)))
  const queue = queueView(requests, uid ?? '', user?.name ?? '')
  const issues = current?.issues ?? []
  const signOut = async () => { await db.auth.signOut({ scope: 'local' }) }

  return {
    user, authReady: authReady && (!uid || Boolean(role) || Boolean(currentProfileError)),
    profileError: currentProfileError, machines, queue, issues, issuesError: current?.issuesError,
    notices: [
      // A request cancelled after its wash finished means an admin freed the machine.
      ...history.filter(row => row.status === 'cancelled' && row.ends_at
        && Date.now() - Date.parse(row.ends_at) >= 0 && Date.now() - Date.parse(row.ends_at) < 24 * 60 * 60_000
        && current?.machines.some(m => m.id === row.machine_id && !m.broken))
        .map(row => ({ id: `${row.id}:removed`, urgent: true, text: `An admin freed ${current?.machines.find(m => m.id === row.machine_id)?.name} because your clothes weren't collected. Please go to the admin to get them.` })),
      ...notices(requests, current?.machines ?? [], uid ?? ''),
      ...(mine?.status === 'missed' ? [{ id: `${mine.id}:missed`, urgent: true, text: 'You did not start within 10 minutes, so your turn passed.' }] : []),
      ...(mine?.status === 'expired' ? [{ id: `${mine.id}:expired`, urgent: true, text: 'Your free times passed before a machine was available.' }] : []),
    ],
    mine, history, dataReady: Boolean(current), dataError, actionError, busy,
    signIn, register, logout: signOut,
    joinQueue: (slots: { from: string; until: string }[], minutes: number) => run(() => db.rpc('join_queue_slots', { p_slots: slots, p_minutes: minutes })),
    startWash: (machine: number, minutes: number) => run(() => db.rpc('start_wash', { p_machine: machine, p_minutes: minutes })),
    collect: (machine: number) => run(() => db.rpc('collect', { p_machine: machine })),
    leaveQueue: () => run(() => db.rpc('leave_queue')),
    addIssue: (id: string, category: string, description: string) => run(() => db.from('issues').insert({
      machine_id: Number(id), user_id: uid, description: description ? `${category}: ${description}` : category,
    })),
    setBroken: (id: string, broken: boolean) => run(() => db.rpc('admin_set_machine', { p_machine: Number(id), p_broken: broken })),
    addMachine: (name: string) => run(() => db.rpc('admin_add_machine', { p_name: name })),
    removeMachine: (id: string) => run(() => db.rpc('admin_remove_machine', { p_machine: Number(id) })),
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
