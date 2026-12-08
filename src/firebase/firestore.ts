
import { collection } from 'firebase/firestore'
import { db, adminDb } from './config'

// Customer collections
export const appointmentsCollection = collection(db, 'appointments')
export const servicesCollection = collection(db, 'services')
export const stylistsCollection = collection(db, 'stylists')
export const usersCollection = collection(db, 'users')
export const consultationsCollection = collection(db, 'consultations')
export const reviewsCollection = collection(db, 'reviews')

// Admin collections
export const adminAppointmentsCollection = collection(adminDb, 'appointments')
export const adminServicesCollection = collection(adminDb, 'services')
export const adminStylistsCollection = collection(adminDb, 'stylists')
export const adminUsersCollection = collection(adminDb, 'users')
export const adminConsultationsCollection = collection(adminDb, 'consultations')
export const adminReviewsCollection = collection(adminDb, 'reviews')
