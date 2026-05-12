import { Navigate } from 'react-router-dom'
import { canAccess, getDefaultRoute } from '../utils/roles'
import { useProfile } from '../hooks/useProfile'

export default function ProtectedRoute({ children, roles = [] }) {
  const { session, profile, loading, error } = useProfile()

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>
  if (!session) return <Navigate to="/" />
  if (error) return <Navigate to="/" />
  if (!profile) return <Navigate to="/" />
  if (roles.length > 0 && !canAccess(profile.role, roles)) {
    return <Navigate to={getDefaultRoute(profile.role)} replace />
  }

  return children
}
