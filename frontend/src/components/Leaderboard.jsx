import { Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, MenuItem, TextField, Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useOrg } from '../OrgContext'
import API_BASE from '../api'

const AGE_GROUPS = [
  { value: '_placeholder', label: 'Select age group...', disabled: true },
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

const GENDERS = [
  { value: '_placeholder', label: 'Select gender...', disabled: true },
  { value: 'boys', label: 'Boys' },
  { value: 'girls', label: 'Girls' },
]

function Leaderboard() {
  const { orgId } = useParams()
  const { setOrg } = useOrg()
  const [org, setLocalOrg] = useState(null)
  const [eventNames, setEventNames] = useState([])
  const [selectedEvent, setSelectedEvent] = useState('')
  const [yearGroup, setYearGroup] = useState('_placeholder')
  const [gender, setGender] = useState('_placeholder')
  const [leaderboard, setLeaderboard] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE}/organizations/${orgId}`)
      .then(res => res.json())
      .then(data => {
        setLocalOrg(data)
        setOrg({ id: data.id, name: data.name, icon: data.icon })
      })
    fetch(`${API_BASE}/event-configs/names/by-org/${orgId}`)
      .then(res => res.json())
      .then(setEventNames)
  }, [orgId, setOrg])

  useEffect(() => {
    if (!selectedEvent || !yearGroup || !gender || yearGroup === '_placeholder' || gender === '_placeholder') {
      setLeaderboard([])
      return
    }
    setLoaded(false)
    const params = new URLSearchParams({ event_name: selectedEvent, year_group: yearGroup, gender })
    fetch(`${API_BASE}/leaderboard/${orgId}?${params}`)
      .then(res => res.json())
      .then(data => {
        setLeaderboard(data)
        setLoaded(true)
      })
  }, [orgId, selectedEvent, yearGroup, gender])

  return (
    <div>
      <Typography variant="h4" sx={{ mb: 2 }}>{org?.icon || ''} {org?.name || 'Loading...'} — Leaderboard</Typography>

      <Grid container spacing={2} sx={{ mb: 3 }} alignItems="center">
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField select label="Event" fullWidth value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)} disabled={eventNames.length === 0}>
            <MenuItem value="" disabled>Select event...</MenuItem>
            {eventNames.map(name => (
              <MenuItem key={name} value={name}>{name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField select label="Age Group" fullWidth value={yearGroup} onChange={e => setYearGroup(e.target.value)}>
            {AGE_GROUPS.map(g => (
              <MenuItem key={g.value} value={g.value} disabled={g.disabled}>{g.label}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField select label="Gender" fullWidth value={gender} onChange={e => setGender(e.target.value)}>
            {GENDERS.map(g => (
              <MenuItem key={g.value} value={g.value} disabled={g.disabled}>{g.label}</MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>

      {leaderboard.length > 0 ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Rank</TableCell>
                <TableCell>Competitor</TableCell>
                <TableCell>Year</TableCell>
                <TableCell align="right">Score</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaderboard.map(row => (
                <TableRow key={`${row.competitor_id}-${row.year}`}>
                  <TableCell>{row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`}</TableCell>
                  <TableCell>{row.competitor_name}</TableCell>
                  <TableCell>{row.year}</TableCell>
                  <TableCell align="right">{row.score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        selectedEvent && loaded && <Typography color="text.secondary">No results found for this event.</Typography>
      )}
    </div>
  )
}

export default Leaderboard
