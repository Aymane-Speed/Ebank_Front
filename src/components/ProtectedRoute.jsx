import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../state/auth.jsx'

export default function ProtectedRoute({ roles }) {
  const auth = useAuth()
  const loc = useLocation()

  if (!auth.isAuthed) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  if (roles?.length) {
    const ok = roles.some(r => auth.hasRole(r))
    if (!ok) return <Navigate to="/unauthorized" replace />
  }
  return <Outlet />
}
