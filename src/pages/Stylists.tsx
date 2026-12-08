
import { useEffect, useState } from 'react'
import { getDocs } from 'firebase/firestore'
import PageBanner from '../components/PageBanner'
import StylistCard from '../components/StylistCard'
import { stylistsCollection } from '../firebase/firestore'

import isabellaImage from '../assets/images/isabella.jpg'
import alexImage from '../assets/images/alex.jpg'
import danielImage from '../assets/images/daniel.jpg'
import sofiaImage from '../assets/images/sofia.jpg'
import ellaImage from '../assets/images/ella.jpg'

type Stylist = {
  id: string
  name: string
  specialty: string
  experience: string
  active: boolean
}

const stylistImages: Record<string, string> = {
  'Isabella Santos': isabellaImage,
  'Alex Morgan': alexImage,
  'Daniel Cruz': danielImage,
  'Sofia Reyes': sofiaImage,
  'Ella Rosa': ellaImage,
}

function Stylists() {
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStylists() {
      try {
        const snapshot = await getDocs(stylistsCollection)

        const firestoreStylists = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Stylist[]

        setStylists(firestoreStylists)
      } catch (error) {
        console.error('Error loading stylists:', error)
      } finally {
        setLoading(false)
      }
    }

    loadStylists()
  }, [])

  const activeStylists = stylists.filter((stylist) => stylist.active)

  return (
    <main>
      <PageBanner
        title="Meet Our Stylists"
        subtitle="Get to know the professionals behind your favorite hairstyles."
      />

      <section className="stylists-section">
        <div className="stylists-grid">
          {loading ? (
            <p>Loading stylists...</p>
          ) : activeStylists.length > 0 ? (
            activeStylists.map((stylist) => (
              <StylistCard
                key={stylist.id}
                name={stylist.name}
                specialty={stylist.specialty}
                initials={stylist.name
                  .split(' ')
                  .map((part) => part[0])
                  .join('')}
                image={stylistImages[stylist.name]}
              />
            ))
          ) : (
            <p className="empty-stylists-message">
              No stylists are currently available.
            </p>
          )}
        </div>
      </section>
    </main>
  )
}

export default Stylists
