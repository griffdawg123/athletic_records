import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Container, AppBar, Toolbar, Typography, Button } from '@mui/material'
import Dashboard from './components/Dashboard'
import OrgDetail from './components/OrgDetail'
import CompetitionPage from './components/CompetitionPage'
import CompetitionInstancePage from './components/CompetitionInstancePage'
import CompetitionTypes from './components/CompetitionTypes'

function App() {
  return (
    <BrowserRouter>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, color: 'black' }}>Athletic Records System</Typography>
          <Button color="inherit" component={Link} to="/" sx={{ color: 'black' }}>Dashboard</Button>
          <Button color="inherit" component={Link} to="/competition-types" sx={{ color: 'black' }}>Templates</Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 2 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/organizations/:orgId" element={<OrgDetail />} />
          <Route path="/competitions/:compId" element={<CompetitionPage />} />
          <Route path="/competition-instances/:ciId" element={<CompetitionInstancePage />} />
          <Route path="/competition-types" element={<CompetitionTypes />} />
        </Routes>
      </Container>
    </BrowserRouter>
  )
}

export default App
