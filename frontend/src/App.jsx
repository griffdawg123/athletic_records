import { useMemo, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Container, AppBar, Toolbar, Typography, Button, IconButton, ThemeProvider, createTheme, CssBaseline, Chip } from '@mui/material'
import Dashboard from './components/Dashboard'
import OrgDetail from './components/OrgDetail'
import CompetitionPage from './components/CompetitionPage'
import CompetitionInstancePage from './components/CompetitionInstancePage'
import CompetitionTypes from './components/CompetitionTypes'
import CompetitorManagement from './components/CompetitorManagement'
import Leaderboard from './components/Leaderboard'
import { OrgProvider, useOrg } from './OrgContext'

function NavBar({ mode, toggleMode }) {
  const { org } = useOrg()

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component={Link} to="/" sx={{ textDecoration: 'none', color: 'inherit', mr: 3 }}>
          Athletic Records
        </Typography>
        {org && (
          <Chip
            label={org.icon ? `${org.icon} ${org.name}` : org.name}
            component={Link}
            to={`/organizations/${org.id}`}
            clickable
            color="default"
            sx={{ fontWeight: 'bold', mr: 2 }}
          />
        )}
        <Button color="inherit" component={Link} to="/" sx={{ ml: 'auto' }}>Dashboard</Button>
        {org && <Button color="inherit" component={Link} to={`/organizations/${org.id}/leaderboard`}>Leaderboard</Button>}
        <Button color="inherit" component={Link} to="/competition-types">Templates</Button>
        <IconButton onClick={toggleMode} color="inherit" sx={{ ml: 1 }}>
          {mode === 'dark' ? '☀️' : '🌙'}
        </IconButton>
      </Toolbar>
    </AppBar>
  )
}

function App() {
  const [mode, setMode] = useState(() => localStorage.getItem('theme-mode') || 'light')

  useEffect(() => localStorage.setItem('theme-mode', mode), [mode])

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            text: { primary: '#1a1a1a', secondary: '#6b7280' },
          }
        : {
            text: { primary: '#f1f5f9', secondary: '#94a3b8' },
          }),
    },
  }), [mode])

  const toggleMode = () => setMode(m => m === 'light' ? 'dark' : 'light')

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <OrgProvider>
      <BrowserRouter>
        <NavBar mode={mode} toggleMode={toggleMode} />
      <Container sx={{ mt: 2 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/organizations/:orgId" element={<OrgDetail />} />
          <Route path="/organizations/:orgId/leaderboard" element={<Leaderboard />} />
          <Route path="/organizations/:orgId/competitors" element={<CompetitorManagement />} />
          <Route path="/competitions/:compId" element={<CompetitionPage />} />
          <Route path="/competition-instances/:ciId" element={<CompetitionInstancePage />} />
          <Route path="/competition-types" element={<CompetitionTypes />} />
        </Routes>
      </Container>
    </BrowserRouter>
    </OrgProvider>
    </ThemeProvider>
  )
}

export default App
