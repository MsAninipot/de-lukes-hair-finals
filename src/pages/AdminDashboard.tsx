
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getDocs,
  Timestamp,
} from 'firebase/firestore'
import {
  adminAppointmentsCollection,
  adminServicesCollection,
} from '../firebase/firestore'
import StatusBadge from '../components/StatusBadge'

type AppointmentStatus = 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled'

type Appointment = {
  id: string
  customer?: string
  email?: string
  service: string
  stylist: string
  date: string
  time: string
  notes?: string
  status: AppointmentStatus
  createdAt?: Timestamp
}

function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [totalServices, setTotalServices] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [appointmentSnapshot, serviceSnapshot] =
          await Promise.all([
            getDocs(adminAppointmentsCollection),
            getDocs(adminServicesCollection),
          ])

        const firestoreAppointments = appointmentSnapshot.docs.map(
          (document) => ({
            ...document.data(),
            id: document.id,
          })
        ) as Appointment[]

        setAppointments(firestoreAppointments)
        setTotalServices(serviceSnapshot.size)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
        alert('Unable to load dashboard information. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const dashboardStats = [
    {
      label: 'Total Appointments',
      value: appointments.length,
      description: 'All recorded bookings',
    },
    {
      label: 'Pending Requests',
      value: appointments.filter(
        (appointment) => appointment.status === 'Pending'
      ).length,
      description: 'Waiting for confirmation',
    },
    {
      label: 'Confirmed',
      value: appointments.filter(
        (appointment) => appointment.status === 'Confirmed'
      ).length,
      description: 'Approved appointments',
    },
    {
      label: 'Total Services',
      value: totalServices,
      description: 'Recorded salon services',
    },
  ]

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateA = a.createdAt?.toMillis() ?? 0
      const dateB = b.createdAt?.toMillis() ?? 0

      return dateB - dateA
    })
    .slice(0, 5)

  const formatDate = (date: string) => {
    if (!date) return 'Not specified'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <main className="admin-dashboard">

      <section className="admin-page-heading">
        <div>
          <p className="section-subtitle">DE-LUKE-S HAIR MANAGEMENT</p>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's an overview of your salon.</p>
        </div>

        <span className="admin-date">
          {new Date().toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
          })}
        </span>
      </section>

      <section className="dashboard-stats">

        {dashboardStats.map((stat) => (
          <article className="dashboard-stat-card" key={stat.label}>
            <p>{stat.label}</p>
            <h2>{String(stat.value).padStart(2, '0')}</h2>
            <span>{stat.description}</span>
          </article>
        ))}

      </section>

      <section className="dashboard-management">

        <div className="dashboard-section-heading">
          <div>
            <p className="section-subtitle">SALON OPERATIONS</p>
            <h2>Manage Your Salon</h2>
          </div>
        </div>

        <div className="management-grid">

          <Link to="/admin-appointments" className="management-card">
            <span>01</span>
            <h3>Appointments</h3>
            <p>Review, confirm, and manage customer bookings.</p>
            <strong>Manage Appointments →</strong>
          </Link>

          <Link to="/admin-services" className="management-card">
            <span>02</span>
            <h3>Services</h3>
            <p>Add, update, and manage salon service offerings.</p>
            <strong>Manage Services →</strong>
          </Link>

          <Link to="/admin-stylists" className="management-card">
            <span>03</span>
            <h3>Stylists</h3>
            <p>Manage your salon team and their information.</p>
            <strong>Manage Stylists →</strong>
          </Link>

        </div>

      </section>

      <section className="recent-appointments-section">

        <div className="recent-heading">
          <div>
            <p className="section-subtitle">LATEST BOOKINGS</p>
            <h2>Recent Appointments</h2>
          </div>

          <Link to="/admin-appointments">
            View All →
          </Link>
        </div>

        <div className="recent-table-wrapper">
          <table className="recent-appointments-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Stylist</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    Loading appointments...
                  </td>
                </tr>
              ) : recentAppointments.length > 0 ? (
                recentAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.customer || 'Customer'}</td>
                    <td>{appointment.service}</td>
                    <td>{appointment.stylist}</td>
                    <td>{formatDate(appointment.date)}</td>
                    <td>
                      <StatusBadge status={appointment.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    No appointments recorded yet.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

    </main>
  )
}

export default AdminDashboard
