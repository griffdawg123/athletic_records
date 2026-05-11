import { Typography, Card, CardContent, CardActionArea, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, List, ListItem, ListItemText } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function OrgDetail() {
  const { orgId } = useParams()
  const navigate = useNavigate()
  const [org, setOrg] = useState(null)
  const [competitions, setCompetitions] = useState([])
  const [competitors, setCompetitors] = useState([])
  const [openComp, setOpenComp] = useState(false)
  const [compName, setCompName] = useState('')
  const [openCompetitor, setOpenCompetitor] = useState(false)
  const [compForm, setCompForm] = useState({ first_name: '', last_name: '', date_of_birth: '' })

  useEffect(() => {
    fetch(`http://localhost:8000/organizations/${orgId}`)
      .then(res => res.json())
      .then(setOrg)
    fetch(`http://localhost:8000/competitions/by-org/${orgId}`)
      .then(res => res.json())
      .then(setCompetitions)
    fetch(`http://localhost:8000/competitors/by-org/${orgId}`)
      .then(res => res.json())
      .then(setCompetitors)
  }, [orgId])

  const handleCreateCompetition = () => {
    fetch('http://localhost:8000/competitions', {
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

  const handleAddCompetitor = () => {
    fetch('http://localhost:8000/competitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        org_id: parseInt(orgId),
        first_name: compForm.first_name,
        last_name: compForm.last_name,
        date_of_birth: compForm.date_of_birth || null,
      }),
    })
      .then(res => res.json())
      .then(c => {
        setCompetitors(prev => [...prev, c])
        setOpenCompetitor(false)
        setCompForm({ first_name: '', last_name: '', date_of_birth: '' })
      })
  }

  if (!org) return <Typography sx={{ color: 'black' }}>Loading...</Typography>

  return (
    <div>
      <Typography variant="h4" sx={{ color: 'black' }}>{org.icon || '🏫'} {org.name}</Typography>

      <Typography variant="h5" sx={{ color: 'black', mt: 3 }}>Competitions</Typography>
      <Button variant="contained" onClick={() => setOpenComp(true)} sx={{ mb: 2 }}>New Competition</Button>
      <Grid container spacing={2}>
        {competitions.map(comp => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={comp.id}>
            <Card>
              <CardActionArea onClick={() => navigate(`/competitions/${comp.id}`)}>
                <CardContent>
                  <Typography variant="h6" sx={{ color: 'black' }}>{comp.name}</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h5" sx={{ color: 'black', mt: 3 }}>Competitors</Typography>
      <Button variant="contained" onClick={() => setOpenCompetitor(true)} sx={{ mb: 2 }}>Add Competitor</Button>
      <List>
        {competitors.map(c => (
          <ListItem key={c.id}>
            <ListItemText primary={`${c.first_name} ${c.last_name}`} secondary={c.date_of_birth?.slice(0, 10)} />
          </ListItem>
        ))}
      </List>

      <Dialog open={openComp} onClose={() => setOpenComp(false)}>
        <DialogTitle sx={{ color: 'black' }}>New Competition</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="Name" fullWidth sx={{ mt: 1 }} value={compName} onChange={e => setCompName(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenComp(false)}>Cancel</Button>
          <Button onClick={handleCreateCompetition} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openCompetitor} onClose={() => setOpenCompetitor(false)}>
        <DialogTitle sx={{ color: 'black' }}>Add Competitor</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="First Name" fullWidth sx={{ mt: 1 }} value={compForm.first_name} onChange={e => setCompForm(f => ({ ...f, first_name: e.target.value }))} />
          <TextField label="Last Name" fullWidth sx={{ mt: 2 }} value={compForm.last_name} onChange={e => setCompForm(f => ({ ...f, last_name: e.target.value }))} />
          <TextField label="Date of Birth" type="date" fullWidth sx={{ mt: 2 }} slotProps={{ inputLabel: { shrink: true } }} value={compForm.date_of_birth} onChange={e => setCompForm(f => ({ ...f, date_of_birth: e.target.value }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCompetitor(false)}>Cancel</Button>
          <Button onClick={handleAddCompetitor} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default OrgDetail
