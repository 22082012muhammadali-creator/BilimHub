import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ROLES } from '../constants/models'
import { UNAUTHORIZED_EVENT } from '../api/axios'
import { authApi } from '../services/auth.service'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    authApi
      .getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
        }
      })
      .catch(() => {
        if (active) {
          setUser(null)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  async function login(credentials) {
    const loggedInUser = await authApi.login(credentials)
    setUser(loggedInUser)
    return loggedInUser
  }

  async function register(payload) {
    const newUser = await authApi.register(payload)
    setUser(newUser)
    return newUser
  }

  async function logout() {
    setUser(null)
    await authApi.logout()
  }

  async function updateProfile(payload) {
    const updated = await authApi.updateProfile(payload)
    setUser(updated)
    return updated
  }

  const hasRole = useCallback(
    (roles) => {
      if (!user) return false
      const allowed = Array.isArray(roles) ? roles : [roles]
      return allowed.includes(user.role)
    },
    [user]
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        hasRole,
        isAdmin: hasRole(ROLES.ADMIN),
        isTeacher: hasRole(ROLES.TEACHER),
        isStudent: hasRole(ROLES.STUDENT),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth faqat AuthProvider ichida ishlatilishi kerak')
  }
  return context
}
