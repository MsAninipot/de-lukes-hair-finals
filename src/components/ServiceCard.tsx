
import { Link } from 'react-router-dom'

type ServiceCardProps = {
  name: string
  description: string
  price: number
  duration: string
}

function ServiceCard({
  name,
  description,
  price,
  duration,
}: ServiceCardProps) {
  return (
    <article className="service-card">
      <span className="service-number">SALON SERVICE</span>

      <h2>{name}</h2>

      <p className="service-description">{description}</p>

      <div className="service-details">
        <span>₱{price.toLocaleString('en-PH')}</span>
        <span>{duration}</span>
      </div>

      <Link to="/book" className="service-book-link">
        Book This Service →
      </Link>
    </article>
  )
}

export default ServiceCard
