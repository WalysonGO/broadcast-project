import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { CircularProgress, Box } from '@mui/material'

export const PrivateRoute = () => {
  const { user, loading } = useAuth()

  if (loading)
    return (
      <Box className="flex items-center justify-center h-screen">
        <CircularProgress />
      </Box>
    )

  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export const PublicRoute = () => {
  const { user, loading } = useAuth()

  if (loading)
    return (
      <Box className="flex items-center justify-center h-screen">
        <CircularProgress />
      </Box>
    )

  return user ? <Navigate to="/connections" replace /> : <Outlet />
}
