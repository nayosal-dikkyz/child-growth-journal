'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { AuthUser, AuthState } from '@/types/firebase'

const AuthContext = createContext<AuthState & {
  user: AuthUser | null
  setUser: (user: AuthUser | null) => void
}>({
  user: null,
  loading: true,
  error: null,
  setUser: () => {}
})

interface AuthProviderProps {
  children: ReactNode
}

function transformUser(user: User | null): AuthUser | null {
  if (!user) return null

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        const transformedUser = transformUser(firebaseUser)
        setUser(transformedUser)
        setLoading(false)
        setError(null)
      },
      (err) => {
        console.error('Auth state change error:', err)
        setError(err.message)
        setUser(null)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, error, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}