
import { useState } from 'react'

import haircut1 from '../assets/images/gallery/haircut-1.jpg'
import haircut2 from '../assets/images/gallery/haircut-2.jpg'
import haircut3 from '../assets/images/gallery/haircut-3.jpg'

import color1 from '../assets/images/gallery/color-1.jpg'
import color2 from '../assets/images/gallery/color-2.jpg'
import color3 from '../assets/images/gallery/color-3.jpg'

import style1 from '../assets/images/gallery/style-1.jpg'
import style2 from '../assets/images/gallery/style-2.jpg'
import style3 from '../assets/images/gallery/style-3.jpg'

import treatment1 from '../assets/images/gallery/treatment-1.jpg'
import treatment2 from '../assets/images/gallery/treatment-2.jpg'
import treatment3 from '../assets/images/gallery/treatment-3.jpg'

type GalleryCategory = 'All' | 'Haircuts' | 'Hair Color' | 'Hair Styling' | 'Hair Treatments'

type GalleryItem = {
  id: number
  title: string
  category: Exclude<GalleryCategory, 'All'>
  image: string
}

const galleryItems: GalleryItem[] = [
  { id: 1, title: 'Long Layered Haircut', category: 'Haircuts', image: haircut1 },
  { id: 2, title: 'Classic Bob Haircut', category: 'Haircuts', image: haircut2 },
  { id: 3, title: 'Butterfly Haircut', category: 'Haircuts', image: haircut3 },

  { id: 4, title: 'Brown Balayage', category: 'Hair Color', image: color1 },
  { id: 5, title: 'Ash Brown Hair', category: 'Hair Color', image: color2 },
  { id: 6, title: 'Chocolate Brown Hair', category: 'Hair Color', image: color3 },

  { id: 7, title: 'Soft Curls', category: 'Hair Styling', image: style1 },
  { id: 8, title: 'Elegant Updo', category: 'Hair Styling', image: style2 },
  { id: 9, title: 'Salon Blowout', category: 'Hair Styling', image: style3 },

  { id: 10, title: 'Smooth Silky Hair', category: 'Hair Treatments', image: treatment1 },
  { id: 11, title: 'Healthy Shiny Hair', category: 'Hair Treatments', image: treatment2 },
  { id: 12, title: 'Frizz-Free Hair', category: 'Hair Treatments', image: treatment3 },
]

const categories: GalleryCategory[] = [
  'All',
  'Haircuts',
  'Hair Color',
  'Hair Styling',
  'Hair Treatments',
]

function Gallery() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All')

  const filteredItems =
    activeCategory === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeCategory)

  return (
    <main className="gallery-page">
      <section className="gallery-banner">
        <div className="gallery-banner-content">
          <span className="gallery-eyebrow">OUR STYLE COLLECTION</span>
          <h1>Hair Inspiration Gallery</h1>
          <p>
            Discover your next look. Explore hairstyles, colors, and treatments
            that inspire your beauty journey.
          </p>
        </div>
      </section>

      <section className="gallery-section">
        <div className="gallery-heading">
          <span className="gallery-eyebrow">FIND YOUR NEXT LOOK</span>
          <h2>Explore Our Gallery</h2>
          <p>
            Browse our collection and find a style that matches your personality.
          </p>
        </div>

        <div className="gallery-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`gallery-filter ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="gallery-grid">
          {filteredItems.map((item) => (
            <article className="gallery-card" key={item.id}>
              <div className="gallery-image-wrapper">
                <img src={item.image} alt={item.title} loading="lazy" />
              </div>

              <div className="gallery-card-info">
                <span>{item.category}</span>
                <h3>{item.title}</h3>
              </div>
            </article>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <p className="gallery-empty">No photos available in this category.</p>
        )}

        <div className="gallery-booking">
          <h2>Found Your Inspiration?</h2>
          <p>Let our team help you achieve your desired look.</p>
          <a href="/book" className="gallery-book-button">
            Book an Appointment
          </a>
        </div>
      </section>
    </main>
  )
}

export default Gallery
