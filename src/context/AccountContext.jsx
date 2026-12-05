import { createContext, useContext } from 'react'
import { useStoredValue } from './localStorage.js'

const AccountContext = createContext(null)

export function AccountProvider({ children }) {
  const [savedProfiles, setProfiles] = useStoredValue('sidoon-profiles-v1', [])
  const [activeId, setActiveId] = useStoredValue('sidoon-active-profile-v1', null)
  const profiles = Array.isArray(savedProfiles)
    ? savedProfiles.filter((profile) => typeof profile?.name === 'string' && /^profile-[\da-f-]+$/.test(profile.id))
    : []
  const activeProfile = profiles.find((profile) => profile.id === activeId) ?? null

  function createProfile(displayName) {
    const name = displayName.trim()
    if (!name || name.length > 40) return 'Enter a display name with 1–40 characters.'
    if (profiles.some((profile) => profile.name.toLowerCase() === name.toLowerCase())) return 'Choose a different display name.'
    const uuid = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16)).join('-')
    const profile = { id: `profile-${uuid}`, name }
    setProfiles([...profiles, profile])
    setActiveId(profile.id)
    return ''
  }

  function selectProfile(id) {
    if (profiles.some((profile) => profile.id === id)) setActiveId(id)
  }

  return (
    <AccountContext.Provider value={{ profiles, activeProfile, createProfile, selectProfile, signOut: () => setActiveId(null) }}>
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  return useContext(AccountContext)
}
