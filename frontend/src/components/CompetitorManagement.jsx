import { Typography, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useOrg } from '../OrgContext'

function CompetitorManagement() {
  const { orgId } = useParams()
  const navigate = useNavigate()
  const { setOrg } = useOrg()
  const [org, setLocalOrg] = useState(null)
  const [competitors, setCompetitors] = useState([])
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ first_name: '', last_name: '', birth_year: '', gender: '' })
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  useEffect(() => {
    fetch(`http://localhost:8000/organizations/${orgId}`)
      .then(res => res.json())
      .then(data => {
        setLocalOrg(data)
        setOrg({ id: data.id, name: data.name, icon: data.icon })
      })
    fetch(`http://localhost:8000/competitors/by-org/${orgId}`)
      .then(res => res.json())
      .then(setCompetitors)
  }, [orgId, setOrg])

  const filtered = competitors.filter(c => {
    const q = search.toLowerCase()
    return c.first_name.toLowerCase().includes(q) || c.last_name.toLowerCase().includes(q)
  })

  const handleOpenAdd = () => {
    setEditing(null)
    setForm({ first_name: '', last_name: '', birth_year: '', gender: '' })
    setOpen(true)
  }

  const handleOpenEdit = (c) => {
    setEditing(c)
    setForm({
      first_name: c.first_name,
      last_name: c.last_name,
      birth_year: c.birth_year || '',
      gender: c.gender || '',
    })
    setOpen(true)
  }

  const handleSave = () => {
    const body = {
      first_name: form.first_name,
      last_name: form.last_name,
      birth_year: form.birth_year ? parseInt(form.birth_year) : null,
      gender: form.gender || null,
    }

    if (editing) {
      fetch(`http://localhost:8000/competitors/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
        .then(res => res.json())
        .then(updated => {
          setCompetitors(prev => prev.map(c => c.id === updated.id ? updated : c))
          setOpen(false)
        })
    } else {
      fetch('http://localhost:8000/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ org_id: parseInt(orgId), ...body }),
      })
        .then(res => res.json())
        .then(created => {
          setCompetitors(prev => [...prev, created])
          setOpen(false)
        })
    }
  }

  const handleDelete = (id) => {
    if (!confirm('Delete this competitor? This cannot be undone.')) return
    fetch(`http://localhost:8000/competitors/${id}`, { method: 'DELETE' })
      .then(() => setCompetitors(prev => prev.filter(c => c.id !== id)))
  }

  return (
    <div>
      <Typography variant="h4">{org?.name || 'Competitors'} — Management</Typography>
      <Button variant="outlined" onClick={() => navigate(`/organizations/${orgId}`)} sx={{ mb: 2, mr: 1 }}>← Back</Button>
      <Button variant="contained" onClick={handleOpenAdd} sx={{ mb: 2 }}>Add Competitor</Button>

      <TextField
        placeholder="Search competitors..."
        size="small"
        value={search}
        onChange={e => { setSearch(e.target.value); setPage(0) }}
        sx={{ mb: 2, width: 300 }}
      />

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Birth Year</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map(c => (
              <TableRow key={c.id}>
                <TableCell>{c.first_name} {c.last_name}</TableCell>
                <TableCell>{c.birth_year || '-'}</TableCell>
                <TableCell>{c.gender ? c.gender.charAt(0).toUpperCase() + c.gender.slice(1) : '-'}</TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => handleOpenEdit(c)} sx={{ mr: 1 }}>Edit</Button>
                  <Button size="small" color="error" onClick={() => handleDelete(c.id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center">No competitors found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0) }}
        />
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit Competitor' : 'Add Competitor'}</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="First Name" fullWidth sx={{ mt: 1 }} value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} />
          <TextField label="Last Name" fullWidth sx={{ mt: 2 }} value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} />
          <TextField label="Birth Year" type="number" fullWidth sx={{ mt: 2 }} value={form.birth_year} onChange={e => setForm(f => ({ ...f, birth_year: e.target.value }))} />
          <TextField label="Gender" select fullWidth sx={{ mt: 2 }} value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
            <MenuItem value="">Unspecified</MenuItem>
            <MenuItem value="boys">Boy</MenuItem>
            <MenuItem value="girls">Girl</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">{editing ? 'Save' : 'Add'}</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default CompetitorManagement
