import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { useApp } from '../../context/AppContext'
import { initials } from '../../utils/format'

export function ProfilePage() {
  const { user, logout } = useApp()
  const navigate = useNavigate()
  return (
    <>
      <PageHeader title="Profile" />
      <section className="student-panel">
        <div className="profile-main">
          <span className="avatar">{initials(user?.name ?? '')}</span>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          {user?.rollNumber && <p>Roll number {user.rollNumber}</p>}
          {user?.block && <p>Block {user.block}</p>}
        </div>
        <button className="button button-outline" onClick={async () => { await logout(); navigate('/', { replace: true }) }}>Log out</button>
      </section>
    </>
  )
}
