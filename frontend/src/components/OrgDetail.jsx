import { Typography, Card, CardContent, CardActionArea, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useOrg } from '../OrgContext'
import API_BASE from '../api'

function OrgDetail() {
  const { orgId } = useParams()
  const navigate = useNavigate()
  const { setOrg } = useOrg()
  const [org, setLocalOrg] = useState(null)
  const [competitions, setCompetitions] = useState([])
  const [competitors, setCompetitors] = useState([])
  const [openComp, setOpenComp] = useState(false)
  const [compName, setCompName] = useState('')

  useEffect(() => {
    fetch(`${API_BASE}/organizations/${orgId}`)
      .then(res => res.json())
      .then(data => {
        setLocalOrg(data)
        setOrg({ id: data.id, name: data.name, icon: data.icon })
      })
    fetch(`${API_BASE}/competitions/by-org/${orgId}`)
      .then(res => res.json())
      .then(setCompetitions)
    fetch(`${API_BASE}/competitors/by-org/${orgId}`)
      .then(res => res.json())
      .then(setCompetitors)
  }, [orgId, setOrg])

  const handleCreateCompetition = () => {
    fetch(`${API_BASE}/competitions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ org_id: parseInt(orgId), name: compName }),
    })
      .then(res => res.json())
      .then(comp => {
        setCompetitions(prev => [...prev, comp])
        setOpenComp(false)
        setCompName('')
      })
  }

  if (!org) return <Typography >Loading...</Typography>

  return (
    <div>
      <Typography variant="h4" >{org.icon || '🏫'} {org.name}</Typography>

      <Typography variant="h5" sx={{ mt: 3 }}>Competitions</Typography>
      <Button variant="contained" onClick={() => setOpenComp(true)} sx={{ mb: 2 }}>New Competition</Button>
      <Grid container spacing={2}>
        {competitions.map(comp => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={comp.id}>
            <Card>
              <CardActionArea onClick={() => navigate(`/competitions/${comp.id}`)}>
                <CardContent>
                  <Typography variant="h6" >{comp.name}</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h5" sx={{ mt: 3 }}>Competitors</Typography>
      <Button variant="contained" component={Link} to={`/organizations/${orgId}/competitors`} sx={{ mb: 2, mr: 2 }}>Manage Competitors</Button>
      <Button variant="outlined" component={Link} to={`/organizations/${orgId}/leaderboard`} sx={{ mb: 2 }}>Leaderboard</Button>
      <Grid container spacing={2}>
        {competitors.slice(0, 6).map(c => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={c.id}>
            <Card>
              <CardContent>
                <Typography variant="body1">{c.first_name} {c.last_name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {c.birth_year}{c.birth_year && c.gender ? ' · ' : ''}{c.gender ? c.gender.charAt(0).toUpperCase() + c.gender.slice(1) : ''}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {competitors.length > 6 && (
        <Button component={Link} to={`/organizations/${orgId}/competitors`} sx={{ mt: 1 }}>View all {competitors.length} competitors →</Button>
      )}

      <Dialog open={openComp} onClose={() => setOpenComp(false)}>
        <DialogTitle >New Competition</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="Name" fullWidth sx={{ mt: 1 }} value={compName} onChange={e => setCompName(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenComp(false)}>Cancel</Button>
          <Button onClick={handleCreateCompetition} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default OrgDetail
