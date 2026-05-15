import { Typography, Card, CardContent, Grid, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material'
import { useEffect, useState } from 'react'
import { useOrg } from '../OrgContext'

function CompetitionTypes() {
  const { setOrg } = useOrg()
  const [types, setTypes] = useState([])
  const [templates, setTemplates] = useState([])
  const [openType, setOpenType] = useState(false)
  const [openTemplate, setOpenTemplate] = useState(false)
  const [typeName, setTypeName] = useState('')
  const [selectedType, setSelectedType] = useState(null)
  const [templateForm, setTemplateForm] = useState({ competition_type_id: '', name: '', score_type: 'time', scoring_method: 'min', max_attempts: 1, unit: '' })

  useEffect(() => {
    setOrg(null)
    fetch('http://localhost:8000/competition-types')
      .then(res => res.json())
      .then(setTypes)
    fetch('http://localhost:8000/event-templates')
      .then(res => res.json())
      .then(setTemplates)
  }, [])

  const handleCreateType = () => {
    fetch('http://localhost:8000/competition-types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: typeName }),
    })
      .then(res => res.json())
      .then(t => {
        setTypes(prev => [...prev, t])
        setOpenType(false)
        setTypeName('')
      })
  }

  const handleCreateTemplate = () => {
    fetch('http://localhost:8000/event-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(templateForm),
    })
      .then(res => res.json())
      .then(t => {
        setTemplates(prev => [...prev, t])
        setOpenTemplate(false)
        setTemplateForm({ competition_type_id: '', name: '', score_type: 'time', scoring_method: 'min', max_attempts: 1, unit: '' })
      })
  }

  const filteredTemplates = selectedType
    ? templates.filter(t => t.competition_type_id === selectedType.id)
    : templates

  return (
    <div>
      <Typography variant="h4" >Competition Types</Typography>
      <Button variant="contained" onClick={() => setOpenType(true)} sx={{ mb: 2, mr: 1 }}>New Type</Button>
      <Button variant="outlined" onClick={() => setOpenTemplate(true)} sx={{ mb: 2 }}>New Event Template</Button>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {types.map(t => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={t.id}>
            <Card
              sx={selectedType?.id === t.id ? { border: 2, borderColor: 'primary.main' } : {}}
              onClick={() => setSelectedType(selectedType?.id === t.id ? null : t)}
            >
              <CardContent>
                <Typography variant="h6" >{t.name}</Typography>
                <Typography variant="body2" color="text.secondary">{templates.filter(x => x.competition_type_id === t.id).length} events</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {selectedType && (
        <>
          <Typography variant="h5" >Event Templates for {selectedType.name}</Typography>
          {filteredTemplates.length > 0 ? (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                <TableCell>Score Type</TableCell>
                <TableCell>Unit</TableCell>
                <TableCell>Scoring</TableCell>
                <TableCell>Max Attempts</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTemplates.map(et => (
                    <TableRow key={et.id}>
                      <TableCell>{et.name}</TableCell>
                      <TableCell>{et.score_type}</TableCell>
                      <TableCell>{et.unit || '-'}</TableCell>
                      <TableCell>{et.scoring_method}</TableCell>
                      <TableCell>{et.max_attempts}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography color="text.secondary">No templates for this type yet.</Typography>
          )}
        </>
      )}

      <Dialog open={openType} onClose={() => setOpenType(false)}>
        <DialogTitle >New Competition Type</DialogTitle>
        <DialogContent>
          <TextField autoFocus label="Name" fullWidth sx={{ mt: 1 }} value={typeName} onChange={e => setTypeName(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenType(false)}>Cancel</Button>
          <Button onClick={handleCreateType} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openTemplate} onClose={() => setOpenTemplate(false)}>
        <DialogTitle >New Event Template</DialogTitle>
        <DialogContent>
          <TextField label="Competition Type" select fullWidth sx={{ mt: 1 }} value={templateForm.competition_type_id} onChange={e => setTemplateForm(f => ({ ...f, competition_type_id: parseInt(e.target.value) }))}>
            {types.map(t => (
              <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
            ))}
          </TextField>
          <TextField label="Event Name" fullWidth sx={{ mt: 2 }} value={templateForm.name} onChange={e => setTemplateForm(f => ({ ...f, name: e.target.value }))} />
          <TextField label="Score Type" select fullWidth sx={{ mt: 2 }} value={templateForm.score_type} onChange={e => setTemplateForm(f => ({ ...f, score_type: e.target.value }))}>
            <MenuItem value="time">Time</MenuItem>
            <MenuItem value="distance">Distance</MenuItem>
          </TextField>
          <TextField label="Scoring Method" select fullWidth sx={{ mt: 2 }} value={templateForm.scoring_method} onChange={e => setTemplateForm(f => ({ ...f, scoring_method: e.target.value }))}>
            <MenuItem value="min">Min (best time)</MenuItem>
            <MenuItem value="max">Max (best distance)</MenuItem>
            <MenuItem value="sum">Sum</MenuItem>
            <MenuItem value="average">Average</MenuItem>
          </TextField>
          <TextField label="Unit" select fullWidth sx={{ mt: 2 }} value={templateForm.unit} onChange={e => setTemplateForm(f => ({ ...f, unit: e.target.value }))}>
            <MenuItem value="">Auto</MenuItem>
            <MenuItem value="s">Seconds (s)</MenuItem>
            <MenuItem value="min">Minutes (min)</MenuItem>
            <MenuItem value="m">Meters (m)</MenuItem>
            <MenuItem value="cm">Centimeters (cm)</MenuItem>
          </TextField>
          <TextField label="Max Attempts" type="number" fullWidth sx={{ mt: 2 }} value={templateForm.max_attempts} onChange={e => setTemplateForm(f => ({ ...f, max_attempts: parseInt(e.target.value) }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTemplate(false)}>Cancel</Button>
          <Button onClick={handleCreateTemplate} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default CompetitionTypes
