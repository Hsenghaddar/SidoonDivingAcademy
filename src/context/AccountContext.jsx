import { createContext, useContext } from 'react'
import { useStoredValue } from './localStorage.js'

const AccountContext = createContext(null)
const iterations = 600_000
export const passwordHint = 'Password must contain at least 6 characters.'
const usernameKey = (name) => name.trim().normalize('NFKC').toLowerCase()
const toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

function storedProfiles(value) {
  return Array.isArray(value)
    ? value.filter((profile) => typeof profile?.name === 'string' && /^profile-[\da-f-]+$/.test(profile.id))
    : []
}

async function deriveVerifier(password, salt, rounds) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, key, 256)
  return toHex(new Uint8Array(bits))
}

function hasVerifier(credentials) {
  return credentials?.version === 1 && credentials.iterations === iterations
    && /^[\da-f]{32}$/.test(credentials.salt) && /^[\da-f]{64}$/.test(credentials.verifier)
}

export function AccountProvider({ children }) {
  const [savedProfiles, setProfiles] = useStoredValue('sidoon-profiles-v1', [])
  const [activeId, setActiveId] = useStoredValue('sidoon-active-profile-v1', null)
  const profiles = storedProfiles(savedProfiles)
  const activeProfile = profiles.find((profile) => profile.id === activeId && hasVerifier(profile.credentials)) ?? null

  async function register(displayName, password, confirmation) {
    const name = displayName.trim()
    const key = usernameKey(name)
    if (!key || name.length > 40) return 'Enter a username with 1–40 characters.'
    if (Array.from(password).length < 6) return passwordHint
    if (password !== confirmation) return 'The passwords do not match.'
    const existing = profiles.find((profile) => usernameKey(profile.name) === key)
    if (existing?.credentials) return 'That username already has an account. Sign in or choose another username.'
    if (!globalThis.crypto?.subtle) return 'Local accounts require HTTPS or localhost in this browser.'

    const salt = crypto.getRandomValues(new Uint8Array(16))
    const credentials = { version: 1, iterations, salt: toHex(salt), verifier: await deriveVerifier(password, salt, iterations) }
    let profileId = null

    setProfiles((current) => {
      const latest = storedProfiles(current).find((profile) => usernameKey(profile.name) === key)
      if (latest?.credentials) return current
      profileId = latest?.id ?? `profile-${crypto.randomUUID()}`
      const account = { ...latest, id: profileId, name: latest?.name ?? name, credentials }
      return latest ? current.map((profile) => profile.id === profileId ? account : profile) : [...storedProfiles(current), account]
    })

    if (!profileId) return 'That username already has an account. Sign in or choose another username.'
    setActiveId(profileId)
    return ''
  }

  async function signIn(displayName, password) {
    const key = usernameKey(displayName)
    if (!key || !password) return 'Enter your username and password.'
    const profile = profiles.find((profile) => usernameKey(profile.name) === key)
    if (profile && !profile.credentials) return 'Use Create Account with the same username to set a password and keep your existing cart and wishlist.'
    const credentials = profile?.credentials
    if (!hasVerifier(credentials)) return 'The username or password is incorrect.'
    if (!globalThis.crypto?.subtle) return 'Local accounts require HTTPS or localhost in this browser.'

    const salt = Uint8Array.from(credentials.salt.match(/../g), (pair) => Number.parseInt(pair, 16))
    const verifier = await deriveVerifier(password, salt, credentials.iterations)
    if (verifier !== credentials.verifier) return 'The username or password is incorrect.'
    setActiveId(profile.id)
    return ''
  }

  return (
    <AccountContext.Provider value={{ activeProfile, register, signIn, signOut: () => setActiveId(null) }}>
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  return useContext(AccountContext)
}
