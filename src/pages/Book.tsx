
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  getDoc,
  getDocs,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import PageBanner from '../components/PageBanner'
import {
  appointmentsCollection,
  servicesCollection,
  stylistsCollection,
} from '../firebase/firestore'

type Service = {
  id: string
  name: string
  description: string
  price: number
  duration: string
  active: boolean
}

type Stylist = {
  id: string
  name: string
  specialty: string
  experience: string
  active: boolean
}

type Customer = {
  uid: string
  fullName: string
  email: string
  phone: string
}

function Book() {
  const [currentUser, setCurrentUser] = useState<Customer | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)

  const [services, setServices] = useState<Service[]>([])
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [loadingData, setLoadingData] = useState(true)

  const [service, setService] = useState('')
  const [stylist, setStylist] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCurrentUser(null)
        setLoadingUser(false)
        return
      }

      try {
        const userSnapshot = await getDoc(doc(db, 'users', user.uid))
        const userData = userSnapshot.exists()
          ? userSnapshot.data()
          : {}

        setCurrentUser({
          uid: user.uid,
          fullName: userData.fullName || user.displayName || '',
          email: user.email || '',
          phone: userData.phone || '',
        })
      } catch (error) {
        console.error('Error loading customer profile:', error)

        setCurrentUser({
          uid: user.uid,
          fullName: user.displayName || '',
          email: user.email || '',
          phone: '',
        })
      } finally {
        setLoadingUser(false)
      }
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    async function loadBookingOptions() {
      try {
        const [serviceSnapshot, stylistSnapshot] = await Promise.all([
          getDocs(servicesCollection),
          getDocs(stylistsCollection),
        ])

        setServices(
          serviceSnapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          })) as Service[]
        )

        setStylists(
          stylistSnapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          })) as Stylist[]
        )
      } catch (error) {
        console.error('Error loading booking options:', error)
        setServices([])
        setStylists([])
      } finally {
        setLoadingData(false)
      }
    }

    loadBookingOptions()
  }, [])

  const availableServices = services.filter((item) => item.active)
  const availableStylists = stylists.filter((item) => item.active)

  const today = new Date().toLocaleDateString('en-CA')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')

    if (!currentUser) {
      setMessage('Please log in before booking an appointment.')
      return
    }

    const selectedService = availableServices.find(
      (item) => item.name === service
    )

    const selectedStylist = availableStylists.find(
      (item) => item.name === stylist
    )

    if (!selectedService || !selectedStylist) {
      setMessage('Please select an active service and stylist.')
      return
    }

    if (date < today) {
      setMessage('Please select a valid appointment date.')
      return
    }

    setSubmitting(true)

    try {
      const slotId = `${selectedStylist.id}_${date}_${time.replace(/[^a-zA-Z0-9]/g, '')}`
      const slotRef = doc(db, 'bookingSlots', slotId)
      const appointmentRef = doc(appointmentsCollection)

      await runTransaction(db, async (transaction) => {
        const slotSnapshot = await transaction.get(slotRef)

        if (slotSnapshot.exists()) {
          throw new Error('SLOT_ALREADY_RESERVED')
        }

        transaction.set(appointmentRef, {
          customerId: currentUser.uid,
          customer: currentUser.fullName,
          email: currentUser.email,
          service: selectedService.name,
          serviceId: selectedService.id,
          price: selectedService.price,
          duration: selectedService.duration,
          stylist: selectedStylist.name,
          stylistId: selectedStylist.id,
          date,
          time,
          notes: notes.trim(),
          status: 'Pending',
          slotId,
          createdAt: serverTimestamp(),
        })

        transaction.set(slotRef, {
          appointmentId: appointmentRef.id,
          stylistId: selectedStylist.id,
          date,
          time,
          createdAt: serverTimestamp(),
        })
      })  

      setMessage('Your appointment request has been submitted successfully!')

      setService('')
      setStylist('')
      setDate('')
      setTime('')
      setNotes('')
    } catch (error) {
      console.error('Error submitting appointment:', error)

      if (
        error instanceof Error &&
        error.message === 'SLOT_ALREADY_RESERVED'
      ) {
        setMessage(
          'This stylist already has an appointment at your selected date and time. Please choose another schedule.'
        )
      } else {
        setMessage(
          'Unable to submit your appointment. Please try again.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="booking-page">

      <PageBanner
        title="Book an Appointment"
        subtitle="Choose your preferred service, stylist, and schedule. We look forward to welcoming you!"
      />

      <section className="booking-section">

        <div className="booking-container">

          {loadingUser ? (
            <p>Checking your account...</p>
          ) : !currentUser ? (
            <div className="login-required-content">
              <h3>Login Required</h3>
              <p>
                  Please log in to your customer account before booking an appointment.
              </p>
              <Link to="/login" className="booking-submit">
                Login to Continue
              </Link>
            </div>
          ) : (
            <form className="booking-form" onSubmit={handleSubmit}>

              <div className="booking-form-heading">
                <h2>Appointment Details</h2>
                <p>Booking as: {currentUser.fullName}</p>
              </div>

              {message && (
                <p className="booking-success-message" role="status">
                  {message}
                </p>
              )}

              <div className="booking-group">
                <label htmlFor="service">Select Service</label>
                <select
                  id="service"
                  value={service}
                  onChange={(event) => {
                    setService(event.target.value)
                    setMessage('')
                  }}
                  required
                  disabled={loadingData}
                >
                  <option value="">
                    {loadingData ? 'Loading services...' : 'Choose a service'}
                  </option>

                  {availableServices.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>

                {!loadingData && availableServices.length === 0 && (
                  <p>No services are currently available.</p>
                )}
              </div>

              <div className="booking-group">
                <label htmlFor="stylist">Preferred Stylist</label>
                <select
                  id="stylist"
                  value={stylist}
                  onChange={(event) => {
                    setStylist(event.target.value)
                    setMessage('')
                  }}
                  required
                  disabled={loadingData}
                >
                  <option value="">
                    {loadingData ? 'Loading stylists...' : 'Choose a stylist'}
                  </option>

                  {availableStylists.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>

                {!loadingData && availableStylists.length === 0 && (
                  <p>No stylists are currently available.</p>
                )}
              </div>

              <div className="booking-row">

                <div className="booking-group">
                  <label htmlFor="date">Appointment Date</label>
                  <input
                    type="date"
                    id="date"
                    min={today}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                  />
                </div>

                <div className="booking-group">
                  <label htmlFor="time">Preferred Time</label>
                  <select
                    id="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    required
                  >
                    <option value="">Choose a time</option>
                    <option value="9:00 AM">9:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="1:00 PM">1:00 PM</option>
                    <option value="2:00 PM">2:00 PM</option>
                    <option value="3:00 PM">3:00 PM</option>
                    <option value="4:00 PM">4:00 PM</option>
                  </select>
                </div>

              </div>

              <div className="booking-group">
                <label htmlFor="notes">Additional Notes (Optional)</label>
                <textarea
                  id="notes"
                  rows={4}
                  placeholder="Tell us if you have any special requests..."
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>

              <button
                type="submit"
                className="booking-submit"
                disabled={
                  loadingData ||
                  submitting ||
                  availableServices.length === 0 ||
                  availableStylists.length === 0
                }
              >
                {submitting ? 'Submitting...' : 'Submit Appointment Request'}
              </button>

            </form>
          )}

          <aside className="booking-summary">

            <p className="section-subtitle">YOUR SELECTION</p>
            <h2>Booking Summary</h2>

            <div className="summary-item">
              <span>Service</span>
              <strong>{service || 'Not selected'}</strong>
            </div>

            <div className="summary-item">
              <span>Stylist</span>
              <strong>{stylist || 'Not selected'}</strong>
            </div>

            <div className="summary-item">
              <span>Date</span>
              <strong>{date || 'Not selected'}</strong>
            </div>

            <div className="summary-item">
              <span>Time</span>
              <strong>{time || 'Not selected'}</strong>
            </div>

            <p className="summary-note">
              Your appointment request will be subject to salon confirmation.
            </p>

          </aside>

        </div>

      </section>

    </main>
  )
}

export default Book
