import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'

export const AuthenticationGuard: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated())
  const isLoading = useAuthStore((state) => state.isLoading)

  if (isLoading) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default AuthenticationGuard
