
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { adminAuth } from '../firebase/config'

function AdminNavbar() {
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut(adminAuth)
      navigate('/admin-login')
    } catch (error) {
      console.error('Logout error:', error)
      alert('Unable to log out. Please try again.')
    }
  }

  return (
    <header className="admin-header">
      <nav className="admin-navbar">
        <Link to="/admin-dashboard" className="admin-logo">
          De-Luke-s Hair
          <span>ADMIN PANEL</span>
        </Link>

        <div className="admin-nav-links">
          <NavLink to="/admin-dashboard">Dashboard</NavLink>
          <NavLink to="/admin-appointments">Appointments</NavLink>
          <NavLink to="/admin-services">Services</NavLink>
          <NavLink to="/admin-stylists">Stylists</NavLink>
          <NavLink to="/admin-consultation">Consultations</NavLink>

          <button
            type="button"
            className="admin-logout-link"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  )
}

export default AdminNavbar
