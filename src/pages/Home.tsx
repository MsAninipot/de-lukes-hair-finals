
import { Link } from 'react-router-dom'

function Home() {
  return (
    <main>
      <section className="hero-section">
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

        <div className="hero-image">
          <div className="hero-image-placeholder">
            <span>DE-LUKE-S HAIR</span>
            <p>Your Beauty, Our Passion</p>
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
