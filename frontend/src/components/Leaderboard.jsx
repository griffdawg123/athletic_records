import { Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, MenuItem, TextField, Button, Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { useOrg } from '../OrgContext'

function Leaderboard() {
  const { org: contextOrg, setOrg } = useOrg()
  const [orgs, setOrgs] = useState([])
  const [selectedOrgId, setSelectedOrgId] = useState(contextOrg?.id ?? '')
  const [eventNames, setEventNames] = useState([])
  const [selectedEvent, setSelectedEvent] = useState('')
  const [leaderboard, setLeaderboard] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetch('http://localhost:8000/organizations')
      .then(res => res.json())
      .then(setOrgs)
  }, [])

  useEffect(() => {
    if (!selectedOrgId) {
      setEventNames([])
      setSelectedEvent('')
      setLeaderboard([])
      return
    }
    fetch(`http://localhost:8000/event-configs/names/by-org/${selectedOrgId}`)
      .then(res => res.json())
      .then(names => {
        setEventNames(names)
        setSelectedEvent('')
        setLeaderboard([])
      })
    fetch(`http://localhost:8000/organizations/${selectedOrgId}`)
      .then(res => res.json())
      .then(data => setOrg({ id: data.id, name: data.name, icon: data.icon }))
  }, [selectedOrgId, setOrg])

  useEffect(() => {
    if (!selectedOrgId || !selectedEvent) {
      setLeaderboard([])
      return
    }
    setLoaded(false)
    fetch(`http://localhost:8000/leaderboard/${selectedOrgId}?event_name=${encodeURIComponent(selectedEvent)}`)
      .then(res => res.json())
      .then(data => {
        setLeaderboard(data)
        setLoaded(true)
      })
  }, [selectedOrgId, selectedEvent])

  return (
    <div>
      <Typography variant="h4" sx={{ mb: 2 }}>Leaderboard</Typography>

      <Grid container spacing={2} sx={{ mb: 3 }} alignItems="center">
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            select
            label="Organization"
            fullWidth
            value={selectedOrgId}
            onChange={e => setSelectedOrgId(e.target.value)}
          >
            {orgs.map(o => (
              <MenuItem key={o.id} value={o.id}>{o.icon ? `${o.icon} ` : ''}{o.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField
            select
            label="Event"
            fullWidth
            value={selectedEvent}
            onChange={e => setSelectedEvent(e.target.value)}
            disabled={!selectedOrgId || eventNames.length === 0}
          >
            {eventNames.map(name => (
              <MenuItem key={name} value={name}>{name}</MenuItem>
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
                <TableCell align="right">Score</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaderboard.map(row => (
                <TableRow key={row.competitor_id}>
                  <TableCell>
                    {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`}
                  </TableCell>
                  <TableCell>{row.competitor_name}</TableCell>
                  <TableCell align="right">{row.score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        selectedEvent && loaded && (
          <Typography color="text.secondary">No results found for this event.</Typography>
        )
      )}
    </div>
  )
}

export default Leaderboard
