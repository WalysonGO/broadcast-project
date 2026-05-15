import { Box, Toolbar } from '@mui/material'
import { Outlet, useParams } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useConnections } from '../../hooks/useConnections'
import { useAuth } from '../../hooks/useAuth'

export const AppLayout = () => {
  const { user } = useAuth()
  const { connectionId } = useParams()
  const { connections } = useConnections(user?.uid)

  const connectionName = connectionId
    ? connections.find((c) => c.id === connectionId)?.name
    : undefined

  const hasInvalidConnection =
    !!connectionId &&
    connections.length > 0 &&
    !connections.some((c) => c.id === connectionId)

  if (hasInvalidConnection) {
    return <Navigate to="/connections" replace />
  }

  return (
    <Box 
      className="flex min-h-screen" 
      sx={{ 
        bgcolor: 'background.default',
        color: 'text.primary',
      }}
    >
      <Sidebar connectionName={connectionName} />
      <Box 
        component="main" 
        className="flex-1 p-6"
        sx={{ 
          bgcolor: 'background.default',
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}
