import { Typography, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination, Snackbar, Alert } from '@mui/material'
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useOrg } from '../OrgContext'
import API_BASE from '../api'

function CompetitorManagement() {
  const { orgId } = useParams()
  const navigate = useNavigate()
  const { setOrg } = useOrg()
  const fileRef = useRef(null)
  const [org, setLocalOrg] = useState(null)
  const [competitors, setCompetitors] = useState([])
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ first_name: '', last_name: '', birth_year: '', gender: '' })
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [uploadMsg, setUploadMsg] = useState(null)

  useEffect(() => {
    fetch(`${API_BASE}/organizations/${orgId}`)
      .then(res => res.json())
      .then(data => {
        setLocalOrg(data)
        setOrg({ id: data.id, name: data.name, icon: data.icon })
      })
    fetch(`${API_BASE}/competitors/by-org/${orgId}`)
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
      fetch(`${API_BASE}/competitors/${editing.id}`, {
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
      fetch(`${API_BASE}/competitors`, {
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
    fetch(`${API_BASE}/competitors/${id}`, { method: 'DELETE' })
      .then(() => setCompetitors(prev => prev.filter(c => c.id !== id)))
  }

  const handleUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    fetch(`${API_BASE}/competitors/upload/${orgId}`, {
      method: 'POST',
      body: formData,
    })
      .then(res => res.ok ? res.json() : Promise.reject('Upload failed'))
      .then(created => {
        setCompetitors(prev => [...prev, ...created])
        setUploadMsg(`Imported ${created.length} competitors.`)
        fileRef.current.value = ''
      })
      .catch(() => {
        setUploadMsg('Upload failed. Make sure the CSV has first_name and last_name columns.')
        fileRef.current.value = ''
      })
  }

  return (
    <div>
      <Typography variant="h4">{org?.name || 'Competitors'} — Management</Typography>
      <Button variant="outlined" onClick={() => navigate(`/organizations/${orgId}`)} sx={{ mb: 2, mr: 1 }}>← Back</Button>
      <Button variant="contained" onClick={handleOpenAdd} sx={{ mb: 2, mr: 1 }}>Add Competitor</Button>
      <Button variant="outlined" component="label" sx={{ mb: 2 }}>Upload CSV
        <input ref={fileRef} type="file" accept=".csv" hidden onChange={handleUpload} />
      </Button>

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

      <Snackbar open={!!uploadMsg} autoHideDuration={4000} onClose={() => setUploadMsg(null)}>
        <Alert severity={uploadMsg?.startsWith('Imported') ? 'success' : 'error'} onClose={() => setUploadMsg(null)}>{uploadMsg}</Alert>
      </Snackbar>
    </div>
  )
}

export default CompetitorManagement
