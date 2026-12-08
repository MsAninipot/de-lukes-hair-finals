
import { Link } from 'react-router-dom'

type StylistCardProps = {
  name: string
  specialty: string
  initials: string
  image?: string
}

function StylistCard({
  name,
  specialty,
  initials,
  image,
}: StylistCardProps) {
  return (
    <article className="stylist-card">
      <div className="stylist-image-placeholder">
        {image ? (
          <img src={image} alt={`${name} - Stylist`} />
        ) : (
          <span>{initials}</span>
        )}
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
