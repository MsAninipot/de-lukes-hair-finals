
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDocs, Timestamp } from 'firebase/firestore'
import { reviewsCollection } from '../firebase/firestore'
import homeBackground from '../assets/images/home-background.png'

type Review = {
  id: string
  customerName: string
  service: string
  stylist: string
  rating: number
  comment: string
  createdAt?: Timestamp
}

function Home() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loadingReviews, setLoadingReviews] = useState(true)

  useEffect(() => {
    async function loadReviews() {
      try {
        const snapshot = await getDocs(reviewsCollection)

        const reviewData = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Review[]

        reviewData.sort(
          (a, b) =>
            (b.createdAt?.toMillis() || 0) -
            (a.createdAt?.toMillis() || 0)
        )

        setReviews(reviewData)
      } catch (error) {
        console.error('Error loading customer reviews:', error)
      } finally {
        setLoadingReviews(false)
      }
    }

    loadReviews()
  }, [])

  return (
    <main>
      <section
        className="hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(35, 25, 20, 0.65), rgba(35, 25, 20, 0.65)), url(${homeBackground})`,
        }}
      >
        <div className="hero-content">
          <p className="hero-subtitle">WELCOME TO DE-LUKE-S HAIR</p>

          <h1>
            Your Hair,
            <br />
            Your Style,
            <br />
            Your Confidence.
          </h1>

          <p className="hero-description">
            Discover a salon experience designed around you.
            From everyday hair care to your next new look,
            we're here to help you feel confident and beautiful.
          </p>

          <div className="hero-buttons">
            <Link to="/book" className="btn btn-primary">
              Book an Appointment
            </Link>

            <Link to="/services" className="btn btn-outline">
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      <section className="welcome-section">
        <p className="section-subtitle">A LITTLE ABOUT US</p>

        <h2>Where Beauty Meets Confidence</h2>

        <p>
          At De-Luke-s Hair, we believe that great hair starts
          with great care. Our goal is to provide a welcoming
          salon experience where every client feels valued.
        </p>
      </section>

      <section className="home-reviews-section">
        <div className="home-reviews-heading">
          <p className="section-subtitle">KIND WORDS</p>
          <h2>What Our Clients Say</h2>
          <p>
            Hear from clients who have experienced De-Luke-s Hair.
          </p>
        </div>

        {loadingReviews ? (
          <p className="home-reviews-message">Loading customer reviews...</p>
        ) : reviews.length > 0 ? (
          <div className="home-reviews-grid">
            {reviews.map((review) => (
              <article className="home-review-card" key={review.id}>
                <div
                  className="home-review-stars"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {'★'.repeat(Math.max(0, Math.min(5, review.rating)))}
                  <span>
                    {'☆'.repeat(5 - Math.max(0, Math.min(5, review.rating)))}
                  </span>
                </div>

                <p className="home-review-comment">
                  “{review.comment}”
                </p>

                <div className="home-review-divider" />

                <h3>{review.customerName || 'Customer'}</h3>

                <p className="home-review-service">
                  {review.service}
                  {review.stylist ? ` · ${review.stylist}` : ''}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="home-reviews-message">
            No customer reviews yet. Be the first to share your experience!
          </p>
        )}
      </section>

      <section className="home-cta">
        <h2>Ready for Your Next Look?</h2>

        <p>
          Let us help you find the style that makes you feel
          your best.
        </p>

        <Link to="/book" className="btn btn-primary">
          Schedule Your Visit
        </Link>
      </section>
    </main>
  )
}

export default Home
