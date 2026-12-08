const firebaseConfig = {
 apiKey: "AIzaSyByJ4bkTn-cIPUXD_ZZSPwvp6bQzlKaQ3s",
  authDomain: "de-lukes-hair.firebaseapp.com",
  projectId: "de-lukes-hair",
  storageBucket: "de-lukes-hair.firebasestorage.app",
  messagingSenderId: "391902752926",
  appId: "1:391902752926:web:b28f8421c55b1ea8f14b8f"
}

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Customer Firebase app
const app = initializeApp(firebaseConfig)

// Separate administrator Firebase app
const adminApp = initializeApp(firebaseConfig, 'adminApp')

// Customer connections
export const auth = getAuth(app)
export const db = getFirestore(app)

// Administrator connections
export const adminAuth = getAuth(adminApp)
export const adminDb = getFirestore(adminApp)

export default app
