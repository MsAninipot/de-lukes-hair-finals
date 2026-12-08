
import { useEffect, useState } from 'react'
import {
  doc,
  getDocs,
  Timestamp,
  updateDoc,
} from 'firebase/firestore'
import { adminConsultationsCollection } from '../firebase/firestore'

type ConsultationStatus = 'Pending' | 'Contacted' | 'Completed'

type Consultation = {
  id: string
  customerId: string
  customerName: string
  email: string
  phone: string
  serviceInterest: string
  message: string
  status: ConsultationStatus
  createdAt?: Timestamp
}

function AdminConsultation() {
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    async function loadConsultations() {
      try {
        const snapshot = await getDocs(adminConsultationsCollection)

        const data = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Consultation[]

        data.sort(
          (a, b) =>
            (b.createdAt?.toMillis() || 0) -
            (a.createdAt?.toMillis() || 0)
        )

        setConsultations(data)
      } catch (error) {
        console.error('Error loading consultations:', error)
        alert('Unable to load consultation requests. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadConsultations()
  }, [])

  const updateStatus = async (
    id: string,
    newStatus: ConsultationStatus
  ) => {
    try {
      setUpdatingId(id)

      const consultationRef = doc(adminConsultationsCollection, id)

      await updateDoc(consultationRef, {
        status: newStatus,
      })

      setConsultations((previous) =>
        previous.map((consultation) =>
          consultation.id === id
            ? { ...consultation, status: newStatus }
            : consultation
        )
      )
    } catch (error) {
      console.error('Error updating consultation:', error)
      alert('Unable to update consultation status. Please try again.')
    } finally {
      setUpdatingId(null)
    }
  }

  const formatDate = (timestamp?: Timestamp) => {
    if (!timestamp) return 'Date unavailable'

    return timestamp.toDate().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const filteredConsultations = consultations.filter((consultation) => {
    const searchValue = search.toLowerCase()

    const matchesSearch = [
      consultation.customerName,
      consultation.email,
      consultation.phone,
      consultation.serviceInterest,
      consultation.message,
    ].some((value) => value?.toLowerCase().includes(searchValue))

    const matchesFilter =
      filter === 'All' || consultation.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <main className="admin-appointments-page">
      <section className="admin-page-heading">
        <div>
          <p className="section-subtitle">SALON OPERATIONS</p>
          <h1>Manage Consultations</h1>
          <p>Review customer inquiries and manage consultation requests.</p>
        </div>
      </section>

      <section className="admin-appointments-section">
        <div className="appointment-management-toolbar">
          <input
            type="search"
            placeholder="Search customer, email, or service..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Contacted">Contacted</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="admin-appointments-list">
          {loading ? (
            <p>Loading consultations...</p>
          ) : filteredConsultations.length > 0 ? (
            filteredConsultations.map((consultation) => (
              <article
                className="admin-appointment-card"
                key={consultation.id}
              >
                <div className="admin-appointment-top">
                  <div>
                    <span className="appointment-id">
                      CONSULTATION #{consultation.id.slice(-6)}
                    </span>

                    <h2>{consultation.customerName || 'Customer'}</h2>

                    <p>{consultation.email}</p>
                  </div>

                  <span
                    className={`consultation-status consultation-status-${consultation.status.toLowerCase()}`}
                  >
                    {consultation.status}
                  </span>
                </div>

                <div className="admin-appointment-details">
                  <div>
                    <span>Phone</span>
                    <strong>{consultation.phone || 'Not provided'}</strong>
                  </div>

                  <div>
                    <span>Service Interest</span>
                    <strong>
                      {consultation.serviceInterest || 'Not specified'}
                    </strong>
                  </div>

                  <div>
                    <span>Date Submitted</span>
                    <strong>{formatDate(consultation.createdAt)}</strong>
                  </div>
                </div>

                <div className="consultation-message">
                  <span>Customer Message</span>
                  <p>{consultation.message || 'No message provided.'}</p>
                </div>

                {consultation.status === 'Pending' && (
                  <div className="admin-appointment-actions">
                    <button
                      type="button"
                      className="confirm-btn"
                      disabled={updatingId === consultation.id}
                      onClick={() =>
                        updateStatus(consultation.id, 'Contacted')
                      }
                    >
                      {updatingId === consultation.id
                        ? 'Updating...'
                        : 'Mark as Contacted'}
                    </button>
                  </div>
                )}

                {consultation.status === 'Contacted' && (
                  <div className="admin-appointment-actions">
                    <button
                      type="button"
                      className="confirm-btn"
                      disabled={updatingId === consultation.id}
                      onClick={() =>
                        updateStatus(consultation.id, 'Completed')
                      }
                    >
                      {updatingId === consultation.id
                        ? 'Updating...'
                        : 'Mark as Completed'}
                    </button>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="empty-appointments">
              <h3>No Consultation Requests Found</h3>
              <p>Try changing your search or selected filter.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default AdminConsultation
