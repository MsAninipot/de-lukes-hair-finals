
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  setDoc,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'
import {
  appointmentsCollection,
  reviewsCollection,
} from '../firebase/firestore'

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
  status: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed'
  slotId?: string
  createdAt?: string
}

function MyAppointments() {
  const [userId, setUserId] = useState<string | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  const [reviewedAppointments, setReviewedAppointments] = useState<string[]>([])
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUserId(user?.uid ?? null)

      if (!user) {
        setAppointments([])
        setReviewedAppointments([])
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        const appointmentsQuery = query(
          appointmentsCollection,
          where('customerId', '==', user.uid)
        )

        const appointmentSnapshot = await getDocs(appointmentsQuery)

        const customerAppointments = appointmentSnapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Appointment[]

        setAppointments(customerAppointments)
      } catch (error) {
        console.error('Error loading appointments:', error)
        setAppointments([])
      }

      try {
        const reviewsQuery = query(
          reviewsCollection,
          where('customerId', '==', user.uid)
        )

        const reviewSnapshot = await getDocs(reviewsQuery)

        const reviewedIds = reviewSnapshot.docs.map(
          (document) => document.data().appointmentId as string
        )

        setReviewedAppointments(reviewedIds)
      } catch (error) {
        console.error('Error loading reviews:', error)
        setReviewedAppointments([])
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const cancelAppointment = async (id: string) => {
    if (!userId) return

    const appointment = appointments.find((item) => item.id === id)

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
          item.id === id ? { ...item, status: 'Cancelled' } : item
        )
      )
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      alert('Unable to cancel your appointment. Please try again.')
    }
  }

  const submitReview = async (appointment: Appointment) => {
    if (!userId || appointment.status !== 'Completed') return

    if (reviewedAppointments.includes(appointment.id)) {
      alert('You have already reviewed this appointment.')
      return
    }

    if (!comment.trim()) {
      alert('Please enter your review.')
      return
    }

    try {
      setSubmittingReview(true)

      await setDoc(doc(reviewsCollection, appointment.id), {
        customerId: userId,
        customerName: appointment.customer || 'Customer',
        appointmentId: appointment.id,
        service: appointment.service,
        stylist: appointment.stylist,
        rating,
        comment: comment.trim(),
        createdAt: serverTimestamp(),
      })

      setReviewedAppointments((previous) => [...previous, appointment.id])
      setSelectedAppointment(null)
      setRating(5)
      setComment('')

      alert('Thank you! Your review has been submitted.')
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Unable to submit your review. Please try again.')
    } finally {
      setSubmittingReview(false)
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
          <div className="empty-appointments booking-empty-state">
            <h3>No Appointments Yet</h3>
            <p>Your bookings will appear here once you make a reservation.</p>
            <Link to="/book" className="booking-submit">
              Book an Appointment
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
                  <article className="appointment-card" key={appointment.id}>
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

                    {(appointment.status === 'Pending' ||
                      appointment.status === 'Confirmed') && (
                      <button
                        type="button"
                        className="cancel-appointment-btn"
                        onClick={() => cancelAppointment(appointment.id)}
                      >
                        Cancel Appointment
                      </button>
                    )}

                    {appointment.status === 'Completed' && (
                      <div className="appointment-review">
                        {reviewedAppointments.includes(appointment.id) ? (
                          <p className="reviewed-label">
                            ★ Thank you for sharing your experience!
                          </p>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="booking-submit review-toggle-btn"
                              onClick={() => {
                                setSelectedAppointment(
                                  selectedAppointment === appointment.id
                                    ? null
                                    : appointment.id
                                )
                              }}
                            >
                              {selectedAppointment === appointment.id
                                ? 'Close Review Form'
                                : 'Leave a Review'}
                            </button>

                            {selectedAppointment === appointment.id && (
                              <form
                                className="review-form"
                                onSubmit={(event) => {
                                  event.preventDefault()
                                  submitReview(appointment)
                                }}
                              >
                                <div className="review-form-heading">
                                  <span>YOUR EXPERIENCE MATTERS</span>
                                  <h4>How was your visit?</h4>
                                  <p>
                                    We'd love to hear what you think about your
                                    salon experience.
                                  </p>
                                </div>

                                <div className="review-rating">
                                  <label>Your Rating</label>

                                  <div
                                    className="rating-stars"
                                    role="group"
                                    aria-label="Choose your rating"
                                  >
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        className={
                                          star <= rating
                                            ? 'star active'
                                            : 'star'
                                        }
                                        onClick={() => setRating(star)}
                                        aria-label={`Rate ${star} out of 5`}
                                        aria-pressed={rating === star}
                                      >
                                        ★
                                      </button>
                                    ))}
                                  </div>

                                  <span className="rating-label">
                                    {
                                      [
                                        'Poor',
                                        'Fair',
                                        'Good',
                                        'Very Good',
                                        'Excellent',
                                      ][rating - 1]
                                    }
                                  </span>
                                </div>

                                <div className="review-comment-group">
                                  <label htmlFor={`comment-${appointment.id}`}>
                                    Your Feedback
                                  </label>

                                  <textarea
                                    id={`comment-${appointment.id}`}
                                    rows={4}
                                    value={comment}
                                    onChange={(event) =>
                                      setComment(event.target.value)
                                    }
                                    placeholder="Share your experience with us..."
                                    maxLength={500}
                                    required
                                  />

                                  <span className="review-character-count">
                                    {comment.length}/500 characters
                                  </span>
                                </div>

                                <button
                                  type="submit"
                                  className="booking-submit review-submit-btn"
                                  disabled={submittingReview || !comment.trim()}
                                >
                                  {submittingReview
                                    ? 'Submitting...'
                                    : 'Submit Review'}
                                </button>

                                <p className="review-form-note">
                                  Thank you for choosing De-Luke-s Hair.
                                </p>
                              </form>
                            )}
                          </>
                        )}
                      </div>
                    )}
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
