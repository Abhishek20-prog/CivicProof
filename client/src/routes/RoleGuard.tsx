import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'
import type { UserRole } from '../stores/auth'

interface RoleGuardProps {
  roles: UserRole[]
  children?: React.ReactNode
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ roles, children }) => {
  const user = useAuthStore((state) => state.user)
  const isLoading = useAuthStore((state) => state.isLoading)

  if (isLoading) {
    return null
  }

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}

export default RoleGuard
