
import { useEffect, useState } from 'react'
import {
  doc,
  getDocs,
  runTransaction,
} from 'firebase/firestore'
import { adminDb } from '../firebase/config'
import { adminAppointmentsCollection } from '../firebase/firestore'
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
  notes?: string
  status: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed'
  slotId?: string
  createdAt?: string
}

function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    async function loadAppointments() {
      try {
        const snapshot = await getDocs(adminAppointmentsCollection)

        const firestoreAppointments = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Appointment[]

        setAppointments(firestoreAppointments)
      } catch (error) {
        console.error('Error loading appointments:', error)
        alert('Unable to load appointments. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadAppointments()
  }, [])

  const updateStatus = async (
    id: string,
    newStatus: 'Confirmed' | 'Rejected' | 'Completed'
  ) => {
    try {
      await runTransaction(adminDb, async (transaction) => {
  const appointmentRef = doc(adminAppointmentsCollection, id)
        const appointmentSnapshot = await transaction.get(appointmentRef)

        if (!appointmentSnapshot.exists()) {
          throw new Error('Appointment not found.')
        }

        const appointmentData = appointmentSnapshot.data()

        if (
          newStatus === 'Completed' &&
          appointmentData.status !== 'Confirmed'
        ) {
          throw new Error('Only confirmed appointments can be completed.')
        }

        if (
          (newStatus === 'Confirmed' || newStatus === 'Rejected') &&
          appointmentData.status !== 'Pending'
        ) {
          throw new Error('This appointment is no longer pending.')
        }

        transaction.update(appointmentRef, {
          status: newStatus,
        })

        if (newStatus === 'Rejected' && appointmentData.slotId) {
          const slotRef = doc(adminDb, 'bookingSlots', appointmentData.slotId)
          transaction.delete(slotRef)
        }
      })

      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment.id === id
            ? { ...appointment, status: newStatus }
            : appointment
        )
      )
    } catch (error) {
      console.error('Error updating appointment:', error)
      alert('Unable to update appointment. Please try again.')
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

  const filteredAppointments = appointments.filter((appointment) => {
    const customerName = appointment.customer || 'Customer'

    const matchesSearch =
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      appointment.service.toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || appointment.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <main className="admin-appointments-page">
      <section className="admin-page-heading">
        <div>
          <p className="section-subtitle">SALON OPERATIONS</p>
          <h1>Manage Appointments</h1>
          <p>Review and manage customer appointment requests.</p>
        </div>
      </section>

      <section className="admin-appointments-section">
        <div className="appointment-management-toolbar">
          <input
            type="search"
            placeholder="Search customer or service..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="admin-appointments-list">
          {loading ? (
            <p>Loading appointments...</p>
          ) : filteredAppointments.length > 0 ? (
            filteredAppointments.map((appointment) => (
              <article
                className="admin-appointment-card"
                key={appointment.id}
              >
                <div className="admin-appointment-top">
                  <div>
                    <span className="appointment-id">
                      BOOKING #{appointment.id.slice(-6)}
                    </span>

                    <h2>{appointment.customer || 'Customer'}</h2>

                    <p>
                      {appointment.email || 'Customer account not linked yet'}
                    </p>
                  </div>

                  <StatusBadge status={appointment.status} />
                </div>

                <div className="admin-appointment-details">
                  <div>
                    <span>Service</span>
                    <strong>{appointment.service}</strong>
                  </div>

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

                {appointment.notes && (
                  <p>
                    <strong>Additional Notes:</strong> {appointment.notes}
                  </p>
                )}

                {appointment.status === 'Pending' && (
                  <div className="admin-appointment-actions">
                    <button
                      type="button"
                      className="confirm-btn"
                      onClick={() => updateStatus(appointment.id, 'Confirmed')}
                    >
                      Confirm
                    </button>

                    <button
                      type="button"
                      className="reject-btn"
                      onClick={() => updateStatus(appointment.id, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {appointment.status === 'Confirmed' && (
                  <div className="admin-appointment-actions">
                    <button
                      type="button"
                      className="confirm-btn"
                      onClick={() => updateStatus(appointment.id, 'Completed')}
                    >
                      Mark as Completed
                    </button>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="empty-appointments">
              <h3>No Appointments Found</h3>
              <p>Try changing your search or selected filter.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default AdminAppointments
