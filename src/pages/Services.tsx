
import { useEffect, useState } from 'react'
import { getDocs } from 'firebase/firestore'
import PageBanner from '../components/PageBanner'
import ServiceCard from '../components/ServiceCard'
import { servicesCollection } from '../firebase/firestore'

type Service = {
  id: string
  name: string
  description: string
  price: number
  duration: string
  active: boolean
}

function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadServices() {
      try {
        const snapshot = await getDocs(servicesCollection)

        const firestoreServices = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Service[]

        setServices(firestoreServices)
      } catch (error) {
        console.error('Error loading services:', error)
      } finally {
        setLoading(false)
      }
    }

    loadServices()
  }, [])

  const activeServices = services.filter((service) => service.active)

  return (
    <main>
      <PageBanner
        title="Our Services"
        subtitle="Discover the right hair care service for you."
      />

      <section className="services-section">
        <div className="services-grid">
          {loading ? (
            <p>Loading services...</p>
          ) : activeServices.length > 0 ? (
            activeServices.map((service) => (
              <ServiceCard
                key={service.id}
                name={service.name}
                description={service.description}
                price={service.price}
                duration={service.duration}
              />
            ))
          ) : (
            <p className="empty-services-message">
              No services are currently available.
            </p>
          )}
        </div>
      </section>
    </main>
  )
}

export default Services
