import { PageHeader } from '../../components/common/PageHeader'
import { useApp } from '../../context/AppContext'

export function ReportsPage() {
  const { machines, issues, issuesError } = useApp()
  return (
    <>
      <PageHeader title="Reports & maintenance" />
      {issuesError ? <p role="alert">The database did not return reports. {issuesError}</p> : (
        <div className="report-list admin-report-list">
          {issues.length === 0 && <p>No reports are visible to this account.</p>}
          {issues.map(issue => <article className="report-row" key={issue.id}><div className="report-row-copy">
            <h3>{machines.find(machine => Number(machine.id) === issue.machine_id)?.name ?? `Machine ${issue.machine_id}`}</h3>
            <p>{issue.description}</p>
            {issue.created_at && <small>{new Date(issue.created_at).toLocaleString()}</small>}
          </div></article>)}
        </div>
      )}
    </>
  )
}
