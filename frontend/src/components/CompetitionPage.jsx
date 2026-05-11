import { Typography, Card, CardContent, CardActionArea, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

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
  const [eventForm, setEventForm] = useState({ name: '', score_type: 'time', scoring_method: 'min', max_attempts: 1, sort_order: 0 })

  useEffect(() => {
    Promise.all([
      fetch(`http://localhost:8000/competitions/${compId}`).then(r => r.json()),
      fetch(`http://localhost:8000/competition-instances/by-competition/${compId}`).then(r => r.json()),
      fetch(`http://localhost:8000/event-configs/by-competition/${compId}`).then(r => r.json()),
      fetch('http://localhost:8000/competition-types').then(r => r.json()),
    ]).then(([comp, insts, configs, types]) => {
      setCompetition(comp)
      setInstances(insts)
      setEventConfigs(configs)
      setCompetitionTypes(types)
    })
  }, [compId])

  const handleCreateInstance = () => {
    fetch('http://localhost:8000/competition-instances', {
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
    fetch(`http://localhost:8000/competitions/${compId}/seed-events?competition_type_id=${parseInt(seedTypeId)}`, {
      method: 'POST',
    })
      .then(res => res.json())
      .then(configs => {
        setEventConfigs(configs)
        setOpenSeed(false)
        setSeedTypeId('')
      })
  }

  const handleAddEvent = () => {
    fetch('http://localhost:8000/event-configs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ competition_id: parseInt(compId), ...eventForm, sort_order: parseInt(eventForm.sort_order) }),
    })
      .then(res => res.json())
      .then(ec => {
        setEventConfigs(prev => [...prev, ec])
        setOpenEvent(false)
        setEventForm({ name: '', score_type: 'time', scoring_method: 'min', max_attempts: 1, sort_order: 0 })
      })
  }

  if (competition === undefined) return <CircularProgress />

  return (
    <div>
      <Typography variant="h4" sx={{ color: 'black' }}>{competition?.name || 'Competition'}</Typography>

      <Typography variant="h5" sx={{ color: 'black', mt: 3 }}>Events</Typography>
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
                <TableCell>Scoring</TableCell>
                <TableCell>Max Attempts</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {eventConfigs.map(ec => (
                <TableRow key={ec.id}>
                  <TableCell>{ec.sort_order}</TableCell>
                  <TableCell>{ec.name}</TableCell>
                  <TableCell>{ec.score_type}</TableCell>
                  <TableCell>{ec.scoring_method}</TableCell>
                  <TableCell>{ec.max_attempts}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography sx={{ mb: 2, color: 'text.secondary' }}>No events configured yet. Seed from a template or add custom events.</Typography>
      )}

      <Typography variant="h5" sx={{ color: 'black' }}>Instances</Typography>
      <Button variant="contained" onClick={() => setOpenInstance(true)} sx={{ mb: 2 }}>New Instance</Button>
      <Grid container spacing={2}>
        {instances.map(inst => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={inst.id}>
            <Card>
              <CardActionArea onClick={() => navigate(`/competition-instances/${inst.id}`)}>
                <CardContent>
                  <Typography variant="h6" sx={{ color: 'black' }}>{competition?.name} - {inst.year}</Typography>
                  <Chip label={inst.status} size="small" color={inst.status === 'open' ? 'success' : 'default'} />
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openInstance} onClose={() => setOpenInstance(false)}>
        <DialogTitle sx={{ color: 'black' }}>New Instance</DialogTitle>
        <DialogContent>
          <TextField label="Year" type="number" fullWidth sx={{ mt: 1 }} value={year} onChange={e => setYear(parseInt(e.target.value))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInstance(false)}>Cancel</Button>
          <Button onClick={handleCreateInstance} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openSeed} onClose={() => setOpenSeed(false)}>
        <DialogTitle sx={{ color: 'black' }}>Seed Events from Template</DialogTitle>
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
        <DialogTitle sx={{ color: 'black' }}>Add Custom Event</DialogTitle>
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
