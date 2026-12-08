
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { adminAuth, adminDb } from '../firebase/config'
import FormInput from '../components/FormInput'

function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const userCredential = await signInWithEmailAndPassword(
        adminAuth,
        email.trim(),
        password
      )

      const user = userCredential.user
      const userDoc = await getDoc(doc(adminDb, 'users', user.uid))

      if (!userDoc.exists() || userDoc.data().role !== 'admin') {
        await signOut(adminAuth)
        setMessage('Access denied. This account is not an administrator.')
        return
      }

      navigate('/admin-dashboard')
    } catch (error) {
      console.error('Admin login error:', error)
      setMessage('Incorrect administrator email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-container">
        <div className="admin-login-brand">
          <p className="section-subtitle">DE-LUKE-S HAIR</p>
          <h1>Admin Portal</h1>
          <p>
            Manage appointments, services, and salon operations
            through your administrator account.
          </p>
        </div>

        <div className="admin-login-card">
          <div className="admin-login-heading">
            <h2>Administrator Login</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <FormInput
              label="Email Address"
              type="email"
              name="adminEmail"
              placeholder="Enter admin email"
              value={email}
              onChange={setEmail}
              required
            />

            <FormInput
              label="Password"
              type="password"
              name="adminPassword"
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
              required
              minLength={6}
            />

            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to Dashboard'}
            </button>
          </form>

          <Link to="/" className="admin-back-link">
            ← Back to Customer Website
          </Link>
        </div>
      </section>
    </main>
  )
}

export default AdminLogin
