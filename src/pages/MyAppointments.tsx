
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  getDocs,
  query,
  runTransaction,
  where,
} from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import { appointmentsCollection } from '../firebase/firestore'
import PageBanner from '../components/PageBanner'
import StatusBadge from '../components/StatusBadge'

type Appointment = {
  id: string
  customerId: string
  customer?: string
  email?: string
  service: string
  stylist: string
  date: string
  time: string
  notes: string
  status: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled'
  slotId?: string
  createdAt?: string
}

function MyAppointments() {
  const [userId, setUserId] = useState<string | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUserId(user?.uid ?? null)

      if (!user) {
        setAppointments([])
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        const appointmentsQuery = query(
          appointmentsCollection,
          where('customerId', '==', user.uid)
        )

        const snapshot = await getDocs(appointmentsQuery)

        const customerAppointments = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Appointment[]

        setAppointments(customerAppointments)
      } catch (error) {
        console.error('Error loading appointments:', error)
        setAppointments([])
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const cancelAppointment = async (id: string) => {
    if (!userId) return

    const appointment = appointments.find(
      (item) => item.id === id
    )

    if (
      !appointment ||
      appointment.customerId !== userId ||
      !['Pending', 'Confirmed'].includes(appointment.status)
    ) {
      return
    }

    try {
      await runTransaction(db, async (transaction) => {
        const appointmentRef = doc(appointmentsCollection, id)
        const appointmentSnapshot = await transaction.get(appointmentRef)

        if (!appointmentSnapshot.exists()) {
          throw new Error('Appointment not found.')
        }

        const appointmentData = appointmentSnapshot.data()

        if (
          appointmentData.customerId !== userId ||
          !['Pending', 'Confirmed'].includes(appointmentData.status)
        ) {
          throw new Error('This appointment can no longer be cancelled.')
        }

        transaction.update(appointmentRef, {
          status: 'Cancelled',
        })

        if (appointmentData.slotId) {
          const slotRef = doc(db, 'bookingSlots', appointmentData.slotId)
          transaction.delete(slotRef)
        }
      })

      setAppointments((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, status: 'Cancelled' }
            : item
        )
      )
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      alert('Unable to cancel your appointment. Please try again.')
    }
  }

  const formatDate = (date: string) => {
    if (!date) return 'Not specified'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <main className="appointments-page">

      <PageBanner
        title="My Appointments"
        subtitle="Keep track of your bookings and stay updated on your appointment status."
      />

      <section className="appointments-section">

        {!userId ? (
          <div className="empty-appointments">
            <h3>Login Required</h3>
            <p>Please log in to view your appointment history.</p>
            <Link to="/login" className="booking-submit">
              Login to Continue
            </Link>
          </div>
        ) : loading ? (
          <p>Loading your appointments...</p>
        ) : (
          <>
            <div className="appointments-heading">
              <div>
                <p className="section-subtitle">BOOKING HISTORY</p>
                <h2>Your Reservations</h2>
              </div>

              <span className="appointment-count">
                {appointments.length} Appointments
              </span>
            </div>

            {appointments.length > 0 ? (
              <div className="appointments-list">

                {appointments.map((appointment) => (
                  <article
                    className="appointment-card"
                    key={appointment.id}
                  >

                    <div className="appointment-card-top">
                      <span className="appointment-id">
                        BOOKING #{appointment.id.slice(-6)}
                      </span>

                      <StatusBadge status={appointment.status} />
                    </div>

                    <h3>{appointment.service}</h3>

                    <div className="appointment-details">

                      <div>
                        <span>Stylist</span>
                        <strong>{appointment.stylist}</strong>
                      </div>

                      <div>
                        <span>Date</span>
                        <strong>{formatDate(appointment.date)}</strong>
                      </div>

                      <div>
                        <span>Time</span>
                        <strong>{appointment.time}</strong>
                      </div>

                    </div>

                    {appointment.status === 'Pending' ||
                    appointment.status === 'Confirmed' ? (
                      <button
                        type="button"
                        className="cancel-appointment-btn"
                        onClick={() => cancelAppointment(appointment.id)}
                      >
                        Cancel Appointment
                      </button>
                    ) : null}

                  </article>
                ))}

              </div>
            ) : (
              <div className="empty-appointments">
                <h3>No Appointments Yet</h3>
                <p>Your bookings will appear here once you make a reservation.</p>
                <Link to="/book" className="booking-submit">
                  Book an Appointment
                </Link>
              </div>
            )}
          </>
        )}

      </section>

    </main>
  )
}

export default MyAppointments
