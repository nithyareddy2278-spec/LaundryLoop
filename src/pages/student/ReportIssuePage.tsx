import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'

const categories = ['Machine malfunction', 'Incorrect availability', 'Unattended clothes', 'Incorrect washing duration', 'Unregistered machine usage', 'Other']

export function ReportIssuePage() {
  const { machines, issues, addIssue } = useApp()
  const [params] = useSearchParams()
  const selected = machines.find(machine => machine.id === params.get('machine'))
  const [notice, setNotice] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const machine = selected ?? machines.find(item => item.id === data.get('machine'))
    if (!machine) return
    addIssue(machine.name, String(data.get('category')), String(data.get('description')).trim())
    form.reset()
    setNotice('Report submitted.')
  }

  return (
    <>
      {selected && <Link className="back-link student-back" to={`/student/machine/${selected.id}`}>Back to machine</Link>}
      <PageHeader title="Report an issue" description={selected?.name} />
      {machines.length > 0 ? (
        <form className="student-panel form-stack" onSubmit={submit}>
          {!selected && <label>Washing machine<select name="machine" required>{machines.map(machine => <option key={machine.id} value={machine.id}>{machine.name}</option>)}</select></label>}
          <label>Issue category<select name="category">{categories.map(category => <option key={category}>{category}</option>)}</select></label>
          <label>Details (optional)<textarea name="description" rows={4} maxLength={400} /></label>
          <button className="button button-primary student-primary">Send report</button>
          {notice && <p role="status">{notice}</p>}
        </form>
      ) : <p>No machines configured.</p>}
      <details className="student-disclosure">
        <summary>Previous reports</summary>
        <ul className="student-history">{issues.map(issue => (
          <li key={issue.id}>
            <strong>{issue.category} · {issue.machineName}</strong>
            {issue.description && <span>{issue.description}</span>}
            <span>{issue.date} · <StatusBadge status={issue.status} /></span>
          </li>
        ))}</ul>
      </details>
    </>
  )
}
