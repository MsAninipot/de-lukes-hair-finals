
import { useEffect, useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import logo from '../assets/images/logo.png'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<{ fullName: string } | null>(null)

  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCurrentUser(null)
        return
      }

      try {
        const userSnapshot = await getDoc(doc(db, 'users', user.uid))
        const userData = userSnapshot.exists() ? userSnapshot.data() : {}

        setCurrentUser({
          fullName: userData.fullName || user.displayName || 'Customer',
        })
      } catch (error) {
        console.error('Error loading user profile:', error)

        setCurrentUser({
          fullName: user.displayName || 'Customer',
        })
      }
    })

    return () => unsubscribe()
  }, [])

  const closeMenu = () => {
    setMenuOpen(false)
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      closeMenu()
      navigate('/')
    } catch (error) {
      console.error('Logout error:', error)
      alert('Unable to log out. Please try again.')
    }
  }

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link to="/" className="logo" onClick={closeMenu}>
          <img src={logo} alt="De-Luke-s Hair" />
        </Link>

        <button
          className="menu-toggle"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/services" onClick={closeMenu}>
            Services
          </NavLink>

          <NavLink to="/stylists" onClick={closeMenu}>
            Stylists
          </NavLink>

          <NavLink to="/gallery" onClick={closeMenu}>
            Gallery
          </NavLink>

          <NavLink to="/consultation" onClick={closeMenu}>
            Consultation
          </NavLink>

          <NavLink to="/my-appointments" onClick={closeMenu}>
            My Appointments
          </NavLink>

          {currentUser ? (
            <>
              <span className="nav-user">
                Hi, {currentUser.fullName.trim().split(/\s+/)[0]}
              </span>

              <button
                type="button"
                className="nav-login"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-login" onClick={closeMenu}>
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
