import { Typography, List, ListItem, ListItemText, Button } from '@mui/material'
import { useEffect, useState } from 'react'
import API_BASE from '../api'

function OrganizationList() {
  const [orgs, setOrgs] = useState([])  
  useEffect(() => {
    fetch(`${API_BASE}/organizations`)
      .then(res => res.json())
      .then(data => setOrgs(data))
  }, [])

  return (
    <div>
      <Typography variant="h4" >Organizations</Typography>
      <Button variant="contained">Add Organization</Button>
      <List>
        {orgs.map(o => (
          <ListItem key={o.id}>
            <ListItemText primary={o.name} secondary={o.description} />
          </ListItem>
        ))}
      </List>
    </div>
  )
}

export default OrganizationList
