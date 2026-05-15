import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Typography,
  Box,
  IconButton,
  Tooltip,
} from '@mui/material'
import HubIcon from '@mui/icons-material/Hub'
import PeopleIcon from '@mui/icons-material/People'
import SendIcon from '@mui/icons-material/Send'
import LogoutIcon from '@mui/icons-material/Logout'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import MenuIcon from '@mui/icons-material/Menu'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import { logoutUser } from '../../services/authService'
import { useThemeMode } from '../../App'
import { useAuth } from '../../hooks/useAuth'

const DRAWER_WIDTH = 240
const DRAWER_WIDTH_MINI = 56

type Props = { connectionName?: string }

export const Sidebar = ({ connectionName }: Props) => {
  const navigate = useNavigate()
  const { connectionId } = useParams()
  const { toggleTheme, mode } = useThemeMode()
  const { user } = useAuth()
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebarCollapsed')
    return saved === 'true'
  })

  const handleLogout = async () => {
    await logoutUser()
    navigate('/login')
  }

  const toggleCollapse = () => {
    setCollapsed(prev => {
      const newValue = !prev
      localStorage.setItem('sidebarCollapsed', String(newValue))
      return newValue
    })
  }

  const drawerWidth = collapsed ? DRAWER_WIDTH_MINI : DRAWER_WIDTH

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        transition: 'width 0.3s',
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          transition: 'width 0.3s',
          overflowX: 'hidden',
        },
      }}
    >
      <Toolbar
        className="flex items-center"
        sx={{ justifyContent: collapsed ? 'center' : 'space-between', px: collapsed ? 0 : 2 }}
      >
        {!collapsed && (
          <Typography variant="h6" className="font-bold tracking-tight">
            Broadcast
          </Typography>
        )}
        <IconButton 
          onClick={toggleCollapse} 
          size="small"
          sx={{ '&:hover': { backgroundColor: 'transparent' } }}
        >
          {collapsed ? <MenuIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Toolbar>

      <Divider />

      <List>
        <Tooltip title="Conexões" placement="right" disableHoverListener={!collapsed}>
          <ListItemButton onClick={() => navigate('/connections')}>
            <ListItemIcon><HubIcon /></ListItemIcon>
            {!collapsed && <ListItemText primary="Conexões" />}
          </ListItemButton>
        </Tooltip>

        {connectionId && (
          <>
            <Tooltip title="Contatos" placement="right" disableHoverListener={!collapsed}>
              <ListItemButton
                onClick={() => navigate(`/connections/${connectionId}/contacts`)}
              >
                <ListItemIcon><PeopleIcon /></ListItemIcon>
                {!collapsed && (
                  <ListItemText primary="Contatos" secondary={connectionName} />
                )}
              </ListItemButton>
            </Tooltip>

            <Tooltip title="Mensagens" placement="right" disableHoverListener={!collapsed}>
              <ListItemButton
                onClick={() => navigate(`/connections/${connectionId}/messages`)}
              >
                <ListItemIcon><SendIcon /></ListItemIcon>
                {!collapsed && (
                  <ListItemText primary="Mensagens" secondary={connectionName} />
                )}
              </ListItemButton>
            </Tooltip>
          </>
        )}
      </List>

      <Box className="mt-auto p-2">
        <Divider />

        {!collapsed && (
          <Typography
            variant="caption"
            color="text.secondary"
            className="block text-center mt-3 mb-1 px-2 break-all"
          >
            {user?.email}
          </Typography>
        )}
        
        <Tooltip title={mode === 'dark' ? 'Modo Claro' : 'Modo Escuro'} placement="right">
          <IconButton 
            onClick={toggleTheme} 
            className="mt-2 w-full"
            sx={{ '&:hover': { backgroundColor: 'transparent' } }}
          >
            {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Tooltip>

        <Tooltip title="Sair" placement="right">
          <IconButton 
            onClick={handleLogout} 
            className="mt-2 w-full"
            sx={{ '&:hover': { backgroundColor: 'transparent' } }}
          >
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Drawer>
  )
}
