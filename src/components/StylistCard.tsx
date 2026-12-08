
import { Link } from 'react-router-dom'

type StylistCardProps = {
  name: string
  specialty: string
  initials: string
}

function StylistCard({
  name,
  specialty,
  initials,
}: StylistCardProps) {
  return (
    <article className="stylist-card">
      <div className="stylist-image-placeholder">
        <span>{initials}</span>
      </div>

      <div className="stylist-info">
        <h2>{name}</h2>
        <p className="stylist-description">{specialty}</p>

        <Link to="/book" className="stylist-book-link">
          Book with Stylist →
        </Link>
      </div>
    </article>
  )
}

export default StylistCard
