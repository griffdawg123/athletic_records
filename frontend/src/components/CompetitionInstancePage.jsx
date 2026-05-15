import { Typography, Card, CardContent, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

const AGE_GROUPS = [
  { value: '', label: 'Open (all ages)' },
  { value: '9', label: 'U-9' },
  { value: '10', label: 'U-10' },
  { value: '11', label: 'U-11' },
  { value: '12', label: 'U-12' },
  { value: '13', label: 'U-13' },
  { value: '14', label: 'U-14' },
  { value: '15', label: 'U-15' },
  { value: '16', label: 'U-16' },
  { value: '17', label: 'U-17' },
  { value: '18', label: 'U-18' },
  { value: '19', label: 'U-19' },
  { value: '20', label: 'U-20' },
  { value: '21', label: 'U-21' },
]

function CompetitionInstancePage() {
  const { ciId } = useParams()
  const [instance, setInstance] = useState(null)
  const [events, setEvents] = useState([])
  const [eventConfigs, setEventConfigs] = useState([])
  const [competitors, setCompetitors] = useState([])
  const [openEvent, setOpenEvent] = useState(false)
  const [openResult, setOpenResult] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [rankings, setRankings] = useState({})
  const [form, setForm] = useState({ event_config_id: '', heat: '', year_group: '', gender: '' })
  const [resultForm, setResultForm] = useState({ competitor_id: '', attempt_number: 1, value: '' })

  useEffect(() => {
    fetch(`http://localhost:8000/competition-instances/${ciId}`)
      .then(res => res.json())
      .then(setInstance)
    fetch(`http://localhost:8000/event-instances/by-instance/${ciId}`)
      .then(res => res.json())
      .then(data => {
        setEvents(data)
        data.forEach(ei => {
          fetch(`http://localhost:8000/rankings/${ei.id}`)
            .then(r => r.json())
            .then(r => setRankings(prev => ({ ...prev, [ei.id]: r })))
        })
      })
  }, [ciId])

  useEffect(() => {
    if (!instance) return
    const compId = instance.competition_id
    fetch(`http://localhost:8000/event-configs/by-competition/${compId}`)
      .then(res => res.json())
      .then(setEventConfigs)
    fetch(`http://localhost:8000/competitions/${compId}`)
      .then(res => res.json())
      .then(comp => {
        fetch(`http://localhost:8000/competitors/by-org/${comp.org_id}`)
          .then(r => r.json())
          .then(setCompetitors)
      })
  }, [instance])

  const handleCreateEvent = () => {
    fetch('http://localhost:8000/event-instances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        competition_instance_id: parseInt(ciId),
        event_config_id: parseInt(form.event_config_id),
        heat: form.heat || null,
        year_group: form.year_group || null,
        gender: form.gender || null,
      }),
    })
      .then(res => res.json())
      .then(ei => {
        setEvents(prev => [...prev, ei])
        setOpenEvent(false)
        setForm({ event_config_id: '', heat: '', year_group: '', gender: '' })
      })
  }

  const handleAddResult = () => {
    fetch('http://localhost:8000/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_instance_id: selectedEvent.id,
        competitor_id: parseInt(resultForm.competitor_id),
        attempt_number: parseInt(resultForm.attempt_number),
        value: parseFloat(resultForm.value),
      }),
    })
      .then(res => res.json())
      .then(() => {
        fetch(`http://localhost:8000/rankings/${selectedEvent.id}`)
          .then(r => r.json())
          .then(r => setRankings(prev => ({ ...prev, [selectedEvent.id]: r })))
        setResultForm({ competitor_id: '', attempt_number: 1, value: '' })
      })
  }

  const handleClose = (eiId) => {
    fetch(`http://localhost:8000/event-instances/${eiId}/close`, { method: 'PUT' })
      .then(() => {
        setEvents(prev => prev.map(e => e.id === eiId ? { ...e, is_closed: true } : e))
      })
  }

  const handleDeleteEvent = (eiId) => {
    if (!confirm('Delete this event instance and all its results? This cannot be undone.')) return
    fetch(`http://localhost:8000/event-instances/${eiId}`, { method: 'DELETE' })
      .then(() => setEvents(prev => prev.filter(e => e.id !== eiId)))
  }

  if (!instance) return <Typography >Loading...</Typography>

  const config = selectedEvent
    ? eventConfigs.find(c => c.id === selectedEvent.event_config_id)
    : null

  return (
    <div>
      <Typography variant="h4" >Instance {instance.year}</Typography>
      <Chip label={instance.status} color={instance.status === 'open' ? 'success' : 'default'} sx={{ mb: 2 }} />

      <Button variant="contained" onClick={() => setOpenEvent(true)} sx={{ mb: 2, mr: 1 }}>Add Event</Button>

      <Grid container spacing={2}>
        {events.map(ei => {
          const cfg = eventConfigs.find(c => c.id === ei.event_config_id)
          const rankData = rankings[ei.id] || []
          const best = rankData.length > 0 ? rankData[0] : null
          return (
            <Grid size={{ xs: 12 }} key={ei.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" >
                    {cfg?.name || ei.event_config_id}
                    {ei.heat && ` - Heat ${ei.heat}`}
                    {ei.year_group && ` - U-${ei.year_group}`}
                    {ei.gender && ` - ${ei.gender.charAt(0).toUpperCase() + ei.gender.slice(1)}`}
                    <Chip label={ei.is_closed ? 'Closed' : 'Open'} size="small" sx={{ ml: 1 }} color={ei.is_closed ? 'default' : 'primary'} />
                  </Typography>
                  {!ei.is_closed && (
                    <Button size="small" onClick={() => { setSelectedEvent(ei); setOpenResult(true) }} sx={{ mr: 1 }}>Add Result</Button>
                  )}
                  {!ei.is_closed && (
                    <Button size="small" color="warning" onClick={() => handleClose(ei.id)} sx={{ mr: 1 }}>Close</Button>
                  )}
                  <Button size="small" color="error" onClick={() => handleDeleteEvent(ei.id)}>Delete</Button>

                  {best && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Leader: {best.competitor_name} - {best.score}
                      {cfg?.unit || (cfg?.score_type === 'time' ? 's' : 'm')}
                    </Typography>
                  )}

                  {rankData.length > 0 && (
                    <TableContainer component={Paper} sx={{ mt: 1 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Rank</TableCell>
                            <TableCell>Name</TableCell>
                            <TableCell>Score</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {rankData.map(r => (
                            <TableRow key={r.competitor_id}>
                              <TableCell>{r.rank}</TableCell>
                              <TableCell>{r.competitor_name}</TableCell>
                              <TableCell>{r.score}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      <Dialog open={openEvent} onClose={() => setOpenEvent(false)}>
        <DialogTitle >Add Event</DialogTitle>
        <DialogContent>
          <TextField label="Event" select fullWidth sx={{ mt: 1 }} value={form.event_config_id} onChange={e => setForm(f => ({ ...f, event_config_id: e.target.value }))}>
            {eventConfigs.map(ec => (
              <MenuItem key={ec.id} value={ec.id}>{ec.name} ({ec.score_type})</MenuItem>
            ))}
          </TextField>
          <TextField label="Heat" fullWidth sx={{ mt: 2 }} value={form.heat} onChange={e => setForm(f => ({ ...f, heat: e.target.value }))} />
          <TextField label="Age Group" select fullWidth sx={{ mt: 2 }} value={form.year_group} onChange={e => setForm(f => ({ ...f, year_group: e.target.value }))}>
            {AGE_GROUPS.map(ag => (
              <MenuItem key={ag.value} value={ag.value}>{ag.label}</MenuItem>
            ))}
          </TextField>
          <TextField label="Gender" select fullWidth sx={{ mt: 2 }} value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
            <MenuItem value="">Co-ed</MenuItem>
            <MenuItem value="boys">Boys</MenuItem>
            <MenuItem value="girls">Girls</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEvent(false)}>Cancel</Button>
          <Button onClick={handleCreateEvent} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openResult} onClose={() => setOpenResult(false)}>
        <DialogTitle >Add Result - {config?.name}</DialogTitle>
        <DialogContent>
          <TextField label="Competitor" select fullWidth sx={{ mt: 1 }} value={resultForm.competitor_id} onChange={e => setResultForm(f => ({ ...f, competitor_id: e.target.value }))}>
            {competitors
              .filter(c => {
                if (selectedEvent?.gender && c.gender && c.gender !== selectedEvent.gender) return false
                if (selectedEvent?.year_group && c.birth_year) {
                  const expectedBirthYear = instance.year - parseInt(selectedEvent.year_group)
                  if (c.birth_year !== expectedBirthYear) return false
                }
                return true
              })
              .map(c => (
              <MenuItem key={c.id} value={c.id}>{c.first_name} {c.last_name}</MenuItem>
            ))}
          </TextField>
          <TextField label="Attempt Number" type="number" fullWidth sx={{ mt: 2 }} value={resultForm.attempt_number} onChange={e => setResultForm(f => ({ ...f, attempt_number: e.target.value }))} />
          <TextField label={`Value (${config?.unit || config?.score_type || ''})`} type="number" fullWidth sx={{ mt: 2 }} value={resultForm.value} onChange={e => setResultForm(f => ({ ...f, value: e.target.value }))} />
          {config && (
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
              Max attempts: {config.max_attempts} | Scoring: {config.scoring_method} | Unit: {config?.unit || config?.score_type || 'N/A'}
            </Typography>
          )}
          <Button onClick={handleAddResult} variant="contained" sx={{ mt: 2 }}>Add</Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResult(false)}>Done</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default CompetitionInstancePage
