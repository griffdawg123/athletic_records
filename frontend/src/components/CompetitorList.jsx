import { Typography, List, ListItem, ListItemText, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions } from '@mui/material'
import { useEffect, useState } from 'react'

function CompetitorList() {
  const [competitors, setCompetitors] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ first_name: '', last_name: '', date_of_birth: '' })

  useEffect(() => {
    fetch('http://localhost:8000/competitors')
      .then(res => res.json())
      .then(data => setCompetitors(data))
  }, [])

  const handleSubmit = () => {
    fetch('http://localhost:8000/competitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        first_name: form.first_name,
        last_name: form.last_name,
        date_of_birth: form.date_of_birth || null,
      }),
    })
      .then(res => res.json())
      .then(newComp => {
        setCompetitors(prev => [...prev, newComp])
        setOpen(false)
        setForm({ first_name: '', last_name: '', date_of_birth: '' })
      })
  }

  return (
    <div>
      <Typography variant="h4" sx={{ color: 'black' }}>Competitors</Typography>
      <Button variant="contained" onClick={() => setOpen(true)}>Add Competitor</Button>
      <List>
        {competitors.map(c => (
          <ListItem key={c.id}>
            <ListItemText primary={`${c.first_name} ${c.last_name}`} secondary={c.date_of_birth?.slice(0, 10)} />
          </ListItem>
        ))}
      </List>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle sx={{ color: 'black' }}>Add Competitor</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="First Name"
            fullWidth
            sx={{ mt: 1 }}
            value={form.first_name}
            onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
          />
          <TextField
            label="Last Name"
            fullWidth
            sx={{ mt: 2 }}
            value={form.last_name}
            onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
          />
          <TextField
            label="Date of Birth"
            type="date"
            fullWidth
            sx={{ mt: 2 }}
            slotProps={{ inputLabel: { shrink: true } }}
            value={form.date_of_birth}
            onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default CompetitorList
