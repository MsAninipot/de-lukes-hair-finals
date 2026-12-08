
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  addDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import PageBanner from '../components/PageBanner'
import { adminStylistsCollection } from '../firebase/firestore'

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

function AdminStylists() {
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [experience, setExperience] = useState('')

  useEffect(() => {
    async function loadStylists() {
      try {
        const snapshot = await getDocs(adminStylistsCollection)

        const firestoreStylists = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        })) as Stylist[]

        setStylists(firestoreStylists)
      } catch (error) {
        console.error('Error loading stylists:', error)
        alert('Unable to load stylists. Please check your Firestore permissions.')
      } finally {
        setLoading(false)
      }
    }

    loadStylists()
  }, [])

  const resetForm = () => {
    setName('')
    setSpecialty('')
    setExperience('')
    setEditingId(null)
    setShowForm(false)
  }

  const isDuplicateName = (stylistName: string) => {
    const normalizedName = stylistName.trim().toLowerCase()

    return stylists.some(
      (stylist) =>
        stylist.name.trim().toLowerCase() === normalizedName &&
        stylist.id !== editingId
    )
  }

  const handleAddStylist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isDuplicateName(name)) {
      alert('A stylist with this name already exists.')
      return
    }

    const newStylist = {
      name: name.trim(),
      specialty: specialty.trim(),
      experience: experience.trim(),
      active: true,
    }

    try {
      const documentRef = await addDoc(adminStylistsCollection, newStylist)

      setStylists((previous) => [
        ...previous,
        { ...newStylist, id: documentRef.id },
      ])

      resetForm()
    } catch (error) {
      console.error('Error adding stylist:', error)
      alert('Unable to add stylist. Please check your Firestore permissions.')
    }
  }

  const handleEditStylist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (editingId === null) return

    if (isDuplicateName(name)) {
      alert('Another stylist with this name already exists.')
      return
    }

    const updatedData = {
      name: name.trim(),
      specialty: specialty.trim(),
      experience: experience.trim(),
    }

    try {
      await updateDoc(doc(adminStylistsCollection, editingId), updatedData)

      setStylists((previous) =>
        previous.map((stylist) =>
          stylist.id === editingId
            ? { ...stylist, ...updatedData }
            : stylist
        )
      )

      resetForm()
    } catch (error) {
      console.error('Error updating stylist:', error)
      alert('Unable to update stylist. Please check your Firestore permissions.')
    }
  }

  const startEditing = (stylist: Stylist) => {
    setEditingId(stylist.id)
    setName(stylist.name)
    setSpecialty(stylist.specialty)
    setExperience(stylist.experience)
    setShowForm(true)
  }

  const toggleStylistStatus = async (id: string) => {
    const stylist = stylists.find((item) => item.id === id)

    if (!stylist) return

    try {
      await updateDoc(doc(adminStylistsCollection, id), {
        active: !stylist.active,
      })

      setStylists((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, active: !item.active }
            : item
        )
      )
    } catch (error) {
      console.error('Error changing stylist status:', error)
      alert('Unable to change stylist status. Please check your Firestore permissions.')
    }
  }

  return (
    <main className="admin-stylists-page">
      <section className="admin-stylists-section">

        <PageBanner
          title="Manage Stylists"
          subtitle="View and manage the salon's stylist information."
        />

        <div className="admin-page-heading">
          <p className="admin-page-label">ADMINISTRATION</p>

          <button
            type="button"
            className="admin-add-btn"
            onClick={() => {
              if (showForm) {
                resetForm()
              } else {
                resetForm()
                setShowForm(true)
              }
            }}
          >
            {showForm ? 'Close Form' : '+ Add Stylist'}
          </button>
        </div>

        {showForm && (
          <form
            className="admin-service-form"
            onSubmit={
              editingId !== null
                ? handleEditStylist
                : handleAddStylist
            }
          >
            <h2>
              {editingId !== null ? 'Edit Stylist' : 'Add New Stylist'}
            </h2>

            <div className="form-group">
              <label htmlFor="stylistName">Full Name</label>
              <input
                id="stylistName"
                type="text"
                placeholder="Enter stylist's full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stylistSpecialty">Specialty</label>
              <input
                id="stylistSpecialty"
                type="text"
                placeholder="Example: Hair Coloring"
                value={specialty}
                onChange={(event) => setSpecialty(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stylistExperience">Experience</label>
              <input
                id="stylistExperience"
                type="text"
                placeholder="Example: 3 years experience"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                required
              />
            </div>

            <div className="admin-service-form-actions">
              <button type="submit" className="admin-add-btn">
                {editingId !== null ? 'Save Changes' : 'Save Stylist'}
              </button>

              <button
                type="button"
                className="admin-stylist-toggle"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p>Loading stylists...</p>
        ) : (
          <div className="admin-stylists-grid">
            {stylists.length === 0 ? (
              <p>No stylists found. Add a stylist to get started.</p>
            ) : (
              stylists.map((stylist) => (
                <article className="admin-stylist-card" key={stylist.id}>

                  <div className="admin-stylist-avatar">
                    {stylistImages[stylist.name] ? (
                      <img
                        src={stylistImages[stylist.name]}
                        alt={stylist.name}
                      />
                    ) : (
                      stylist.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                    )}
                  </div>

                  <span
                    className={`service-status ${
                      stylist.active ? 'service-active' : 'service-inactive'
                    }`}
                  >
                    {stylist.active ? 'Active' : 'Inactive'}
                  </span>

                  <h2>{stylist.name}</h2>

                  <p className="admin-stylist-specialty">
                    {stylist.specialty}
                  </p>

                  <p className="admin-stylist-experience">
                    {stylist.experience}
                  </p>

                  <div className="admin-service-form-actions">
                    <button
                      type="button"
                      className="admin-add-btn"
                      onClick={() => startEditing(stylist)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-stylist-toggle"
                      onClick={() => toggleStylistStatus(stylist.id)}
                    >
                      {stylist.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>

                </article>
              ))
            )}
          </div>
        )}

      </section>
    </main>
  )
}

export default AdminStylists
