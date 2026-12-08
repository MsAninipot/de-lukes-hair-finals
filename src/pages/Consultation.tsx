
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { addDoc, doc, getDoc, serverTimestamp } from 'firebase/firestore'

import { auth, db } from '../firebase/config'
import { consultationsCollection } from '../firebase/firestore'

function Consultation() {
  const [userId, setUserId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [serviceInterest, setServiceInterest] = useState('')
  const [message, setMessage] = useState('')

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setUserId('')
        return
      }

      setUserId(user.uid)
      setEmail(user.email || '')

      try {
        const userSnapshot = await getDoc(doc(db, 'users', user.uid))

        if (userSnapshot.exists()) {
          const userData = userSnapshot.data()
          setCustomerName(userData.fullName || user.displayName || '')
          setPhone(userData.phone || '')
        } else {
          setCustomerName(user.displayName || '')
        }
      } catch (err) {
        console.error('Error loading customer profile:', err)
      }
    })

    return () => unsubscribe()
  }, [])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!auth.currentUser || auth.currentUser.uid !== userId) {
      setError('Please log in before submitting a consultation request.')
      return
    }

    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !serviceInterest ||
      !message.trim()
    ) {
      setError('Please complete all fields.')
      return
    }

    try {
      setLoading(true)

      await addDoc(consultationsCollection, {
        customerId: userId,
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceInterest,
        message: message.trim(),
        status: 'Pending',
        createdAt: serverTimestamp(),
      })

      setSuccess('Your consultation request has been submitted successfully!')
      setServiceInterest('')
      setMessage('')
    } catch (err) {
      console.error('Consultation submission error:', err)
      setError('Unable to submit your request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!userId) {
    return (
      <main className="consultation-page">
        <section className="consultation-banner">
          <span>PERSONALIZED HAIR CONSULTATION</span>
          <h1>Let's Talk About Your Hair</h1>
          <p>Tell us what look or treatment you have in mind.</p>
        </section>

        <section className="consultation-login">
          <h2>Login Required</h2>
          <p>Please log in to submit a consultation request.</p>
          <Link to="/login" className="consultation-submit">
            Go to Login
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="consultation-page">
      <section className="consultation-banner">
        <span>PERSONALIZED HAIR CONSULTATION</span>
        <h1>Let's Talk About Your Hair</h1>
        <p>
          Share your hairstyle ideas, questions, or concerns with our salon team.
          We'll review your request and get back to you.
        </p>
      </section>

      <section className="consultation-section">
        <div className="consultation-intro">
          <span>WE'RE HERE TO HELP</span>
          <h2>Request a Consultation</h2>
          <p>
            Complete the form below so our team can better understand what
            you're looking for.
          </p>
        </div>

        <form className="consultation-form" onSubmit={handleSubmit}>
          <div className="consultation-field">
            <label htmlFor="customerName">Full Name</label>
            <input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              required
            />
          </div>

          <div className="consultation-field">
            <label htmlFor="consultationEmail">Email Address</label>
            <input
              id="consultationEmail"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="consultation-field">
            <label htmlFor="consultationPhone">Phone Number</label>
            <input
              id="consultationPhone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </div>

          <div className="consultation-field">
            <label htmlFor="serviceInterest">Service of Interest</label>
            <select
              id="serviceInterest"
              value={serviceInterest}
              onChange={(event) => setServiceInterest(event.target.value)}
              required
            >
              <option value="">Select a service</option>
              <option value="Haircut">Haircut</option>
              <option value="Hair Color">Hair Color</option>
              <option value="Hair Styling">Hair Styling</option>
              <option value="Hair Treatment">Hair Treatment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="consultation-field">
            <label htmlFor="consultationMessage">
              Tell Us About Your Hair Goals
            </label>
            <textarea
              id="consultationMessage"
              rows={5}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Describe the hairstyle, treatment, or questions you have..."
              required
            />
          </div>

          {error && <p className="consultation-error">{error}</p>}
          {success && <p className="consultation-success">{success}</p>}

          <button
            type="submit"
            className="consultation-submit"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Consultation Request'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default Consultation
