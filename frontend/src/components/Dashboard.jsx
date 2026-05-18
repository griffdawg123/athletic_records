import { Typography, Card, CardContent, CardActionArea, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions } from '@mui/material'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOrg } from '../OrgContext'
import API_BASE from '../api'

function Dashboard() {
  const [orgs, setOrgs] = useState([])
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const { setOrg } = useOrg()

  useEffect(() => {
    setOrg(null)
    fetch(`${API_BASE}/organizations`)
      .then(res => res.json())
      .then(setOrgs)
  }, [])

  const handleCreateOrg = () => {
    fetch(`${API_BASE}/organizations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
      .then(res => res.json())
      .then(org => {
        setOrgs(prev => [...prev, org])
        setOpen(false)
        setName('')
      })
  }

  return (
    <div>
      <Typography variant="h4" >My Organisations</Typography>
      <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>New Organisation</Button>
      <Grid container spacing={2}>
        {orgs.map(org => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={org.id}>
            <Card>
              <CardActionArea onClick={() => navigate(`/organizations/${org.id}`)}>
                <CardContent>
                  <Typography variant="h6" >{org.icon || '🏫'} {org.name}</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle >New Organisation</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="Name" fullWidth sx={{ mt: 1 }} value={name} onChange={e => setName(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateOrg} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Dashboard
