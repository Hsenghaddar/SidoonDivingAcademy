import { useState } from 'react'
import { passwordHint, useAccount } from '../context/AccountContext.jsx'
import './AccountMenu.css'

export function AccountButton({ onOpen, cartCount, wishlistCount }) {
  const { activeProfile } = useAccount()
  return (
    <button type="button" className="navbar__icon" aria-haspopup="dialog"
      aria-label={`Account: ${activeProfile?.name ?? 'Guest'}, cart ${cartCount}, wishlist ${wishlistCount}`}
      title={activeProfile?.name ?? 'Local account'}
      onClick={(event) => onOpen(event.currentTarget)}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5 20v-1a7 7 0 0 1 14 0v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  )
}

function AccountForm({ titleId, signIn, register, onAuthenticated }) {
  const [creating, setCreating] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = creating ? 'Create Account' : 'Sign In'

  function changeMode() {
    setError('')
    setShowPassword(false)
    setCreating(!creating)
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const name = form.get('username')
    const password = form.get('password')
    setBusy(true)
    setError('')
    try {
      const message = creating
        ? await register(name, password, form.get('confirmation'))
        : await signIn(name, password)
      if (message) setError(message)
      else onAuthenticated()
    } catch {
      setError('Unable to use this local account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="site-account-panel">
      <h2 id={titleId}>{title}</h2>
      <p>Demo accounts stay in this browser. Use a password you don’t use elsewhere.</p>
      {creating && <p>Use the same name as your former local profile to keep its cart and wishlist.</p>}
      <form key={title} className="site-account-form" onSubmit={submit} aria-busy={busy}>
        <label className="site-account-field">
          {creating ? 'Name' : 'Username'}
          <input name="username" maxLength={40} required autoComplete="username" />
        </label>
        <label className="site-account-field">
          Password
          <input name="password" type={showPassword ? 'text' : 'password'} required
            aria-describedby={creating ? `${titleId}-password-hint` : undefined}
            autoComplete={creating ? 'new-password' : 'current-password'} />
        </label>
        {creating && <p id={`${titleId}-password-hint`}>{passwordHint}</p>}
        {creating && (
          <label className="site-account-field">
            Confirm password
            <input name="confirmation" type={showPassword ? 'text' : 'password'} required autoComplete="new-password" />
          </label>
        )}
        <label className="site-account-password-toggle">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
          Show password
        </label>
        <button type="submit" disabled={busy}>{busy ? 'Please wait…' : title}</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <button type="button" className="site-account-switch" disabled={busy} onClick={changeMode}>
        {creating ? 'Back to Sign In' : 'Create an account'}
      </button>
    </div>
  )
}

export default function AccountMenu({ titleId, cartCount, wishlistCount, openCart, openWishlist, onAuthenticated }) {
  const { activeProfile, register, signIn, signOut } = useAccount()

  if (!activeProfile) return <AccountForm titleId={titleId} register={register} signIn={signIn} onAuthenticated={onAuthenticated} />

  return (
    <div className="site-account-panel">
      <h2 id={titleId}>Your account</h2>
      <p role="status">Signed in as <strong>{activeProfile.name}</strong></p>
      <div className="site-account-actions">
        <button type="button" onClick={openCart}>Cart <span>{cartCount}</span></button>
        <button type="button" onClick={openWishlist}>Wishlist <span>{wishlistCount}</span></button>
      </div>
      <button type="button" className="site-account-switch" onClick={signOut}>Sign Out</button>
    </div>
  )
}
