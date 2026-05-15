import { useState, useMemo, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { StyledEngineProvider, ThemeProvider, createTheme, PaletteMode } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { PrivateRoute, PublicRoute } from './router'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ConnectionsPage } from './pages/ConnectionsPage'
import { ContactsPage } from './pages/ContactsPage'
import { MessagesPage } from './pages/MessagesPage'
import { AppLayout } from './components/Layout/AppLayout'

export const ThemeContext = createContext({ 
  toggleTheme: () => {},
  mode: 'light' as PaletteMode 
})

export const useThemeMode = () => useContext(ThemeContext)

const App = () => {
  const [mode, setMode] = useState<PaletteMode>(() => {
    const saved = localStorage.getItem('theme')
    return (saved as PaletteMode) || 'light'
  })

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { 
        main: '#1976d2' 
      },
      ...(mode === 'dark' && {
        background: {
          default: '#121212',
          paper: '#1e1e1e',
        },
      }),
    },
    typography: {
      fontFamily: [
        'Inter',
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'sans-serif',
      ].join(','),
    },
  }), [mode])

  const toggleTheme = () => {
    setMode(prev => {
      const newMode = prev === 'light' ? 'dark' : 'light'
      localStorage.setItem('theme', newMode)
      return newMode
    })
  }

  return (
    <ThemeContext.Provider value={{ toggleTheme, mode }}>
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <Routes>
              <Route element={<PublicRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              <Route element={<PrivateRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/connections" element={<ConnectionsPage />} />
                  <Route
                    path="/connections/:connectionId/contacts"
                    element={<ContactsPage />}
                  />
                  <Route
                    path="/connections/:connectionId/messages"
                    element={<MessagesPage />}
                  />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/connections" replace />} />
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </StyledEngineProvider>
    </ThemeContext.Provider>
  )
}

export default App
