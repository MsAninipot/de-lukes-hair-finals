
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { adminAuth, adminDb } from '../firebase/config'

function ProtectedAdminRoute() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(adminAuth, async (user) => {
      if (!user) {
        setIsAdmin(false)
        return
      }

      try {
        const userDoc = await getDoc(doc(adminDb, 'users', user.uid))

        setIsAdmin(
          userDoc.exists() && userDoc.data().role === 'admin'
        )
      } catch (error) {
        console.error('Error checking admin access:', error)
        setIsAdmin(false)
      }
    })

    return () => unsubscribe()
  }, [])

  if (isAdmin === null) {
    return <p>Checking administrator access...</p>
  }

  if (!isAdmin) {
    return <Navigate to="/admin-login" replace />
  }

  return <Outlet />
}

export default ProtectedAdminRoute
