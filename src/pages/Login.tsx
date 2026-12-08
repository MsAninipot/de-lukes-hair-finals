
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import FormInput from '../components/FormInput'

function Login() {
  const navigate = useNavigate()

  const [isRegistering, setIsRegistering] = useState(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const resetFields = () => {
    setFullName('')
    setEmail('')
    setPhone('')
    setPassword('')
    setConfirmPassword('')
    setMessage('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (isRegistering) {
        if (password !== confirmPassword) {
          setMessage('Passwords do not match.')
          return
        }

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        )

        const user = userCredential.user

        await updateProfile(user, {
          displayName: fullName.trim(),
        })

        await setDoc(doc(db, 'users', user.uid), {
          fullName: fullName.trim(),
          email: user.email,
          phone: phone.trim(),
          role: 'customer',
          createdAt: serverTimestamp(),
        })

        await signOut(auth)

        setMessage('Account created successfully! You can now log in.')
        setIsRegistering(false)
        setPassword('')
        setConfirmPassword('')
        return
      }

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )

      navigate('/my-appointments')
    } catch (error: unknown) {
      const errorCode =
        typeof error === 'object' &&
        error !== null &&
        'code' in error
          ? String(error.code)
          : ''

      if (errorCode === 'auth/email-already-in-use') {
        setMessage('An account with this email already exists.')
      } else if (
        errorCode === 'auth/invalid-credential' ||
        errorCode === 'auth/user-not-found' ||
        errorCode === 'auth/wrong-password'
      ) {
        setMessage('Incorrect email or password.')
      } else if (errorCode === 'auth/weak-password') {
        setMessage('Your password must be at least 6 characters.')
      } else if (errorCode === 'auth/invalid-email') {
        setMessage('Please enter a valid email address.')
      } else if (errorCode === 'permission-denied') {
        setMessage('Your account was created, but its profile could not be saved. Please contact the administrator.')
      } else {
        console.error('Authentication error:', error)
        setMessage('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (registering: boolean) => {
    setIsRegistering(registering)
    resetFields()
  }

  return (
    <main className="auth-page">
      <section className="auth-container">

        <div className="auth-heading">
          <p className="section-subtitle">WELCOME TO DE-LUKE-S HAIR</p>

          <h1>
            {isRegistering ? 'Create an Account' : 'Welcome Back'}
          </h1>

          <p>
            {isRegistering
              ? 'Create your account to start booking your salon appointments.'
              : 'Sign in to manage your salon appointments.'}
          </p>
        </div>

        <div className="auth-form-container">

          <div className="auth-tabs">
            <button
              type="button"
              className={!isRegistering ? 'auth-tab active' : 'auth-tab'}
              onClick={() => switchMode(false)}
            >
              Login
            </button>

            <button
              type="button"
              className={isRegistering ? 'auth-tab active' : 'auth-tab'}
              onClick={() => switchMode(true)}
            >
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>

            {isRegistering && (
              <FormInput
                label="Full Name"
                name="fullName"
                placeholder="Enter your full name"
                value={fullName}
                onChange={setFullName}
                required
              />
            )}

            <FormInput
              label="Email Address"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={email}
              onChange={setEmail}
              required
            />

            {isRegistering && (
              <FormInput
                label="Phone Number"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={phone}
                onChange={setPhone}
                required
              />
            )}

            <FormInput
              label="Password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
              required
              minLength={6}
            />

            {isRegistering && (
              <FormInput
                label="Confirm Password"
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                required
                minLength={6}
              />
            )}

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

            {!isRegistering && (
              <div className="auth-extra">
                <label className="remember-option">
                  <input type="checkbox" />
                  Remember me
                </label>
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isRegistering
                  ? 'Create Account'
                  : 'Login'}
            </button>

          </form>

          <p className="auth-switch">
            {isRegistering
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => switchMode(!isRegistering)}
            >
              {isRegistering ? ' Login' : ' Register'}
            </button>
          </p>

        </div>

        <Link to="/" className="back-home-link">
          ← Back to Home
        </Link>

      </section>
    </main>
  )
}

export default Login
