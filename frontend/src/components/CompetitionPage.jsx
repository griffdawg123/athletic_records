import { Typography, Card, CardContent, CardActionArea, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API_BASE from '../api'

function CompetitionPage() {
  const { compId } = useParams()
  const navigate = useNavigate()
  const [competition, setCompetition] = useState(undefined)
  const [instances, setInstances] = useState([])
  const [eventConfigs, setEventConfigs] = useState([])
  const [competitionTypes, setCompetitionTypes] = useState([])
  const [openInstance, setOpenInstance] = useState(false)
  const [openSeed, setOpenSeed] = useState(false)
  const [openEvent, setOpenEvent] = useState(false)
  const [year, setYear] = useState(new Date().getFullYear())
  const [seedTypeId, setSeedTypeId] = useState('')
  const [eventForm, setEventForm] = useState({ name: '', score_type: 'time', scoring_method: 'min', max_attempts: 1, sort_order: 0, unit: '' })

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/competitions/${compId}`).then(r => r.json()),
      fetch(`${API_BASE}/competition-instances/by-competition/${compId}`).then(r => r.json()),
      fetch(`${API_BASE}/event-configs/by-competition/${compId}`).then(r => r.json()),
      fetch(`${API_BASE}/competition-types`).then(r => r.json()),
    ]).then(([comp, insts, configs, types]) => {
      setCompetition(comp)
      setInstances(insts)
      setEventConfigs(configs)
      setCompetitionTypes(types)
    })
  }, [compId])

  const handleCreateInstance = () => {
    fetch(`${API_BASE}/competition-instances`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ competition_id: parseInt(compId), year }),
    })
      .then(res => res.json())
      .then(inst => {
        setInstances(prev => [...prev, inst])
        setOpenInstance(false)
      })
  }

  const handleSeed = () => {
    fetch(`${API_BASE}/competitions/${compId}/seed-events?competition_type_id=${parseInt(seedTypeId)}`, {
      method: 'POST',
    })
      .then(() => fetch(`${API_BASE}/event-configs/by-competition/${compId}`))
      .then(res => res.json())
      .then(configs => {
        setEventConfigs(configs)
        setOpenSeed(false)
        setSeedTypeId('')
      })
  }

  const handleAddEvent = () => {
    fetch(`${API_BASE}/event-configs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ competition_id: parseInt(compId), ...eventForm, sort_order: parseInt(eventForm.sort_order) }),
    })
      .then(res => res.json())
      .then(ec => {
        setEventConfigs(prev => [...prev, ec])
        setOpenEvent(false)
        setEventForm({ name: '', score_type: 'time', scoring_method: 'min', max_attempts: 1, sort_order: 0, unit: '' })
      })
  }

  const handleDeleteEventConfig = (ecId) => {
    if (!confirm('Delete this event config? This will remove it from all instances.')) return
    fetch(`${API_BASE}/event-configs/${ecId}`, { method: 'DELETE' })
      .then(() => setEventConfigs(prev => prev.filter(ec => ec.id !== ecId)))
  }

  const handleDeleteInstance = (instId) => {
    if (!confirm('Delete this competition instance and all its events? This cannot be undone.')) return
    fetch(`${API_BASE}/competition-instances/${instId}`, { method: 'DELETE' })
      .then(() => setInstances(prev => prev.filter(i => i.id !== instId)))
  }

  const handleReset = () => {
    if (!confirm('Delete ALL event configs, instances, events, and results for this competition? This cannot be undone.')) return
    if (!confirm('Are you sure? All event data will be permanently lost.')) return
    fetch(`${API_BASE}/reset`, { method: 'DELETE' })
      .then(() => {
        setEventConfigs([])
        setInstances([])
      })
  }

  if (competition === undefined) return <CircularProgress />

  return (
    <div>
      <Typography variant="h4" >{competition?.name || 'Competition'}</Typography>

      <Typography variant="h5" sx={{ mt: 3 }}>Events</Typography>
      <Button variant="contained" onClick={() => setOpenSeed(true)} sx={{ mb: 2, mr: 1 }}>Seed from Template</Button>
      <Button variant="outlined" onClick={() => setOpenEvent(true)} sx={{ mb: 2 }}>Add Custom Event</Button>
      {eventConfigs.length > 0 ? (
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Score Type</TableCell>
                <TableCell>Unit</TableCell>
                <TableCell>Scoring</TableCell>
                <TableCell>Max Attempts</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {eventConfigs.map(ec => (
                <TableRow key={ec.id}>
                  <TableCell>{ec.sort_order}</TableCell>
                  <TableCell>{ec.name}</TableCell>
                  <TableCell>{ec.score_type}</TableCell>
                  <TableCell>{ec.unit || '-'}</TableCell>
                  <TableCell>{ec.scoring_method}</TableCell>
                  <TableCell>{ec.max_attempts}</TableCell>
                  <TableCell align="right">
                    <Button size="small" color="error" onClick={() => handleDeleteEventConfig(ec.id)}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography sx={{ mb: 2, color: 'text.secondary' }}>No events configured yet. Seed from a template or add custom events.</Typography>
      )}

      <Typography variant="h5" >Instances</Typography>
      <Button variant="contained" onClick={() => setOpenInstance(true)} sx={{ mb: 2, mr: 1 }}>New Instance</Button>
      <Button variant="outlined" color="error" onClick={handleReset} sx={{ mb: 2 }}>Reset All Event Data</Button>
      <Grid container spacing={2}>
        {instances.map(inst => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={inst.id}>
            <Card>
              <CardActionArea onClick={() => navigate(`/competition-instances/${inst.id}`)}>
                <CardContent>
                  <Typography variant="h6" >{competition?.name} - {inst.year}</Typography>
                  <Chip label={inst.status} size="small" color={inst.status === 'open' ? 'success' : 'default'} />
                  <Button size="small" color="error" onClick={e => { e.stopPropagation(); handleDeleteInstance(inst.id) }} sx={{ ml: 1 }}>Delete</Button>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openInstance} onClose={() => setOpenInstance(false)}>
        <DialogTitle >New Instance</DialogTitle>
        <DialogContent>
          <TextField label="Year" type="number" fullWidth sx={{ mt: 1 }} value={year} onChange={e => setYear(parseInt(e.target.value))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInstance(false)}>Cancel</Button>
          <Button onClick={handleCreateInstance} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openSeed} onClose={() => setOpenSeed(false)}>
        <DialogTitle >Seed Events from Template</DialogTitle>
        <DialogContent>
          <TextField label="Competition Type" select fullWidth sx={{ mt: 1 }} value={seedTypeId} onChange={e => setSeedTypeId(e.target.value)}>
            {competitionTypes.map(ct => (
              <MenuItem key={ct.id} value={ct.id}>{ct.name}</MenuItem>
            ))}
          </TextField>
          <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
            This will copy all event templates from the selected competition type into this competition's event list.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSeed(false)}>Cancel</Button>
          <Button onClick={handleSeed} variant="contained">Seed</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEvent} onClose={() => setOpenEvent(false)}>
        <DialogTitle >Add Custom Event</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="Event Name" fullWidth sx={{ mt: 1 }} value={eventForm.name} onChange={e => setEventForm(f => ({ ...f, name: e.target.value }))} />
          <TextField label="Score Type" select fullWidth sx={{ mt: 2 }} value={eventForm.score_type} onChange={e => setEventForm(f => ({ ...f, score_type: e.target.value }))}>
            <MenuItem value="time">Time</MenuItem>
            <MenuItem value="distance">Distance</MenuItem>
          </TextField>
          <TextField label="Scoring Method" select fullWidth sx={{ mt: 2 }} value={eventForm.scoring_method} onChange={e => setEventForm(f => ({ ...f, scoring_method: e.target.value }))}>
            <MenuItem value="min">Min (best time)</MenuItem>
            <MenuItem value="max">Max (best distance)</MenuItem>
            <MenuItem value="sum">Sum</MenuItem>
            <MenuItem value="average">Average</MenuItem>
          </TextField>
          <TextField label="Unit" select fullWidth sx={{ mt: 2 }} value={eventForm.unit} onChange={e => setEventForm(f => ({ ...f, unit: e.target.value }))}>
            <MenuItem value="">Auto</MenuItem>
            <MenuItem value="s">Seconds (s)</MenuItem>
            <MenuItem value="min">Minutes (min)</MenuItem>
            <MenuItem value="m">Meters (m)</MenuItem>
            <MenuItem value="cm">Centimeters (cm)</MenuItem>
          </TextField>
          <TextField label="Max Attempts" type="number" fullWidth sx={{ mt: 2 }} value={eventForm.max_attempts} onChange={e => setEventForm(f => ({ ...f, max_attempts: parseInt(e.target.value) }))} />
          <TextField label="Sort Order" type="number" fullWidth sx={{ mt: 2 }} value={eventForm.sort_order} onChange={e => setEventForm(f => ({ ...f, sort_order: e.target.value }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEvent(false)}>Cancel</Button>
          <Button onClick={handleAddEvent} variant="contained">Add</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default CompetitionPage
