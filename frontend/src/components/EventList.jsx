import { Typography, List, ListItem, ListItemText, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem } from '@mui/material'
import { useEffect, useState } from 'react'

function EventList() {
  const [events, setEvents] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', measurement_unit: '' })

  useEffect(() => {
    fetch('http://localhost:8000/events')
      .then(res => res.json())
      .then(data => setEvents(data))
  }, [])

  const handleSubmit = () => {
    fetch('http://localhost:8000/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
      .then(res => res.json())
      .then(newEvent => {
        setEvents(prev => [...prev, newEvent])
        setOpen(false)
        setForm({ name: '', measurement_unit: '' })
      })
  }

  return (
    <div>
      <Typography variant="h4" sx={{ color: 'black' }}>Events</Typography>
      <Button variant="contained" onClick={() => setOpen(true)}>Add Event</Button>
      <List>
        {events.map(e => (
          <ListItem key={e.id}>
            <ListItemText primary={e.name} secondary={e.measurement_unit} />
          </ListItem>
        ))}
      </List>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle sx={{ color: 'black' }}>Add Event</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="Event Name"
            fullWidth
            sx={{ mt: 1 }}
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
          <TextField
            label="Measurement Unit"
            select
            fullWidth
            sx={{ mt: 2 }}
            value={form.measurement_unit}
            onChange={e => setForm(f => ({ ...f, measurement_unit: e.target.value }))}
          >
            <MenuItem value="distance">Distance</MenuItem>
            <MenuItem value="time">Time</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default EventList
