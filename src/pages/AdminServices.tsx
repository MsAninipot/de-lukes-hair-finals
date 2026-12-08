
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  addDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import PageBanner from '../components/PageBanner'
import { adminServicesCollection } from '../firebase/firestore'

type Service = {
  id: string
  name: string
  description: string
  price: number
  duration: string
  active: boolean
}

function AdminServices() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('')

  useEffect(() => {
    async function loadServices() {
      try {
        const snapshot = await getDocs(adminServicesCollection)

        setServices(
          snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          })) as Service[]
        )
      } catch (error) {
        console.error('Error loading services:', error)
      } finally {
        setLoading(false)
      }
    }

    loadServices()
  }, [])

  const resetForm = () => {
    setName('')
    setDescription('')
    setPrice('')
    setDuration('')
    setEditingId(null)
    setShowForm(false)
  }

  const isDuplicateName = (serviceName: string) => {
    const normalizedName = serviceName.trim().toLowerCase()

    return services.some(
      (service) =>
        service.name.trim().toLowerCase() === normalizedName &&
        service.id !== editingId
    )
  }

  const handleAddService = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (isDuplicateName(name)) {
      alert('A service with this name already exists.')
      return
    }

    const newService = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      duration: duration.trim(),
      active: true,
    }

    try {
      const documentRef = await addDoc(
        adminServicesCollection,
        newService
      )

      setServices((previousServices) => [
        ...previousServices,
        { ...newService, id: documentRef.id },
      ])

      resetForm()
    } catch (error) {
      console.error('Error adding service:', error)
      alert('Unable to save service. Please try again.')
    }
  }

  const handleEditService = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (editingId === null) return

    if (isDuplicateName(name)) {
      alert('Another service with this name already exists.')
      return
    }

    const updatedService = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      duration: duration.trim(),
    }

    try {
      await updateDoc(
        doc(adminServicesCollection, editingId),
        updatedService
      )

      setServices((previousServices) =>
        previousServices.map((service) =>
          service.id === editingId
            ? { ...service, ...updatedService }
            : service
        )
      )

      resetForm()
    } catch (error) {
      console.error('Error updating service:', error)
      alert('Unable to update service. Please try again.')
    }
  }

  const startEditing = (service: Service) => {
    setEditingId(service.id)
    setName(service.name)
    setDescription(service.description)
    setPrice(String(service.price))
    setDuration(service.duration)
    setShowForm(true)
  }

  const toggleServiceStatus = async (id: string) => {
    const service = services.find((item) => item.id === id)

    if (!service) return

    const updatedStatus = !service.active

    try {
      await updateDoc(doc(adminServicesCollection, id), {
        active: updatedStatus,
      })

      setServices((previousServices) =>
        previousServices.map((item) =>
          item.id === id
            ? { ...item, active: updatedStatus }
            : item
        )
      )
    } catch (error) {
      console.error('Error updating service status:', error)
      alert('Unable to update service status. Please try again.')
    }
  }

  return (
    <main className="admin-services-page">
      <section className="admin-services-section">

        <PageBanner
          title="Manage Services"
          subtitle="View and manage the salon services offered to customers."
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
            {showForm ? 'Close Form' : '+ Add Service'}
          </button>
        </div>

        {showForm && (
          <form
            className="admin-service-form"
            onSubmit={
              editingId !== null
                ? handleEditService
                : handleAddService
            }
          >
            <h2>
              {editingId !== null ? 'Edit Service' : 'Add New Service'}
            </h2>

            <div className="form-group">
              <label htmlFor="serviceName">Service Name</label>
              <input
                id="serviceName"
                type="text"
                placeholder="Enter service name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceDescription">Description</label>
              <textarea
                id="serviceDescription"
                placeholder="Enter service description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="servicePrice">Price (₱)</label>
              <input
                id="servicePrice"
                type="number"
                min="0"
                step="1"
                placeholder="Enter service price"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceDuration">Duration</label>
              <input
                id="serviceDuration"
                type="text"
                placeholder="Example: 1 hour"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                required
              />
            </div>

            <div className="admin-service-form-actions">
              <button type="submit" className="admin-add-btn">
                {editingId !== null ? 'Save Changes' : 'Save Service'}
              </button>

              <button
                type="button"
                className="admin-service-toggle"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="admin-services-grid">
          {loading ? (
            <p>Loading services...</p>
          ) : services.length > 0 ? (
            services.map((service, index) => (
              <article className="admin-service-card" key={service.id}>
                <div className="admin-service-top">
                  <span className="admin-service-id">
                    SERVICE {String(index + 1).padStart(2, '0')}
                  </span>

                  <span
                    className={`service-status ${
                      service.active ? 'service-active' : 'service-inactive'
                    }`}
                  >
                    {service.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <h2>{service.name}</h2>

                <p className="admin-service-description">
                  {service.description}
                </p>

                <div className="admin-service-details">
                  <span>₱{service.price.toLocaleString('en-PH')}</span>
                  <span>{service.duration}</span>
                </div>

                <div className="admin-service-form-actions">
                  <button
                    type="button"
                    className="admin-add-btn"
                    onClick={() => startEditing(service)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="admin-service-toggle"
                    onClick={() => toggleServiceStatus(service.id)}
                  >
                    {service.active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p>No services found.</p>
          )}
        </div>

      </section>
    </main>
  )
}

export default AdminServices
