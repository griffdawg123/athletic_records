import { createContext, useContext, useState } from 'react'

const OrgContext = createContext(null)

export function OrgProvider({ children }) {
  const [org, setOrg] = useState(null)
  return <OrgContext.Provider value={{ org, setOrg }}>{children}</OrgContext.Provider>
}

export function useOrg() {
  return useContext(OrgContext)
}
