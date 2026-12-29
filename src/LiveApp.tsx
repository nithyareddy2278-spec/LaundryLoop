import { createClient, type Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'

// The publishable key is meant to be public; row level security protects the data.
const db = createClient('https://osffwbsularroemdgjgh.supabase.co', 'sb_publishable_QqLIdHrDNj2d5UkQc0gQIQ_UgwxpJXV')

type Req = { id: number; user_id: string; status: string; machine_id: number | null; cycle_minutes: number; free_from: string; free_until: string; offered_at: string | null; ends_at: string | null }
type Machine = { id: number; name: string; broken: boolean }
type Run = (action: PromiseLike<{ error: { message: string } | null }>) => void

const box = 'rounded-xl border bg-white p-4 space-y-2'
const input = 'w-full rounded-lg border p-2'
const button = 'rounded-lg bg-black px-4 py-2 text-white'
const active = ['waiting', 'offered', 'washing', 'collect']
const time = (value: number | string) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function Auth() {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const f = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
    const login = { email: f.email, password: f.password }
    const { error } = isNew
      ? await db.auth.signUp({ ...login, options: { data: { name: f.name, roll_number: f.roll, block: f.block } } })
      : await db.auth.signInWithPassword(login)
    setError(error?.message ?? '')
  }
  return <form onSubmit={submit} className={box}>
    <h2 className="font-bold">{isNew ? 'Create account' : 'Log in'}</h2>
    {isNew && <><input name="name" required placeholder="Name" className={input} /><input name="roll" placeholder="Roll number" className={input} /><input name="block" placeholder="Hostel block" className={input} /></>}
    <input name="email" type="email" required placeholder="Email" className={input} />
    <input name="password" type="password" required minLength={6} placeholder="Password" className={input} />
    <p className="text-red-600">{error}</p>
    <button className={button}>{isNew ? 'Sign up' : 'Log in'}</button>
    <button type="button" className="ml-3 underline" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'New here?'}</button>
  </form>
}

// Rough start times: each waiting wash takes the machine that frees up first.
function estimates(machines: Machine[], queue: Req[]) {
  const now = Date.now()
  const freeAt = machines.filter(m => !m.broken).map(m => {
    const r = queue.find(q => q.machine_id === m.id)
    if (r?.status === 'washing' && r.ends_at) return Date.parse(r.ends_at)
    return r?.status === 'offered' ? now + r.cycle_minutes * 60000 : now
  })
  const result: Record<number, number> = {}
  for (const r of queue.filter(q => q.status === 'waiting')) {
    if (!freeAt.length) break
    const i = freeAt.indexOf(Math.min(...freeAt))
    result[r.id] = Math.max(freeAt[i], Date.parse(r.free_from))
    freeAt[i] = result[r.id] + r.cycle_minutes * 60000
  }
  return result
}

