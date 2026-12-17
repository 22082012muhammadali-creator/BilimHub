import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function ProtectedRoute({ children, requiredRole, allowedRoles, fallbackTo = '/' }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="container section">
        <p>Yuklanmoqda...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const roles = allowedRoles || (requiredRole ? [requiredRole] : [])
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to={fallbackTo} replace />
  }

  return children
}
