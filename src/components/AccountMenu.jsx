import { useState } from 'react'
import { useAccount } from '../context/AccountContext.jsx'
import './AccountMenu.css'

export function AccountButton({ onOpen, cartCount, wishlistCount }) {
  const { activeProfile } = useAccount()
  return (
    <button type="button" className="site-account-button" aria-haspopup="dialog"
      aria-label={`Account: ${activeProfile?.name ?? 'Guest'}, cart ${cartCount}, wishlist ${wishlistCount}`}
      onClick={(event) => onOpen(event.currentTarget)}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5 20v-1a7 7 0 0 1 14 0v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span>{activeProfile?.name ?? 'Account'}</span>
    </button>
  )
}

export default function AccountMenu({ titleId, cartCount, wishlistCount, openCart, openWishlist }) {
  const { profiles, activeProfile, createProfile, selectProfile, signOut } = useAccount()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function create(event) {
    event.preventDefault()
    const message = createProfile(name)
    setError(message)
    if (!message) setName('')
  }

  return (
    <div className="site-account-panel">
      <h2 id={titleId}>Local profiles</h2>
      <p>Demo profiles are stored in this browser. Anyone using it can switch profiles.</p>
      <p role="status">Shopping as <strong>{activeProfile?.name ?? 'Guest'}</strong></p>
      <div className="site-account-actions">
        <button type="button" onClick={openCart}>Cart <span>{cartCount}</span></button>
        <button type="button" onClick={openWishlist}>Wishlist <span>{wishlistCount}</span></button>
      </div>
      <label className="site-account-field">
        Switch profile
        <select value={activeProfile?.id ?? ''} onChange={(event) => event.target.value ? selectProfile(event.target.value) : signOut()}>
          <option value="">Guest</option>
          {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}
        </select>
      </label>
      {activeProfile && <button type="button" className="site-account-signout" onClick={signOut}>Sign out to guest</button>}
      <form className="site-account-form" onSubmit={create}>
        <label className="site-account-field">
          Display name
          <input value={name} onChange={(event) => { setName(event.target.value); setError('') }} maxLength={40}
            required autoComplete="off" aria-invalid={Boolean(error)} />
        </label>
        <button type="submit">Create profile</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  )
}
