import { db } from './config'
import { collection } from 'firebase/firestore'

export const appointmentsCollection = collection(db, 'appointments')
export const servicesCollection = collection(db, 'services')
export const stylistsCollection = collection(db, 'stylists')
export const usersCollection = collection(db, 'users')