export function LiveApp() {
  const { machineId } = useParams()
  const [session, setSession] = useState<Session | null>(null)
  const [machines, setMachines] = useState<Machine[]>([])
  const [requests, setRequests] = useState<Req[]>([])
  const [isAdmin, setAdmin] = useState(false)
  const [message, setMessage] = useState('')
  const uid = session?.user.id

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = db.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const load = useCallback(async () => {
    if (!uid) return
    await db.rpc('tick')
    const [m, q, mine, p] = await Promise.all([
      db.from('machines').select('*').order('id'),
      db.from('requests').select('*').in('status', active).order('created_at'),
      db.from('requests').select('*').eq('user_id', uid).order('id', { ascending: false }).limit(1),
      db.from('profiles').select('is_admin').eq('id', uid).single(),
    ])
    const failed = m.error || q.error || mine.error
    if (failed) return setMessage(failed.message)
    const last = mine.data?.[0] as Req | undefined
    const all = (q.data ?? []) as Req[]
    setMachines(m.data ?? [])
    setRequests(last && !active.includes(last.status) ? [...all, last] : all)
    setAdmin(Boolean(p.data?.is_admin))
  }, [uid])

  useEffect(() => {
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [load])

  const run: Run = async action => {
    const { error } = await action
    setMessage(!error ? 'Done' : error.message.includes('one_per_user') ? 'You already have an active request' : error.message)
    load()
  }

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const f = new FormData(event.currentTarget)
    const at = (name: string) => new Date(String(f.get(name))).toISOString()
    run(db.rpc('join_queue', { p_from: at('from'), p_until: at('until'), p_minutes: Number(f.get('minutes')) }))
  }

  function report(machine: number) {
    const description = window.prompt('What is wrong? (broken, clothes not collected, wrong time)')
    if (description) run(db.from('issues').insert({ machine_id: machine, user_id: uid, description }))
  }

  const queue = requests.filter(r => active.includes(r.status))
  const mine = requests.find(r => r.user_id === uid)
  const waiting = queue.filter(r => r.status === 'waiting')
  const starts = estimates(machines, queue)
  const endingSoon = queue.find(r => r.status === 'washing' && r.ends_at && Date.parse(r.ends_at) - Date.now() <= 300000)
  const shown = machines.filter(m => !machineId || m.id === Number(machineId))

  return <main className="mx-auto max-w-md space-y-3 p-4">
    <h1 className="text-2xl font-bold">LaundryLoop</h1>
    {!session ? <Auth /> : <>
      <button className="underline" onClick={() => db.auth.signOut()}>Log out</button>
      {message && <p className="rounded-lg bg-yellow-100 p-2">{message}</p>}
      {endingSoon && mine?.id === endingSoon.id && <p className="rounded-lg bg-orange-200 p-3">Your wash ends by {time(endingSoon.ends_at!)}. Go collect your clothes.</p>}
      {endingSoon && mine?.id === waiting[0]?.id && <p className="rounded-lg bg-orange-200 p-3">A machine frees up soon. You are next.</p>}

      <section className={box}>
        {mine?.status === 'waiting' && <p>You are number {waiting.indexOf(mine) + 1}. Estimated start: {starts[mine.id] ? time(starts[mine.id]) : 'unknown'}</p>}
        {mine?.status === 'offered' && <p>Machine {mine.machine_id} is yours. Scan its QR and start before {time(Date.parse(mine.offered_at!) + 600000)}.</p>}
        {mine?.status === 'washing' && <p>Washing on machine {mine.machine_id} until {time(mine.ends_at!)}.</p>}
        {mine?.status === 'collect' && <p>Collect your clothes from machine {mine.machine_id}, then scan its QR to confirm.</p>}
        {mine && ['waiting', 'offered'].includes(mine.status) && <button className="underline" onClick={() => run(db.rpc('leave_queue'))}>Leave queue</button>}
        {(!mine || !active.includes(mine.status)) && <form onSubmit={join} className="space-y-2">
          {mine && ['missed', 'expired'].includes(mine.status) && <p>Your last turn was {mine.status}. Pick a new time.</p>}
          <label className="block">Free from<input name="from" type="datetime-local" required className={input} /></label>
          <label className="block">Free until<input name="until" type="datetime-local" required className={input} /></label>
          <label className="block">Wash minutes<input name="minutes" type="number" min={15} max={120} defaultValue={45} required className={input} /></label>
          <button className={button}>Join queue</button>
        </form>}
      </section>

      {shown.map(m => {
        const r = queue.find(q => q.machine_id === m.id)
        const own = r?.user_id === uid
        return <section key={m.id} className={box}>
          <p className="font-bold">{m.name}: {m.broken ? 'Broken' : !r ? 'Free' : r.status === 'washing' ? `Washing until ${time(r.ends_at!)}` : r.status === 'offered' ? 'Reserved' : 'Waiting for collection'}</p>
          {machineId && own && r?.status === 'offered' && <form onSubmit={e => { e.preventDefault(); run(db.rpc('start_wash', { p_machine: m.id, p_minutes: Number(new FormData(e.currentTarget).get('minutes')) })) }} className="space-y-2">
            <label className="block">Time shown on the machine (minutes)<input name="minutes" type="number" min={15} max={120} defaultValue={r.cycle_minutes} required className={input} /></label>
            <button className={button}>Start wash</button>
          </form>}
          {machineId && own && r?.status === 'collect' && <button className={button} onClick={() => run(db.rpc('collect', { p_machine: m.id }))}>I collected my clothes</button>}
          <button className="underline" onClick={() => report(m.id)}>Report a problem</button>
          {isAdmin && <span className="ml-3 space-x-3">
            <button className="underline" onClick={() => run(db.rpc('admin_set_machine', { p_machine: m.id, p_broken: true }))}>Mark broken</button>
            <button className="underline" onClick={() => run(db.rpc('admin_set_machine', { p_machine: m.id, p_broken: false }))}>Free or fix</button>
          </span>}
        </section>
      })}
      {!machineId && <p>{waiting.length} waiting in the queue.</p>}
    </>}
  </main>
}
